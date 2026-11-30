import path from "node:path";
import { fileURLToPath } from "node:url";

const checks = path.dirname(fileURLToPath(import.meta.url));
export async function verifyFluent(page, assert, viewport)
{
    await page.evaluate(() => { location.hash = "#home"; });
    await page.locator(".hero").waitFor();
    const style = (selector, property) => page.locator(selector).evaluate((element, property) =>
        getComputedStyle(element).getPropertyValue(property), property);
    assert.notEqual(await style(".header", "backdrop-filter"), "none");
    assert.notEqual(await style(".spec-overlay", "backdrop-filter"), "none");
    const button = page.locator(".hero .button");
    await button.hover();
    assert.equal(await page.locator("[data-reveal-active]").count(), 0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.mouse.move(0, 0);
    await button.hover();
    await page.waitForFunction(() => document.querySelector(".hero .button[data-reveal-active]"));
    const bounds = await button.boundingBox();
    const x = await button.evaluate((element) => parseFloat(element.style.getPropertyValue("--reveal-x")));
    assert(x >= 0 && x <= bounds.width);
    assert((await style(".hero .button", "background-image")).includes("radial-gradient"));
    await page.mouse.move(1, 1);
    assert.equal(await page.locator("[data-reveal-active]").count(), 0);
    await button.hover();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(() => !document.querySelector("[data-reveal-active]"));
    assert.equal(await style(".hero .button", "background-image"), "none");
    await page.locator(".header [data-cart]").click();
    assert.equal(await page.locator("dialog").getAttribute("data-material"), "acrylic");
    assert.notEqual(await style("dialog", "backdrop-filter"), "none");
    assert.equal(await style("dialog", "animation-name"), "none");
    if (viewport.width === 1200)
        await page.screenshot({ path: path.join(checks, "fluent-cart.png") });
    await page.keyboard.press("Escape");
    await page.locator(".header [data-cart]").evaluate((element) => element.focus());
    assert.notEqual(await style(".header [data-cart]", "outline-style"), "none");
    await page.evaluate(() => { location.hash = "#support"; });
    await page.locator("[data-trade]").click();
    assert.equal(await page.locator("dialog").getAttribute("data-material"), "solid");
    assert.equal(await style("dialog", "backdrop-filter"), "none");
    assert((await style("dialog", "background-color")).endsWith(")"));
    if (viewport.width === 1200)
        await page.screenshot({ path: path.join(checks, "fluent-solid.png") });
    await page.keyboard.press("Escape");
    await page.evaluate(() => { location.hash = "#catalog"; });
    await page.locator(".filters").waitFor();
    assert(await page.locator(".catalog-product").evaluateAll((elements) =>
        elements.every((element) => getComputedStyle(element).backdropFilter === "none")));
    assert.equal(await style(".comparison", "backdrop-filter"), "none");
    if (viewport.width === 1200)
        await page.screenshot({ path: path.join(checks, "fluent-catalog.png") });
    await page.evaluate(() => { location.hash = "#home"; });
    await page.locator(".hero").waitFor();
    await page.emulateMedia({ contrast: "more" });
    assert.equal(await style(".header", "backdrop-filter"), "none");
    assert.equal(await style(".spec-overlay", "backdrop-filter"), "none");
    await page.emulateMedia({ contrast: "no-preference", forcedColors: "active" });
    assert.equal(await style(".header", "backdrop-filter"), "none");
    assert.equal(await style(".spec-overlay", "backdrop-filter"), "none");
    await page.emulateMedia({ forcedColors: "none" });
    await page.emulateMedia({ media: "print" });
    assert.equal(await style(".spec-overlay", "backdrop-filter"), "none");
    await page.emulateMedia({ media: "screen" });
    if (viewport.width === 1200)
    {
        const context = await page.context().browser().newContext({ viewport, hasTouch: true, isMobile: true });
        try
        {
            const touch = await context.newPage();
            await touch.goto(page.url(), { waitUntil: "networkidle" });
            await touch.locator(".hero .button").dispatchEvent("pointermove",
                { pointerType: "touch", clientX: 60, clientY: 400 });
            assert.equal(await touch.locator("[data-reveal-active]").count(), 0);
        }
        finally
        {
            await context.close();
        }
    }
    return 23;
}
