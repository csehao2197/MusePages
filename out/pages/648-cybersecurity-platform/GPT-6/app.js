/** @typedef {{name:string,role:string,input:string,output:string,boundary:string}} Module */
/** @type {Module[]} */
const modules =
[
    { name: "Atlas", role: "Cloud exposure", input: "Scoped configuration metadata", output: "A sourced exposure path", boundary: "Not proof of exploitation" },
    { name: "Signal", role: "Identity context", input: "Synthetic role and activity context", output: "Identity relationships for review", boundary: "Not guaranteed threat detection" },
    { name: "Response", role: "Guided investigation", input: "Evidence, owner and proposed change", output: "An approval and verification record", boundary: "No autonomous write actions" },
    { name: "Assure", role: "Evidence organization", input: "Control notes and review history", output: "A versioned evidence index", boundary: "Not compliance certification" }
];
const $ = (selector) => document.querySelector(selector);
function moduleCard(module, index)
{
    return `<article class="module-card"><p class="eyebrow">0${index + 1} / ${module.role}</p><h3>Northstar ${module.name}</h3><p>${module.input} becomes ${module.output.toLowerCase()}.</p><p><strong>Boundary:</strong> ${module.boundary}.</p><a href="#${index === 0 ? "scenario" : "platform"}">Explore the ${module.name} role →</a></article>`;
}
$("#home-modules").innerHTML = modules.map(moduleCard).join("");
$("#platform-modules").innerHTML = modules.map(moduleCard).join("");
$("#module-comparison").innerHTML = modules.map((module) => `<tr><th>${module.name}</th><td>${module.input}</td><td>${module.output}</td><td>${module.boundary}</td></tr>`).join("");
/** @typedef {{name:string,evidence:string,impact:string,owner:string,remediation:string,verification:string}} PathNode */
/** @type {PathNode[]} */
const nodes =
[
    { name: "Exposed workload", evidence: "Synthetic snapshot diff at 09:14 UTC: app-demo-01 ingress changed from internal-only to broad reachability. Source: Cloud Harbor configuration sample, not a scan.", impact: "A larger potential entry surface. There is no confirmed connection, compromise or exploitation evidence.", owner: "Sample cloud service owner / Platform team", remediation: "Review why ingress changed. Propose restoring the prior reviewed scope only after an impact check, owner approval and documented rollback plan.", verification: "Compare a new configuration snapshot and validate required service reachability with the owner. This demo performs neither operation." },
    { name: "Broad service role", evidence: "Synthetic role map: svc-demo-reader is attached to app-demo-01 with a wider resource scope than the sample task requires. No tokens or credential material.", impact: "Potentially broader access if the workload identity is misused. Inference is not confirmed account abuse.", owner: "Sample identity owner / Access governance", remediation: "Review required resources with the application owner; propose a least-privilege policy through normal change control. Do not remove access without dependency review.", verification: "Review the proposed permission diff, confirm essential workflows and inspect the next identity snapshot. No live policy is changed here." },
    { name: "Sample data store", evidence: "Synthetic relationship: store-demo-archive is reachable through the mapped service role. Data contents, classifications and access logs are not ingested.", impact: "Potential resource reachability. No actual sensitive data, exfiltration, data read or breach is demonstrated.", owner: "Sample data steward / Application operations", remediation: "Confirm the store’s intended access boundary and evidence gaps. Prioritize a reviewed upstream scope change before declaring this path closed.", verification: "Re-evaluate the relationship after an approved change and document remaining blind spots. Resolution cannot be inferred solely from an alert being dismissed." }
];
let selectedNode = 0;
let reviewed = false;
const roleCopy =
{
    analyst: "Analyst view: preserve the evidence source, timestamp and uncertainty. Correlation is a reason to investigate, not a conclusion.",
    ciso: "Leadership view: prioritize an owned review, make the potential impact explicit and track verification. No loss estimate or prevention guarantee is invented.",
    engineer: "Cloud engineer view: inspect the change boundary, dependencies and rollback plan before proposing access changes. No production operations are available."
};
function renderScenario()
{
    const node = nodes[selectedNode];
    const role = $("#role").value;
    $("#role-summary").textContent = roleCopy[role];
    $("#scenario-nodes").innerHTML = nodes.map((item, index) => `<button data-node="${index}" aria-pressed="${index === selectedNode}"><span>0${index + 1} / ${reviewed ? "REVIEW RECORDED" : "REVIEW NEEDED"}</span><strong>${item.name}</strong></button>`).join("");
    $("#evidence").innerHTML = `<p class="eyebrow">NODE 0${selectedNode + 1} / SYNTHETIC EVIDENCE</p><h2>${node.name}</h2><h3>${role === "ciso" ? "Potential impact first" : role === "engineer" ? "Change and ownership" : "Evidence and uncertainty"}</h3><p>${role === "ciso" ? node.impact : role === "engineer" ? node.remediation : node.evidence}</p><details open><summary>Full evidence, impact and owner</summary><p><strong>Evidence:</strong> ${node.evidence}</p><p><strong>Impact:</strong> ${node.impact}</p><p><strong>Owner:</strong> ${node.owner}</p><p><strong>Verification:</strong> ${node.verification}</p></details>`;
    $("#action-copy").textContent = node.remediation;
}
$("#scenario-nodes").addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-node]");
    if (button)
    {
        selectedNode = +button.dataset.node;
        renderScenario();
        $(`[data-node="${selectedNode}"]`).focus();
    }
});
$("#role").addEventListener("change", renderScenario);
$("#simulate-fix").addEventListener("click", () =>
{
    if (!$("#owner-approval").checked)
    {
        $("#action-status").textContent = "Acknowledge the sample owner review and rollback plan before recording the local review.";
        $("#owner-approval").focus();
        return;
    }
    reviewed = true;
    $("#action-status").textContent = "Sample review recorded. Proposed scope reduction is ready for an owner decision; exposure remains unverified. No real or simulated infrastructure was changed.";
    renderScenario();
});
$("#scenario-reset").addEventListener("click", () =>
{
    reviewed = false;
    selectedNode = 0;
    $("#owner-approval").checked = false;
    $("#action-status").textContent = "No changes made, even in the sample model.";
    renderScenario();
});
/** @typedef {{name:string,category:string,status:string,scope:string,boundary:string}} Integration */
/** @type {Integration[]} */
const integrations =
[
    { name: "Cloud Harbor", category: "Cloud", status: "Prototype", scope: "Read configuration metadata and resource relationships", boundary: "No secret values, workload contents or write actions." },
    { name: "Nimbus Directory", category: "Identity", status: "Prototype", scope: "Read role bindings and sample activity context", boundary: "No passwords, tokens or identity-provider control." },
    { name: "Stone Endpoint", category: "Endpoint", status: "Planned", scope: "Proposed device posture summaries only", boundary: "No endpoint agent or response actions implemented." },
    { name: "Taskline", category: "Ticketing", status: "Prototype", scope: "Preview a proposed ticket with owner and evidence references", boundary: "No actual ticket creation or synchronization." },
    { name: "Ledger SIEM", category: "SIEM", status: "Planned", scope: "Proposed normalized finding export", boundary: "No real event stream, ingestion or query access." }
];
function renderIntegrations()
{
    const data = Object.fromEntries(new FormData($("#integration-form")));
    const matches = integrations.filter((item) => (!data.search || `${item.name} ${item.category} ${item.scope}`.toLowerCase().includes(data.search.trim().toLowerCase())) && (!data.category || item.category === data.category) && (!data.status || item.status === data.status));
    $("#integration-status").textContent = `${matches.length} integration concepts match. None connect to real services.`;
    $("#integration-results").innerHTML = matches.length ? matches.map((item) => `<article class="integration-card"><p class="eyebrow">${item.category} / ${item.status}</p><h2>${item.name}</h2><p>${item.scope}.</p><p>${item.boundary}</p><button data-integration="${item.name}">Inspect scope & limitations</button></article>`).join("") : "<p>No integrations match. Try another category or Reset integrations.</p>";
}
$("#integration-form").addEventListener("input", renderIntegrations);
$("#integration-form").addEventListener("reset", () => setTimeout(renderIntegrations));
$("#integration-form").addEventListener("submit", (event) => event.preventDefault());
$("#integration-results").addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-integration]");
    if (button)
    {
        const item = integrations.find((entry) => entry.name === button.dataset.integration);
        $("#integration-title").textContent = `${item.name} / ${item.status}`;
        $("#integration-copy").textContent = `Fictional ${item.category.toLowerCase()} connector. Scope: ${item.scope}. Boundary: ${item.boundary} A real implementation would require a separately reviewed permission grant, region, retention scope and revocation path.`;
        $("#integration-dialog").showModal();
    }
});
$("#integration-close").addEventListener("click", () => $("#integration-dialog").close());
const resources =
[
    { title: "Deployment evaluation brief", type: "Architecture", copy: "Concept: read-only metadata connector, regional SaaS control plane and least-privilege analyst roles. Questions: which metadata is necessary, where is it processed, who can query it and how is access revoked?" },
    { title: "Proposed data handling", type: "Data handling", copy: "Fictional retention proposal: configuration metadata 30 days, audit records 180 days. No secret values or workload contents in default ingestion. Backups, deletion, subprocessors, residency and legal terms require a written agreement. Not a real DPA." },
    { title: "Human-reviewed response checklist", type: "Operations", copy: "Preserve source and timestamp. Distinguish inferred from observed activity. Identify an owner. Check dependencies and potential impact. Document approval and rollback. Verify after a real approved change. A dismissed finding is not proof of resolution." }
];
function renderResources()
{
    $("#resources").innerHTML = resources.filter((resource) => !$("#resource-filter").value || resource.type === $("#resource-filter").value).map((resource) => `<article class="resource"><span>${resource.type.toUpperCase()} / CONCEPT DOCUMENT / 17 NOV 2026</span><h3>${resource.title}</h3><p>${resource.copy}</p><button data-document="${resource.title}">Download sample text brief ↧</button></article>`).join("");
}
$("#resource-filter").addEventListener("change", renderResources);
$("#resources").addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-document]");
    if (button)
    {
        const resource = resources.find((item) => item.title === button.dataset.document);
        const content = `NORTHSTAR SECURITY — FICTIONAL CONCEPT DOCUMENT\n${resource.title}\n17 Nov 2026\n\n${resource.copy}\n\nNo production service, certification, audit opinion or independently verified controls. Original demonstration text. Do not include real credentials, tenant data or incident details in any evaluation of this prototype.`;
        const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "northstar-concept-brief.txt";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
});
const environmentOptions =
{
    cloud: { label: "Cloud metadata focus", options: ["Configuration drift", "Resource relationships", "Permission scopes"], copy: "Cloud-first agenda: review metadata permissions, source freshness and revocation before discussing any integration. No cloud account identifiers." },
    hybrid: { label: "Hybrid boundary focus", options: ["Network boundary documentation", "Source coverage gaps", "Identity correlation assumptions"], copy: "Hybrid agenda: identify coverage gaps and ownership between environments. No hostnames, network diagrams, addresses or logs." },
    regulated: { label: "Evaluation requirement", options: ["Residency and deletion questions", "Access and audit evidence", "Contract and subprocessor review"], copy: "Regulated agenda: inspect proposed controls and contractual requirements. No certification is claimed; do not provide regulated records." }
};
function updateEnvironment()
{
    const item = environmentOptions[$("#environment").value];
    $("#environment-guidance").textContent = item.copy;
    $("#environment-question").innerHTML = `${item.label}<select name="detail">${item.options.map((option) => `<option>${option}</option>`).join("")}</select>`;
}
$("#environment").addEventListener("change", updateEnvironment);
let briefingSummary = "";
$("#briefing-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    briefingSummary = `Environment: ${data.environment}. Role: ${data.role}. Objective: ${data.objective}. Focus: ${data.detail}. Timing: ${data.timing}. Agenda includes permission scope, deployment, evidence gaps, retention and approval boundaries.`;
    $("#review-summary").textContent = briefingSummary;
    $("#review-dialog").showModal();
});
$("#review-close").addEventListener("click", () => $("#review-dialog").close());
$("#confirm-briefing").addEventListener("click", () =>
{
    $("#review-dialog").close();
    $("#success-copy").textContent = `Local reference NS-DEMO-026. ${briefingSummary} Nothing was sent, connected or scheduled. A real team would confirm scope and safe evaluation prerequisites before sharing connection instructions.`;
    $("#briefing-success").hidden = false;
    $("#briefing-success").scrollIntoView({ block: "center" });
});
$("#edit-briefing").addEventListener("click", () =>
{
    $("#briefing-success").hidden = true;
    $("#environment").focus();
});
const faqs =
[
    ["Is Northstar a real security service?", "No. It is a fictional marketing and interaction concept. No production platform, customers, real connectors, certifications or independent audit exists."],
    ["Does a path prove a breach?", "No. The sample describes inferred reachability and a configuration change, not exploitation, data access or a confirmed incident."],
    ["Can the demo change my environment?", "No. It performs no network or system action and accepts no credentials, tenant IDs or logs. Review buttons change local presentation state only."],
    ["What data would a connector need?", "The proposed default is scoped configuration and relationship metadata, excluding secret values and workload contents. Actual permissions and legal scope would require review."],
    ["How long would records be kept?", "The concept proposes 30 days for configuration metadata and 180 days for audit records. Backup, deletion, residency and contractual requirements are not implemented or guaranteed."],
    ["Does Assure certify compliance?", "No. Organizing evidence does not establish control effectiveness or certification. Independent assessment and legal/compliance review remain necessary."],
    ["How would remediation be approved?", "A real workflow would name the owner, inspect dependencies, record approval and rollback, then verify the approved change. This demo does none of those operations on infrastructure."]
];
$("#faqs").innerHTML = faqs.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join("");
$("#menu").addEventListener("click", () =>
{
    const open = $("#menu").getAttribute("aria-expanded") !== "true";
    $("#menu").setAttribute("aria-expanded", String(open));
    $("#nav").classList.toggle("open", open);
});
function route()
{
    const [requested = "home", query = ""] = (location.hash.slice(1) || "home").split("?");
    const name = document.querySelector(`[data-route="${CSS.escape(requested)}"]`) ? requested : "missing";
    if (name === "scenario" && query)
    {
        const index = +new URLSearchParams(query).get("node");
        if (Number.isInteger(index) && index >= 0 && index < nodes.length)
        {
            selectedNode = index;
            renderScenario();
        }
    }
    document.querySelectorAll("[data-route]").forEach((section) => section.hidden = section.dataset.route !== name);
    $("#menu").setAttribute("aria-expanded", "false");
    $("#nav").classList.remove("open");
    document.title = `Northstar Security — ${{ home: "Turn exposure into a fixable sequence", platform: "Platform & Atlas", scenario: "Synthetic exposure-path scenario", integrations: "Integration concepts", trust: "Trust & resources", briefing: "Technical briefing preview", policies: "Policies" }[name] || "Page not found"}`;
    window.scrollTo(0, 0);
    $(`[data-route="${name}"] h1`)?.focus({ preventScroll: true });
}
window.addEventListener("hashchange", route);
renderScenario();
renderIntegrations();
renderResources();
updateEnvironment();
route();
