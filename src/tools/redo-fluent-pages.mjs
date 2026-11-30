import fs from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const artifacts = process.env.MUSEPAGES_REDO_STATE_DIR || path.join(root, "src", "tools", ".fluent-redo");
const stateFile = path.join(artifacts, "fluent-redo-state.json");
const model = { directory: "GPT-6", modelId: "gpt-6.1-sol" };
const { PromptPageWorkflow: Workflow, StaticHomepage: Static, WorkspaceFiles: Files } =
    await import(pathToFileURL(path.join(root, "src", "workflows", "script", "render-prompt-page.mjs")));
const hash = (value) => createHash("sha256").update(value).digest("hex");
const [command, number] = process.argv.slice(2);
assert(["begin", "qa", "finish", "verify"].includes(command), "Use begin, qa, finish or verify");
let state;
try
{
    state = JSON.parse(await fs.readFile(stateFile, "utf8"));
}
catch (error)
{
    if (error.code !== "ENOENT") throw error;
    const prompts = (await Workflow.prompts(root)).filter(({ id }) => Number(id.slice(0, 3)) >= 631 && Number(id.slice(0, 3)) <= 650);
    assert.equal(prompts.length, 20);
    state = { runId: `fluent-redo-${Date.now()}`, prompts: prompts.map(({ id }) => id), index: 0,
        configBefore: await Files.json(path.join(root, "deploy", "config.json")), records: [] };
    await Files.saveJson(stateFile, state);
}
const design = await fs.readFile(path.join(root, "src", "workflows", "AI Agent", "DESIGN.md"), "utf8");
const config = () => Files.json(path.join(root, "deploy", "config.json"));
function option(cfg, id)
{
    const result = cfg.pages[id]?.pages.find((page) => page.model === model.directory);
    assert(result && result.staticDir === "out", `Expected existing out mapping: ${id}`);
    assert(cfg.categories.includes(cfg.pages[id].category));
    return result;
}
async function verifyResult(id, cfg)
{
    const folder = path.join(root, "out", "pages", id, model.directory);
    const metadata = await Files.json(path.join(folder, "metadata.json"));
    assert.equal(metadata.modelId, model.modelId);
    for (const field of ["generated", "preview", "validated", "config_added"]) assert.equal(metadata[field], true);
    assert(metadata.tags.length);
    const digest = await Static.validateStaticOutput(path.join(folder, "out"), option(cfg, id).slug, model.directory);
    const original = await fs.readFile(path.join(root, "data", "prompts", id, `${id}.md`), "utf8");
    assert.equal((await fs.readFile(path.join(folder, ".generation-input.sha256"), "utf8")).trim(), hash(JSON.stringify([original, design])));
    const preview = await fs.readFile(path.join(folder, "out", "preview.png"));
    assert.equal(preview.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(preview.readUInt32BE(16), 1200);
    assert.equal(preview.readUInt32BE(20), 900);
    assert.equal((await fs.readFile(path.join(folder, ".generation-preview.sha256"), "utf8")).trim(), `${digest} ${hash(preview)}`);
    const qa = await Files.json(path.join(folder, ".checks", "qa.json"));
    assert(qa.passed && qa.visualReviewed && qa.fluentReviewed);
    assert.equal(qa.digest, digest);
    for (const result of qa.results)
    {
        assert.deepEqual(result.errors, []);
        assert(result.fluentAssertions > 0);
    }
    let copies = 0;
    for (const entry of await fs.readdir(path.join(folder, "out"), { withFileTypes: true }))
    {
        assert(entry.isFile(), "These native static sites use flat public exports");
        if (entry.name === "preview.png") continue;
        assert.equal(hash(await fs.readFile(path.join(folder, entry.name))),
            hash(await fs.readFile(path.join(folder, "out", entry.name))), `${id}: export differs: ${entry.name}`);
        copies++;
    }
    for (const entry of await fs.readdir(folder))
    {
        if (!/\.(?:js|mjs)$/.test(entry)) continue;
        const result = spawnSync(process.execPath, ["--check", path.join(folder, entry)], { encoding: "utf8", windowsHide: true });
        assert.equal(result.status, 0, result.stderr);
    }
    return { prompt: id, viewportRuns: qa.results.length, copies, assertions: qa.results.reduce((sum, result) =>
        sum + result.assertions + result.fluentAssertions, 0), digest };
}
if (command === "verify")
{
    assert.equal(state.index, 20);
    const cfg = await config();
    assert.deepEqual(cfg, state.configBefore, "Publication choices must remain exactly unchanged");
    const results = [];
    for (const id of state.prompts) results.push(await verifyResult(id, cfg));
    const report = { timestamp: new Date().toISOString(), runId: state.runId, passed: true, results,
        configUnchanged: true, builds: false, dist: false, publish: false };
    await Files.saveJson(path.join(artifacts, "fluent-redo-verification.json"), report);
    console.log(JSON.stringify({ passed: true, completed: results.length,
        viewportRuns: results.reduce((sum, result) => sum + result.viewportRuns, 0),
        assertions: results.reduce((sum, result) => sum + result.assertions, 0), configUnchanged: true }));
}
else
{
    const id = state.prompts[state.index];
    assert(id && Number(id.slice(0, 3)) === Number(number), `Strict serial next prompt is ${id}`);
    await Workflow.withPromptLock(root, id, async () =>
    {
        const current = await Workflow.inspect(root, { id }, model);
        const { folder, file, metadata } = current;
        assert.equal(metadata.generated, true);
        const cfg = await config();
        const mapped = option(cfg, id);
        if (command === "begin")
        {
            assert(!state.active, `Already active: ${state.active}`);
            const backup = path.join(artifacts, "fluent-redo-backups", id);
            await fs.mkdir(backup, { recursive: true });
            for (const entry of await fs.readdir(folder, { withFileTypes: true }))
            {
                if (entry.isFile()) await fs.copyFile(path.join(folder, entry.name), path.join(backup, entry.name));
            }
            await fs.cp(path.join(folder, "out"), path.join(backup, "out"), { recursive: true, errorOnExist: true, force: false });
            state.active = id;
            await Files.saveJson(stateFile, state);
            metadata.preview = false;
            metadata.validated = false;
            await Files.saveJson(file, metadata);
            console.log(JSON.stringify({ prompt: id, backup, readyForRedesign: true }));
        }
        else if (command === "qa")
        {
            assert.equal(state.active, id);
            await Static.checkSource(folder);
            await Static.copyHtml(folder, path.join(folder, "out"));
            const digest = await Static.validateStaticOutput(path.join(folder, "out"), mapped.slug, model.directory);
            const { startPreviewServer } = await import(pathToFileURL(path.join(root, "src", "workflows", "script", "generate-preview.mjs")));
            const { chromium } = await import(pathToFileURL(path.join(root, "node_modules", "@playwright", "test", "index.mjs")));
            const { verify } = await import(pathToFileURL(path.join(folder, ".checks", "verify.mjs")));
            const { verifyFluent } = await import(pathToFileURL(path.join(folder, ".checks", "verify-fluent.mjs")));
            const server = await startPreviewServer(path.join(folder, "out"), { workspace: root });
            let browser;
            const results = [];
            try
            {
                browser = await chromium.launch({ headless: true });
                for (const viewport of [{ width: 1200, height: 900 }, { width: 390, height: 844 },
                    { width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1024, height: 768 }])
                {
                    const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
                    const errors = [];
                    page.on("pageerror", (error) => errors.push(error.message));
                    page.on("requestfailed", (request) => errors.push(`Failed resource: ${request.url()}: ${request.failure()?.errorText}`));
                    page.on("response", (response) => { if (response.status() >= 400) errors.push(`HTTP ${response.status()}: ${response.url()}`); });
                    await page.goto(server.url, { waitUntil: "networkidle", timeout: 45000 });
                    const name = viewport.width === 1200 ? "desktop" : viewport.width === 390 ? "mobile" : `viewport-${viewport.width}`;
                    await page.screenshot({ path: path.join(folder, ".checks", `${name}.png`) });
                    const assertions = await verify(page, assert, viewport);
                    const fluentAssertions = await verifyFluent(page, assert, viewport);
                    assert.deepEqual(errors, []);
                    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Horizontal overflow");
                    results.push({ viewport, assertions, fluentAssertions, errors });
                    await page.close();
                }
                await Static.ensurePreview(root, current, path.join(folder, "out"), digest, undefined, false);
            }
            finally
            {
                await browser?.close();
                await server.close();
            }
            const original = await fs.readFile(path.join(root, "data", "prompts", id, `${id}.md`), "utf8");
            await Files.saveText(path.join(folder, ".generation-input.sha256"), hash(JSON.stringify([original, design])) + "\n");
            await Files.saveJson(path.join(folder, ".checks", "qa.json"),
                { passed: true, visualReviewed: false, fluentReviewed: false, digest, results });
            metadata.preview = true;
            metadata.validated = true;
            await Files.saveJson(file, metadata);
            console.log(JSON.stringify({ prompt: id, passed: true, results, manualReviewRequired: true }));
        }
        else
        {
            assert.equal(state.active, id);
            assert.deepEqual(await config(), state.configBefore);
            const qaFile = path.join(folder, ".checks", "qa.json");
            const qa = await Files.json(qaFile);
            assert(qa.passed, "Run QA and visually review screenshots before finish");
            qa.visualReviewed = true;
            qa.fluentReviewed = true;
            await Files.saveJson(qaFile, qa);
            const result = await verifyResult(id, cfg);
            const record = { timestamp: new Date().toISOString(), runId: state.runId, ...result,
                display_model_name: model.directory, modelId: metadata.modelId, action: "redesigned-fluent",
                tags: metadata.tags, metadata, deployed: mapped.deployed, builds: false, dist: false, publish: false };
            await fs.appendFile(path.join(root, "logs", "render-prompt-pages-ai.log"), JSON.stringify(record) + "\n");
            await fs.appendFile(path.join(root, "task", "progress.log"), `${record.timestamp} [${state.runId}] Redone ${id}/GPT-6: prompt-specific Fluent materials, Reveal, states and motion verified; ${result.viewportRuns} viewport runs; preview and visual review complete. No build/dist/publish; configuration unchanged.\n`);
            state.records.push(record);
            state.index++;
            delete state.active;
            await Files.saveJson(stateFile, state);
            console.log(JSON.stringify({ completed: id, next: state.prompts[state.index] || null }));
        }
    });
}
