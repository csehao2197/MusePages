"use strict";
const $ = (selector) => document.querySelector(selector);
/** @type {{name:string,type:string,place:string,area:number,status:string,copy:string}[]} */
const projects =
[
    { name: "Linden Public Library", type: "Civic", place: "Gothenburg", area: 4800, status: "Concept", copy: "A timber civic living room around a daylit public route. Municipal client concept; North Section Structures and Civic Access Studio are fictional collaborators." },
    { name: "Courtyard / 64 Homes", type: "Housing", place: "Rotterdam", area: 7200, status: "Design development", copy: "A fictional mixed-income housing study around a shared garden. Housing-association client; access and tenure mix remain design targets." },
    { name: "Foundry Commons", type: "Reuse", place: "Manchester", area: 3600, status: "Concept", copy: "A retained industrial frame, reopened to public life. Civic-trust client concept; existing structure requires survey and verification." }
];
function card(project)
{
    return `<article class="project-card" data-type="${project.type}"><img src="library.svg" width="1400" height="780" alt="Original architectural concept illustration used as a study reference; not photography of ${project.name}"><p class="eyebrow">${project.type.toUpperCase()} / ${project.place.toUpperCase()} / ${project.status.toUpperCase()}</p><h3>${project.name}</h3><p>${project.area.toLocaleString("en-US")} m² · ${project.copy}</p><a href="${project.type === "Civic" ? "#case" : "#contact"}">${project.type === "Civic" ? "Read the case study" : "Discuss a similar brief"} →</a></article>`;
}
$("#featured").innerHTML = projects.map(card).join("");
const parameters = new URLSearchParams(location.search);
for (const id of ["type", "place", "scale", "status"])
{
    const select = $(`#${id}`);
    if ([...select.options].some((option) => option.value === parameters.get(id)))
    {
        select.value = parameters.get(id);
    }
}
function filter(update = true)
{
    const filtered = projects.filter((project) => ($("#type").value === "all" || project.type === $("#type").value) && ($("#place").value === "all" || project.place === $("#place").value) && ($("#status").value === "all" || project.status === $("#status").value) && ($("#scale").value === "all" || ($("#scale").value === "small" ? project.area < 5000 : project.area >= 5000)));
    $("#project-count").textContent = `${filtered.length} projects${filtered.length ? "" : " · No matching work. Clear filters or broaden the brief."}`;
    $("#project-list").innerHTML = filtered.map(card).join("");
    if (update)
    {
        const url = new URL(location.href);
        for (const id of ["type", "place", "scale", "status"])
        {
            $(`#${id}`).value === "all" ? url.searchParams.delete(id) : url.searchParams.set(id, $(`#${id}`).value);
        }
        history.replaceState(null, "", url);
    }
}
["type", "place", "scale", "status"].forEach((id) => $(`#${id}`).addEventListener("change", () => filter()));
$("#clear").addEventListener("click", () =>
{
    ["type", "place", "scale", "status"].forEach((id) => $(`#${id}`).value = "all");
    filter();
});
$("#reuse-slider").addEventListener("input", () =>
{
    $("#after").style.clipPath = `inset(0 ${100 - Number($("#reuse-slider").value)}% 0 0)`;
    $("#reuse-caption").textContent = `${$("#reuse-slider").value}% proposed after view. Original schematic, not a completed building.`;
});
const plans =
{
    ground: "01 / Ground plan — a continuous public route links the square, reading hall and garden. Schematic, not a construction drawing.",
    section: "02 / Long section — the raised central reading hall brings daylight deeper into the shared interior. Schematic, not a construction drawing.",
    street: "03 / Street elevation — a timber colonnade creates a sheltered threshold along the square. Schematic, not a construction drawing."
};
document.querySelectorAll("[data-plan]").forEach((button) => button.addEventListener("click", () =>
{
    document.querySelectorAll("[data-plan]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    $("#drawing").dataset.mode = button.dataset.plan;
    $("#drawing").setAttribute("aria-label", plans[button.dataset.plan]);
    $("#drawing-caption").textContent = plans[button.dataset.plan];
}));
const services = [["Civic & cultural design", "Libraries, arts and civic buildings. Engagement, concept and design-development scopes agreed in writing."], ["Mixed-income housing", "Housing with shared space and legible access. Tenure, affordability and local regulations require client-specific review."], ["Adaptive reuse", "Retention-first feasibility, material assessment and design. Structural condition must be independently surveyed."], ["Campus & workplace strategy", "Space-use studies and long-term estate scenarios before building more."], ["Urban research & engagement", "Public-realm inquiry, stakeholder mapping and proposed workshops; no claim of speaking for an entire community."]];
$("#services").innerHTML = services.map(([title, copy]) => `<article><h3>${title}</h3><p>${copy}</p><a href="#contact">Discuss this scope →</a></article>`).join("");
const people = [["Ada Rowe", "Architecture", "Design principal · civic and cultural concepts"], ["Mika Verne", "Urban research", "Research lead · engagement and public-realm studies"], ["Ellis Park", "Climate design", "Environmental design lead · whole-life carbon assumptions"], ["Jules Marin", "Architecture", "Project architect · housing and reuse studies"]];
function directory()
{
    $("#people").innerHTML = people.filter((person) => $("#people-filter").value === "all" || person[1] === $("#people-filter").value).map(([name, discipline, role]) => `<article class="person"><div class="initial" aria-hidden="true">${name.split(" ").map((word) => word[0]).join("")}</div><h3>${name}</h3><p>${discipline} / ${role}</p><p>Fictional team biography. Collaborative practice, careful documentation and clear scope boundaries.</p></article>`).join("");
}
$("#people-filter").addEventListener("change", directory);
const notes = [["What makes a public threshold?", "Public life", "18 Nov 2026", "An entrance is a set of decisions: opening hours, sightlines, signage and the invitation to pause. Our fictional research framework would test those decisions with users, not assume a generous-looking doorway is enough."], ["Timber, with a baseline", "Materials", "10 Nov 2026", "Carbon targets need scope, reference case and material assumptions. Our library's 38% A1–A5 target is illustrative and excludes operational energy. It is not a verified outcome."], ["Keep the frame, change the invitation", "Reuse", "02 Nov 2026", "Retention starts with survey evidence, structural capacity and future use. The social memory of a building matters alongside its material quantity."]];
function journal()
{
    const filtered = notes.filter((note) => ($("#journal-tag").value === "all" || note[1] === $("#journal-tag").value) && note.join(" ").toLowerCase().includes($("#journal-search").value.toLowerCase().trim()));
    $("#journal-count").textContent = `${filtered.length} notes${filtered.length ? "" : " · No matches. Broaden the topic or clear the search."}`;
    $("#journal-list").innerHTML = filtered.map(([title, tag, date, copy]) => `<article class="journal-entry"><p class="eyebrow">${tag} / ${date} / FICTIONAL RESEARCH NOTE</p><h2>${title}</h2><details><summary>Read the note</summary><p>${copy}</p></details></article>`).join("");
}
$("#journal-search").addEventListener("input", journal);
$("#journal-tag").addEventListener("change", journal);
$("#jobs").innerHTML = [["Project architect", "Civic design / Gothenburg concept studio"], ["Urban researcher", "Engagement / hybrid concept role"]].map(([title, copy]) => `<article class="job"><h2>${title}</h2><p>${copy}. Fictional vacancy; no application materials collected.</p><button class="button" data-job="${title}">Preview application boundary →</button></article>`).join("");
$("#jobs").addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-job]");
    if (button)
    {
        $("#job-status").textContent = `${button.dataset.job}: this is an application-link simulation, not an open role. Do not send a CV, portfolio or personal employment details.`;
    }
});
const faqs = [["When should a client get in touch?", "Early ideas and feasibility questions are welcome. A first conversation would clarify context before proposing scope."], ["Do you provide a fee online?", "No. Fees depend on scope, stage, jurisdiction and team responsibilities. No fee estimate or contract is generated here."], ["Are these buildings complete?", "No. These are fictional concept and design-development projects, not built work."], ["Are climate results verified?", "No. Targets are illustrative; definitions, baselines and exclusions are disclosed in the case study."], ["Who receives credit?", "Each case identifies client type, architectural scope and fictional collaborators. Original SVG/CSS art is credited separately from project authorship."], ["What happens after an inquiry?", "In a real practice, a team would review fit, conflicts and professional requirements before a conversation. This demo sends nothing."]];
$("#faq").innerHTML = faqs.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join("");
$("#inquiry").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    $("#inquiry-status").textContent = `Local review prepared for ${data.get("organization")}: ${data.get("type")}, ${data.get("stage").toLowerCase()}. Demo contact ${data.get("name")} / ${data.get("email")}. No inquiry was sent or appointment created. You can edit all fields.`;
});
$("#newsletter").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#newsletter-status").textContent = "Demo list confirmed locally. No email was stored or sent.";
    event.currentTarget.reset();
});
const info =
{
    privacy: ["A conversation with boundaries.", "No analytics, trackers, storage, permissions or remote assets are used. Portfolio filters appear in the shareable URL only. Form data remains in memory and is never transmitted. Do not enter confidential project or financial information."],
    accessibility: ["Belonging begins with access.", "Keyboard-operable filters, native disclosure controls, labeled comparison slider, synchronized drawing captions and visible focus are provided. No autoplay or motion is needed. The buildings themselves are unverified concepts, not claims of certified physical accessibility."],
    legal: ["A practice imagined.", "All projects, clients, people and collaborators are fictional. No professional registration, planning approval, award or verified climate outcome is claimed. Original SVG/CSS artwork is concept illustration, not photography. No third-party imagery. No real professional engagement is offered."]
};
function route()
{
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
    document.title = `Common Ground Architecture — ${name === "home" ? "Buildings become belonging." : name}`;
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
filter(false);
directory();
journal();
route();
