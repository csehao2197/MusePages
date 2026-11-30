/** @typedef {{id:string,name:string,role:string,surface:string,copy:string,route:string}} Offering */
/** @type {Offering[]} */
const offerings =
[
    { id: "at4", name: "AT-4", role: "Capture", surface: "Hardware", copy: "Exchangeable-sensor survey aircraft concept. RGB Survey: 34 min nominal example, 2.4 cm/pixel at 80 m. Thermal Grid changes both endurance and resolution.", route: "aircraft" },
    { id: "dock", name: "Dock One", role: "Revisit", surface: "Hardware", copy: "Proposed supervised charging and repeat-visit station for AT-4 RGB only. A 70-minute recharge target is untested; no unattended-operation approval.", route: "dock" },
    { id: "map", name: "TraceMap", role: "Interpret", surface: "Software", copy: "Proposed photogrammetry and change-review workflow, with GeoTIFF, PDF and annotation outputs. This demo supplies synthetic imagery only, not a processing engine.", route: "mapping" },
    { id: "thermal", name: "Thermal Grid", role: "Capture", surface: "Hardware", copy: "Relative thermal-pattern inspection concept for AT-4. 26 min nominal example, 18 cm/pixel at 80 m. Manual deployment only; no Dock One compatibility.", route: "aircraft" },
    { id: "fleet", name: "Fleet Control", role: "Revisit", surface: "Software", copy: "Proposed mission records, review roles, battery logs and quality notes. No aircraft connection, remote commands or actual identity system.", route: "dock" }
];
/** @typedef {{name:string,flight:number,footprint:number,resolution:string,dock:string,use:string}} Payload */
/** @type {Record<string, Payload>} */
const payloads =
{
    rgb: { name: "RGB Survey", flight: 34, footprint: 80, resolution: "2.4 cm/pixel", dock: "Proposed Dock One RGB workflow only", use: "Visible-light orthomosaics and dated change review" },
    thermal: { name: "Thermal Grid", flight: 26, footprint: 60, resolution: "18 cm/pixel", dock: "Not compatible with Dock One; manual deployment only", use: "Relative heat-pattern review; not a calibrated temperature guarantee" }
};
const $ = (selector) => document.querySelector(selector);
const navEvaluation = document.createElement("a");
navEvaluation.href = "#evaluation";
navEvaluation.className = "nav-evaluation";
navEvaluation.textContent = "Field evaluation ↗";
$("#nav").append(navEvaluation);
let activePayload = "rgb";
let mission = { geometry: "area", area: 20, length: 2, width: 150, payload: "rgb", overlap: 70, wind: 0 };
function renderProducts()
{
    const filter = Object.fromEntries(new FormData($("#product-filters")));
    const matches = offerings.filter((item) => (!filter.role || filter.role === item.role) && (!filter.surface || filter.surface === item.surface));
    $("#product-status").textContent = `${matches.length} offerings match.`;
    $("#product-results").innerHTML = matches.length ? matches.map((item) => `<article><div><p class="eyebrow">${item.role} / ${item.surface}</p><h2>${item.name}</h2></div><p>${item.copy}</p><a href="#${item.route}" ${item.id === "thermal" ? 'data-thermal="true"' : ""}>Explore ${item.name} →</a></article>`).join("") : "<p>No offerings match both choices. Try another role or Reset filters.</p>";
}
$("#product-filters").addEventListener("change", renderProducts);
$("#product-filters").addEventListener("reset", () => setTimeout(renderProducts));
$("#product-filters").addEventListener("submit", (event) => event.preventDefault());
function renderPayload()
{
    const payload = payloads[activePayload];
    $("#payload-selector").value = activePayload;
    $("#planner-form").elements.payload.value = activePayload;
    $("#payload-image").src = activePayload === "thermal" ? "aircraft-thermal.svg" : "aircraft.svg";
    $("#payload-image").alt = `Original AT-4 ${payload.name} concept illustration, with ${activePayload === "thermal" ? "orange thermal" : "cyan RGB"} sensor module`;
    $("#payload-image-caption").textContent = `${payload.name} configuration / original concept`;
    $("#payload-facts").innerHTML = `<h2>${payload.name}</h2><p>${payload.use}.</p><dl><dt>Sample resolution at 80 m AGL</dt><dd>${payload.resolution}, not ground accuracy</dd><dt>Nominal flight time</dt><dd>${payload.flight} min example, calm weather / new battery</dd><dt>Aircraft compatibility</dt><dd>AT-4 concept platform</dd><dt>Dock compatibility</dt><dd>${payload.dock}</dd></dl>`;
}
$("#payload-selector").addEventListener("change", () =>
{
    activePayload = $("#payload-selector").value;
    mission.payload = activePayload;
    renderPayload();
    estimateMission();
});
$("#thermal-entry").addEventListener("click", () =>
{
    activePayload = "thermal";
    mission.payload = activePayload;
    renderPayload();
    location.hash = "aircraft";
});
document.addEventListener("click", (event) =>
{
    if (event.target.closest("[data-thermal]"))
    {
        activePayload = "thermal";
        mission.payload = activePayload;
        renderPayload();
    }
});
const dockStages =
{
    conditions: "Check site access, clear approach, physical security, actual power and network, people, weather and lawful airspace access. A render cannot validate these conditions.",
    approval: "A qualified responsible operator reviews the mission, permissions, supervision and contingency. Remote or beyond-visual-line-of-sight operations may require special authorization. No automatic approval.",
    capture: "Proposed RGB-only repeat capture with supervision as legally required. Abort and recovery authority stays with a responsible operator. No flight commands exist in this demo.",
    review: "Review capture completeness, image quality, battery records and processing assumptions. Keep dated evidence and exceptions. A completed route is not proof of usable mapping accuracy."
};
$("#dock-stage").addEventListener("change", () => $("#dock-stage-copy").textContent = dockStages[$("#dock-stage").value]);
$("#dock-stage-copy").textContent = dockStages.conditions;
function calculateMission(data)
{
    const payload = payloads[data.payload];
    const values = [data.area, data.length, data.width, data.overlap, data.wind].map(Number);
    const [area, length, width, overlap, wind] = values;
    if (!payload || values.some((value) => !Number.isFinite(value)) || area < 1 || area > 200 || length < .5 || length > 20 || width < 100 || width > 500 || ![60, 70, 80].includes(overlap) || ![0, 5, 8].includes(wind))
    {
        return null;
    }
    const windFactor = { 0: 1, 5: .85, 8: .65 }[wind];
    const surveyMinutes = payload.flight * .8 - 4;
    const coverage = payload.footprint * (1 - overlap / 100) * 6 * windFactor * 60 * surveyMinutes / 10000;
    const target = data.geometry === "corridor" ? length * width / 10 : area;
    return { payload, target, surveyMinutes, windFactor, coverage, sorties: Math.ceil(target / coverage) };
}
function setGeometry()
{
    const corridor = $("#planner-form").elements.geometry.value === "corridor";
    $("#area-field").hidden = corridor;
    $("#corridor-fields").hidden = !corridor;
    $("#planner-form").elements.area.required = !corridor;
    $("#planner-form").elements.length.required = corridor;
    $("#planner-form").elements.width.required = corridor;
    $("#mission-shape").setAttribute("d", corridor ? "M50 300 175 245 280 250 420 150 550 105 570 155 440 200 300 305 190 300 70 355Z" : "M80 60H500V330H80Z");
    $("#mission-lines").setAttribute("d", corridor ? "M60 315 180 260 290 265 430 165 560 120M70 340 190 285 295 290 435 190 565 145" : "M110 90H470V135H110V180H470V225H110V270H470V310H110");
    $("#mission-title").textContent = corridor ? "Synthetic corridor strip and two illustrative survey lines, not navigable coordinates" : "Synthetic area and serpentine survey lines, not navigable coordinates";
}
function estimateMission()
{
    const data = Object.fromEntries(new FormData($("#planner-form")));
    const result = calculateMission(data);
    setGeometry();
    if (!result)
    {
        $("#planner-result").textContent = "Use area 1–200 ha, corridor length 0.5–20 km and width 100–500 m, with a listed overlap and wind assumption.";
        return;
    }
    mission = data;
    activePayload = data.payload;
    $("#planner-result").innerHTML = `<p class="eyebrow">${data.geometry === "corridor" ? "CORRIDOR" : "AREA"} / ${result.payload.name.toUpperCase()}</p><h2>${result.sorties} illustrative sorties</h2><p>Target ${result.target.toFixed(1)} ha · ${result.coverage.toFixed(2)} ha per assumed sortie<br>${result.surveyMinutes.toFixed(1)} usable survey min after reserve and transit<br>${data.overlap}% side overlap · 80% assumed front overlap<br>Wind factor ${result.windFactor.toFixed(2)} · 80 m AGL assumption<br>${result.payload.resolution} sample resolution, not verified accuracy</p><p>${result.payload.dock}. Regulation, terrain, wind, overlap, access and operator approval can invalidate this estimate. No approved flight plan generated.</p>`;
}
$("#planner-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    estimateMission();
});
$("#planner-form").addEventListener("change", estimateMission);
$("#planner-form").addEventListener("input", () =>
{
    $("#planner-result").textContent = "Inputs changed. Draw & estimate sample to update the result.";
});
$("#planner-form").addEventListener("reset", () => setTimeout(() =>
{
    activePayload = "rgb";
    estimateMission();
    renderPayload();
}));
$("#reset-change").addEventListener("click", () =>
{
    $("#change-range").value = 50;
    renderChange();
});
function renderChange()
{
    const value = Number($("#change-range").value);
    $("#change-after").style.clipPath = `inset(0 ${100 - value}% 0 0)`;
    $("#scrubber-value").textContent = `${value}% after image visible`;
    $("#change-range").setAttribute("aria-valuetext", `${value}% after image visible; ${100 - value}% before-only region`);
}
$("#change-range").addEventListener("input", renderChange);
const industries =
{
    infrastructure: { name: "Infrastructure", task: "Document a corridor and build a reviewable visible-change record.", capture: "AT-4 RGB Survey; line-of-sight and access planning remain operator responsibilities.", output: "Dated orthomosaic and human-reviewed change annotations; not a structural safety certification." },
    energy: { name: "Energy", task: "Flag relative heat patterns for qualified investigation.", capture: "AT-4 with Thermal Grid, manually deployed; Dock One not compatible.", output: "Relative thermal-pattern review with environmental caveats; not fault certification or calibrated absolute temperature." },
    construction: { name: "Construction", task: "Coordinate a repeat view of staging and disturbed ground.", capture: "AT-4 RGB Survey, with control/check points and processing review where needed.", output: "Dated mosaic and change notes; not a certified boundary, volume or engineering measurement." },
    emergency: { name: "Emergency assessment", task: "Document an authorized scene without interfering with response.", capture: "Operator-directed RGB or thermal tasking, only after incident-command and airspace coordination.", output: "A reviewable context record; no dispatch, rescue instruction, autonomous search or emergency service." }
};
function renderIndustry()
{
    const industry = industries[$("#industry-selector").value];
    $("#industry-workflow").innerHTML = `<p class="eyebrow">${industry.name}</p><h2>${industry.task}</h2><h3>Capture approach</h3><p>${industry.capture}</p><h3>Useful handover</h3><p>${industry.output}</p><a class="button" href="#evaluation">Scope a ${industry.name.toLowerCase()} evaluation ↗</a>`;
}
$("#industry-selector").addEventListener("change", () =>
{
    $("#evaluation-form").elements.industry.value = $("#industry-selector").value;
    renderIndustry();
    renderEvaluation();
});
const resourceData =
[
    { name: "AT-4 concept specification", topic: "Aircraft", text: "AT-4 fictional concept. RGB Survey: 34 min nominal flight time, 2.4 cm/pixel sample resolution at 80 m AGL. Thermal Grid: 26 min, 18 cm/pixel. Neither figure is guaranteed endurance, ground accuracy or permission to operate. Dock One proposed RGB-only workflow; no thermal compatibility. Calm weather/new battery assumptions. Actual reserve, transit, wind, terrain, overlap, lawful access and operator approval determine usable coverage." },
    { name: "Operator review checklist", topic: "Operations", text: "Original concept discussion checklist, not a complete flight checklist. Verify operator qualifications, local rules, site permission, airspace, people, weather, access, terrain, aircraft condition, battery state, payload calibration, supervision and contingency. Dock automation does not authorize remote/BVLOS operation. Use actual manufacturer procedures and competent local advice. No regulatory certification claimed." },
    { name: "TraceMap interpretation guide", topic: "Mapping", text: "Two dated synthetic mosaics: 1 Oct and 1 Nov 2026. New drawn staging bays in the north-west and orange disturbed-ground patch in the east. No measured area, AI output or ground accuracy. Real change review requires registration, control/check points, image quality and human review. Vegetation, shadows, surface moisture and alignment can create false changes. Proposed GeoTIFF/PDF/annotation exports are conceptual, not shipped processors." },
    { name: "Dock One site discussion", topic: "Operations", text: "Fictional supervised RGB-only charging concept. Proposed level secure pad, power, network, clear approach and qualified operator oversight. Recharge target 70 min is untested and depends on temperature and state. No weather station, launch controls, certification or operating approval in this static demo. Thermal Grid not compatible." }
];
function renderResources()
{
    const topic = $("#resource-filter").elements.topic.value;
    const matches = resourceData.filter((resource) => !topic || resource.topic === topic);
    $("#resource-status").textContent = `${matches.length} original concept resources.`;
    $("#resource-results").innerHTML = matches.map((resource) => `<article class="resource-item"><p class="eyebrow">${resource.topic} / ORIGINAL TEXT / ENGLISH</p><h2>${resource.name}</h2><p>Fictional design assumptions and review boundaries. Not a certificate, real operating manual or current regulatory guidance.</p><button data-download="${resource.name}">Download ${resource.name} ↓</button></article>`).join("");
}
$("#resource-filter").addEventListener("change", renderResources);
$("#resource-filter").addEventListener("reset", () => setTimeout(renderResources));
$("#resource-filter").addEventListener("submit", (event) => event.preventDefault());
document.addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-download]");
    if (!button)
    {
        return;
    }
    const resource = resourceData.find((item) => item.name === button.dataset.download);
    const url = URL.createObjectURL(new Blob([`${resource.name}\nAeroTrace fictional concept / original text\n\n${resource.text}\n\nNo commercial, regulatory or operational reliance. No actual aircraft or measurements.`], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = resource.name.toLowerCase().replaceAll(" ", "-") + ".txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});
const rules =
{
    US: "United States: FAA rules, pilot credentials, aircraft registration, airspace authorization and relevant operating limitations must be checked. Remote/BVLOS operations may need specific approval. Not legal advice.",
    UK: "United Kingdom: CAA requirements, operator/pilot responsibilities, airspace and operation category must be checked. Remote/BVLOS or higher-risk operations may need specific authorization. Not legal advice.",
    other: "Another jurisdiction: establish the applicable aviation authority, local operator requirements, site permission, privacy and airspace process before planning. No assumption of lawful operation."
};
function evaluationData()
{
    return Object.fromEntries(new FormData($("#evaluation-form")));
}
function evaluationSummary()
{
    const data = evaluationData();
    const industry = industries[data.industry];
    const thermal = data.output === "thermal";
    const output = { mosaic: "Visible-light orthomosaic", change: "Dated visible-change review", thermal: "Relative thermal-pattern review" }[data.output];
    return `${industry.name}; ${data.site === "corridor" ? "linear corridor" : "contained area"}; ${data.country}; desired output: ${output}. Configuration: AT-4 ${thermal ? "Thermal Grid; manual deployment, no Dock One compatibility" : "RGB Survey; supervised Dock One scope may be discussed"}. ${rules[data.country]} Operator readiness: ${data.operator || "not selected"}. No coordinates or site details collected.`;
}
function renderEvaluation()
{
    const data = evaluationData();
    const industry = industries[data.industry];
    $("#evaluation-context").textContent = `${industry.task} ${data.site === "corridor" ? "Corridor scope: review access, line-of-sight and segmented capture; no assumption that one flight covers a corridor." : "Area scope: review boundaries, terrain, obstructions and control/check-point needs."} ${rules[data.country]} ${data.output === "thermal" ? "Thermal Grid: manual deployment only, no Dock One; relative heat patterns, not calibrated temperature." : "RGB Survey supports the proposed visible-light output, subject to image and alignment quality."}`;
}
$("#evaluation-form").addEventListener("change", renderEvaluation);
$("#evaluation-next").addEventListener("click", () =>
{
    $("#evaluation-step-one").hidden = true;
    $("#evaluation-step-two").hidden = false;
    $("#evaluation-form").elements.operator.focus();
});
$("#evaluation-back").addEventListener("click", () =>
{
    $("#evaluation-step-two").hidden = true;
    $("#evaluation-step-one").hidden = false;
    $("#evaluation-form").elements.industry.focus();
});
$("#evaluation-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = evaluationData();
    if (!data.operator || !data.consent)
    {
        $("#evaluation-error").textContent = "Choose an operator readiness state and acknowledge the operating and demo boundaries. Your mission choices are preserved.";
        return;
    }
    $("#evaluation-error").textContent = "";
    $("#review-copy").textContent = evaluationSummary();
    $("#evaluation-review").showModal();
});
$("#evaluation-form").addEventListener("reset", () => setTimeout(() =>
{
    $("#evaluation-step-one").hidden = false;
    $("#evaluation-step-two").hidden = true;
    $("#evaluation-error").textContent = "";
    $("#evaluation-success").hidden = true;
    renderEvaluation();
}));
$("#review-close").addEventListener("click", () => $("#evaluation-review").close());
$("#evaluation-confirm").addEventListener("click", () =>
{
    $("#evaluation-review").close();
    $("#evaluation-success-copy").textContent = `Local reference AT-DEMO-026. ${evaluationSummary()} Brief prepared in this browser only. Nothing sent, scheduled, quoted or authorized. A real team would review lawful scope and agree output acceptance before any field work.`;
    $("#evaluation-success").hidden = false;
    $("#evaluation-success").scrollIntoView({ block: "center" });
});
$("#evaluation-edit").addEventListener("click", () =>
{
    $("#evaluation-success").hidden = true;
    $("#evaluation-step-two").hidden = true;
    $("#evaluation-step-one").hidden = false;
    $("#evaluation-form").elements.industry.focus();
});
const faqs =
[
    ["Is this a flight-control system?", "No. Aircraft, telemetry, mosaics and planner geometry are fictional visualizations. No live commands, aircraft connections, coordinates, weather feeds or real flight plans exist."],
    ["Does Dock One mean fully autonomous operations?", "No. Proposed repeat visits require a qualified responsible operator and supervision as legally required. Site permission, airspace and remote/BVLOS authorization must be verified; charging infrastructure grants no operating right."],
    ["What changes the coverage estimate?", "Regulation, terrain, overlap, wind, gusts, payload, access, reserve, transit, turns, image quality and operator approval. The simple formula is shown openly and omits many constraints; actual coverage can be lower or zero."],
    ["Can thermal findings certify an asset safe?", "No. Thermal Grid is a fictional relative-pattern concept, not a diagnostic or calibrated absolute-temperature guarantee. A qualified team must interpret environmental conditions and investigate suspected issues."],
    ["What accuracy does TraceMap guarantee?", "None here. Sample RGB 2.4 cm/pixel and thermal 18 cm/pixel at 80 m describe hypothetical pixel resolution, not ground or change-detection accuracy. Real projects need calibration, control/check points and quality review."],
    ["What site information should I enter?", "None that identifies a site. Choose generic industry, country, site shape and output only. Do not supply coordinates, infrastructure names, images, access credentials or sensitive operational details. No uploads or free-text contact fields."],
    ["Are these certified products with support?", "No real aircraft, certification, tested endurance, approved autonomy, manufacturer relationship or staffed support is claimed. This is an original static commercial design concept; downloads are discussion resources, not operating manuals."]
];
$("#faqs").innerHTML = faqs.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join("");
$("#menu").addEventListener("click", () =>
{
    const open = $("#menu").getAttribute("aria-expanded") !== "true";
    $("#menu").setAttribute("aria-expanded", String(open));
    $("#nav").classList.toggle("open", open);
});
document.addEventListener("keydown", (event) =>
{
    if (event.key === "Escape" && $("#menu").getAttribute("aria-expanded") === "true")
    {
        $("#menu").setAttribute("aria-expanded", "false");
        $("#nav").classList.remove("open");
        $("#menu").focus();
    }
});
function route()
{
    const requested = location.hash.slice(1) || "home";
    const name = document.querySelector(`[data-route="${CSS.escape(requested)}"]`) ? requested : "missing";
    document.querySelectorAll("[data-route]").forEach((section) => section.hidden = section.dataset.route !== name);
    if (name === "planner")
    {
        $("#planner-form").elements.payload.value = activePayload;
        estimateMission();
    }
    if (name === "aircraft")
    {
        renderPayload();
    }
    if (name === "evaluation")
    {
        $("#evaluation-form").elements.site.value = mission.geometry;
        $("#evaluation-form").elements.output.value = activePayload === "thermal" ? "thermal" : "mosaic";
        renderEvaluation();
    }
    $("#menu").setAttribute("aria-expanded", "false");
    $("#nav").classList.remove("open");
    document.title = `AeroTrace — ${{ home: "See the site. Understand the change.", products: "Systems & comparison", aircraft: "AT-4 aircraft", dock: "Dock One & Fleet Control", planner: "Sample mission planner", mapping: "TraceMap change viewer", industries: "Industry workflows", safety: "Operations & safety", resources: "Original concept resources", evaluation: "Local field-evaluation brief", policies: "Privacy & concept boundaries" }[name] || "Page not found"}`;
    document.querySelector('meta[name="description"]').content = `${document.title}. Fictional commercial surveying concept with explicit assumptions, operator responsibilities and no real flight control or sensitive site information.`;
    window.scrollTo(0, 0);
    $(`[data-route="${name}"] h1`)?.focus({ preventScroll: true });
}
if (matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches)
{
    let frame = 0;
    document.addEventListener("pointermove", (event) =>
    {
        const target = event.target.closest(".button");
        if (!target || frame)
        {
            return;
        }
        frame = requestAnimationFrame(() =>
        {
            const rect = target.getBoundingClientRect();
            target.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
            target.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
            frame = 0;
        });
    });
}
window.addEventListener("hashchange", route);
renderProducts();
renderPayload();
estimateMission();
renderChange();
renderIndustry();
renderResources();
renderEvaluation();
route();
