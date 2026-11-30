"use strict";
const $ = (selector) => document.querySelector(selector);
/** @type {{name:string,purpose:string,target:string,maturity:string}[]} */
const capabilities =
[
    { name: "Kestrel", purpose: "Reusable orbital vehicle", target: "8,000 kg to LEO · 4.2 m fairing", maturity: "Development concept" },
    { name: "Selene", purpose: "Lunar cargo lander", target: "350 kg delivered cargo", maturity: "Concept study" },
    { name: "Watchtower", purpose: "Earth observation", target: "5 m optical · daily revisit target", maturity: "Constellation concept" },
    { name: "Pathfinder", purpose: "Research rideshare service", target: "20–200 kg payload class", maturity: "Proposed integration service" }
];
$("#capabilities").innerHTML = capabilities.map((item) => `<tr><th>${item.name}</th><td>${item.purpose}</td><td>${item.target}</td><td>${item.maturity}</td></tr>`).join("");
const parts =
{
    payload: ["A place for the next question.", "A 4.2 m fairing envelope targets flexible integration for research payloads. The 8,000 kg low-Earth-orbit target depends on trajectory and recovery profile; no flight capability is demonstrated."],
    avionics: ["Decisions, independently checked.", "Redundant sensing and fault-management requirements are part of the proposed architecture. Verification evidence, not a graphic, would establish readiness for flight."],
    propulsion: ["Thrust with a defined boundary.", "A proposed liquid-oxygen and methane propulsion system is sized around the mission profile. Engine performance remains a development target, not a demonstrated capability."],
    reuse: ["Return is only the first step.", "Proposed recovery surfaces and accessible inspection zones support a reusable first stage. No landing, turnaround time or reuse cycle has been demonstrated."]
};
document.querySelectorAll("[data-part]").forEach((button) => button.addEventListener("click", () =>
{
    document.querySelectorAll("[data-part]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    $("#part-title").textContent = parts[button.dataset.part][0];
    $("#part-copy").textContent = parts[button.dataset.part][1];
}));
const missions =
[
    ["2026 Q3", "Ground systems review", "completed", "Completed fictional interface and handling simulation. Not a flight."],
    ["2027 Q4", "Pathfinder 01", "scheduled", "Proposed research rideshare. Subject to development and authorization."],
    ["2028 Q2", "Watchtower pathfinder", "concept", "Single-satellite concept to validate optical calibration and downlink assumptions."],
    ["2029 Q3", "Selene cargo demonstration", "concept", "Lunar accommodation and surface-delivery concept. No launch committed."]
];
function manifest()
{
    const filtered = missions.filter((mission) => $("#mission-filter").value === "all" || mission[2] === $("#mission-filter").value);
    $("#mission-count").textContent = `${filtered.length} milestones · all fictional`;
    $("#mission-list").innerHTML = filtered.map(([date, name, status, copy]) => `<article class="mission-row"><span>${date}</span><div><h3>${name}</h3><p>${copy}</p></div><p>${status === "completed" ? "Completed simulation" : status === "scheduled" ? "Scheduled concept" : "Concept study"}</p></article>`).join("");
}
$("#mission-filter").addEventListener("change", manifest);
$("#reset-missions").addEventListener("click", () =>
{
    $("#mission-filter").value = "all";
    manifest();
});
let angle = 0;
let orbitTimer;
function stepOrbit()
{
    angle = (angle + 45) % 360;
    $(".orbital-track").style.setProperty("--angle", `${angle}deg`);
    $("#orbit-status").textContent = `Schematic position ${angle}° · not an ephemeris`;
}
function stopOrbit()
{
    clearInterval(orbitTimer);
    orbitTimer = undefined;
    $("#orbit-play").textContent = "Play illustration";
}
$("#orbit-step").addEventListener("click", () =>
{
    stopOrbit();
    stepOrbit();
});
$("#orbit-play").addEventListener("click", () =>
{
    if (orbitTimer)
    {
        stopOrbit();
    }
    else if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    {
        stepOrbit();
        $("#orbit-status").textContent += " · static step for reduced motion";
    }
    else
    {
        orbitTimer = setInterval(stepOrbit, 1200);
        $("#orbit-play").textContent = "Pause illustration";
    }
});
const fields =
{
    rideshare: '<label>Example payload mass, kg<input type="number" name="requirement" min="20" max="200" value="60" required></label><p class="fine">Target class: 20–200 kg. Detailed feasibility is not assessed here.</p>',
    lunar: '<label>Example delivered cargo, kg<input type="number" name="requirement" min="1" max="350" value="100" required></label><p class="fine">Selene target limit: 350 kg. No hazardous or regulated details.</p>',
    data: '<label>Example study region<select name="requirement"><option>Coastal change</option><option>Crop stress</option><option>Disaster context research</option></select></label><p class="fine">Research only. No coordinates or sensitive targets requested.</p>'
};
function service()
{
    $("#service-fields").innerHTML = fields[$("#service").value];
}
$("#service").addEventListener("change", service);
$("#inquiry-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const units = $("#service").value === "data" ? "" : " kg";
    $("#review-copy").textContent = `${data.get("organization")}: ${$("#service").selectedOptions[0].textContent}, example requirement ${data.get("requirement")}${units}. Demo contact: ${data.get("email")}.`;
    $("#inquiry-status").textContent = "Local review prepared. No request has been submitted.";
    $("#review").showModal();
});
["#close-review", "#edit-inquiry"].forEach((selector) => $(selector).addEventListener("click", () => $("#review").close()));
const jobs =
[
    ["Mission integration engineer", "Engineering", "Remote / fictional", "Own interface clarity from initial requirements to test planning."],
    ["Ground operations planner", "Operations", "Coastal test site / fictional", "Turn safety gates into clear, repeatable operational procedures."],
    ["Optical calibration scientist", "Research", "Hybrid / fictional", "Make image quality and uncertainty useful to environmental researchers."]
];
function careers()
{
    const filtered = jobs.filter((job) => $("#job-filter").value === "all" || job[1] === $("#job-filter").value);
    $("#job-count").textContent = `${filtered.length} illustrative roles · no applications collected`;
    $("#jobs").innerHTML = filtered.map(([title, discipline, location, copy]) => `<article class="job"><p>${discipline}</p><div><h3>${title}</h3><p>${copy}</p><details><summary>Role expectations</summary><p>Explain uncertainty, document decisions and collaborate across disciplines. This is an example role, not an open vacancy. Do not send a CV.</p></details></div><p>${location}</p></article>`).join("");
}
$("#job-filter").addEventListener("change", careers);
$("#press").addEventListener("click", () =>
{
    const blob = new Blob(["PEREGRINE ORBITAL — FICTIONAL CONCEPT BRIEF\n17 November 2026\nNo demonstrated launches or regulatory approvals.\n" + capabilities.map((item) => `${item.name}: ${item.target}. ${item.maturity}.`).join("\n") + "\nAll artwork original; all claims illustrative."], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "peregrine-concept-brief.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $("#press-status").textContent = "Original concept briefing prepared as a text download. No official press kit is claimed.";
});
$("#newsletter").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#newsletter-status").textContent = "Demo list confirmed locally. No email was stored or sent.";
    event.currentTarget.reset();
});
const info =
{
    privacy: ["A bounded conversation.", "No analytics, trackers, permissions, remote assets or storage are used. Form entries remain only in this page's memory. Use fictional non-sensitive values; do not enter proprietary, export-controlled or security-related information."],
    accessibility: ["Access to the idea.", "Keyboard-operable cutaway controls, native forms and dialogs, visible focus, static reduced-motion orbital steps and responsive tables support access without autoplay or visual-only telemetry."],
    legal: ["Concept, not capability.", "Peregrine Orbital and its missions are fictional. All technical values are targets. No flight, reuse, launch authorization or operating constellation is claimed. Original SVG vehicle and CSS launch/Earth art are illustrations. No third-party imagery. No commercial service is offered."],
    journal: ["Engineering notes.", "Note 01: A useful payload interface defines exclusions as clearly as capacity. Note 02: Mission end is an initial design requirement. No social channels are operated for this fictional brand."]
};
function route()
{
    stopOrbit();
    const name = location.hash.slice(1) || "home";
    const target = Object.hasOwn(info, name) ? "info" : document.querySelector(`[data-route="${CSS.escape(name)}"]`) ? name : "404";
    document.querySelectorAll("[data-route]").forEach((section) => section.hidden = section.dataset.route !== target);
    if (target === "info")
    {
        $("#info-title").textContent = info[name][0];
        $("#info-copy").textContent = info[name][1];
    }
    $("#nav").classList.remove("open");
    $("#menu").setAttribute("aria-expanded", "false");
    document.title = `Peregrine Orbital — ${name === "home" ? "Build beyond the horizon." : name}`;
    if (location.hash)
    {
        const heading = document.querySelector(`[data-route="${target}"] h1`);
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
        scrollTo(0, 0);
    }
}
$("#menu").addEventListener("click", () => $("#menu").setAttribute("aria-expanded", String($("#nav").classList.toggle("open"))));
document.addEventListener("keydown", (event) =>
{
    if (event.key === "Escape" && $("#nav").classList.contains("open"))
    {
        $("#nav").classList.remove("open");
        $("#menu").setAttribute("aria-expanded", "false");
        $("#menu").focus();
    }
});
window.addEventListener("hashchange", route);
window.addEventListener("pagehide", stopOrbit);
manifest();
service();
careers();
route();
