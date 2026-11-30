/** @typedef {{id:string,title:string,artist:string,medium:string,image:string,year:number,duration:number,edition:string,price:number,ambient:string,thesis:string,description:string,transcript:string}} Work */
/** @type {Work[]} */
const works =
[
    { id: "interval", title: "Intervals", artist: "Ada Sen", medium: "Generative", image: "interval.svg", year: 2026, duration: 60, edition: "25 + 2 artist proofs", price: 900, ambient: "#272017", thesis: "A line, interrupted.", description: "A measured field bends around a single absence. The rule remains visible, but its result is no longer a grid. Ada’s fictional practice asks how a repeated instruction can hold a change in attention.", transcript: "Warm-white lines cross a black field, bending toward a quiet amber center. In the optional slow study, the entire field expands and returns over 24 seconds; the underlying drawing stays deterministic. No sound or flashing. A still frame preserves the complete composition." },
    { id: "fold", title: "Quiet Fold", artist: "Emil Orin", medium: "Spatial", image: "fold.svg", year: 2026, duration: 60, edition: "15 + 2 artist proofs", price: 1200, ambient: "#242431", thesis: "A plane can suggest a room.", description: "Three intersecting paper-like planes create an impossible corner. Emil’s fictional spatial study uses a flat screen to question the body’s expectation of depth, without requiring a headset or camera.", transcript: "Ivory, graphite and muted violet planes meet against a charcoal field. A small ochre rectangle interrupts their edges. Optional motion slowly expands and returns the composition over 24 seconds, not a 3D navigation. Still mode presents the full work without movement. No sound." },
    { id: "after", title: "Afterimage", artist: "Ivo Marin", medium: "Moving image", image: "after.svg", year: 2025, duration: 60, edition: "20 + 2 artist proofs", price: 750, ambient: "#1d2b2a", thesis: "Duration without demand.", description: "An invented moving-image study distilled here into a line-based composition and a slow optical drift. Ivo’s fictional work explores what remains when a frame is allowed to be quiet.", transcript: "Pale blue vertical lines are displaced around a dark horizontal opening. In the browser study, the still composition expands and returns very slowly. This is an original CSS/SVG interpretation, not a supplied film. No sound, rapid cuts or flashing; still mode retains all visual information." }
];
const $ = (selector) => document.querySelector(selector);
let saved = [];
let visited = [];
try
{
    const stored = JSON.parse(localStorage.getItem("parallax-preferences") || "{}");
    saved = Array.isArray(stored.saved) ? stored.saved.filter((id) => works.some((work) => work.id === id)) : [];
    visited = Array.isArray(stored.visited) ? stored.visited.filter((id) => works.some((work) => work.id === id)) : [];
}
catch {}
function persist()
{
    try
    {
        localStorage.setItem("parallax-preferences", JSON.stringify({ saved, visited }));
    }
    catch
    {
        $("#storage-status").textContent = "Local storage unavailable; choices remain active for this visit.";
    }
}
function workCard(work)
{
    return `<article class="work-card"><a href="#viewer?work=${work.id}"><img src="${work.image}" width="1600" height="750" alt="${work.title}, original work attributed to fictional artist ${work.artist}" loading="lazy"></a><p class="eyebrow">${work.artist} / ${work.year}</p><h3>${work.title}</h3><p>${work.medium} · 60-second browser study<br>${visited.includes(work.id) ? "Visited · return whenever you like" : "Open to looking"}</p><a href="#viewer?work=${work.id}">Experience ${work.title} →</a><button data-save="${work.id}" aria-pressed="${saved.includes(work.id)}">${saved.includes(work.id) ? "Saved ✓ · Remove" : "Save work"}</button></article>`;
}
let currentId = "interval";
let playing = false;
let elapsed = 0;
let muted = true;
const current = () => works.find((work) => work.id === currentId);
function updateSaved()
{
    $("#saved-count").textContent = String(saved.length);
    $("#saved-works").innerHTML = saved.length ? saved.map((id) =>
    {
        const work = works.find((item) => item.id === id);
        return `<article class="saved-row"><h3>${work.title}</h3><p>${work.artist}, ${work.year} · ${work.medium}</p><button data-save="${work.id}">Remove ${work.title}</button></article>`;
    }).join("") : "<p>No saved works yet. Choose Save on a work you want to return to.</p>";
    document.querySelectorAll("[data-save]").forEach((button) =>
    {
        const selected = saved.includes(button.dataset.save);
        button.textContent = selected ? "Saved ✓ · Remove" : "Save work";
        button.setAttribute("aria-pressed", String(selected));
    });
    $("#save-current").textContent = saved.includes(currentId) ? "Saved ✓ · Remove" : "Save this work";
    $("#save-current").setAttribute("aria-pressed", String(saved.includes(currentId)));
    $("#inquiry-references").textContent = `Saved references: ${saved.length ? saved.map((id) => { const work = works.find((item) => item.id === id); return `${work.title} / ${work.artist}`; }).join("; ") : "none yet. You can still ask about one work."}`;
}
function renderExhibition()
{
    $("#home-works").innerHTML = works.map(workCard).join("");
    $("#exhibition-works").innerHTML = works.map(workCard).join("");
    $("#visited-description").textContent = visited.length ? `Previously opened here: ${visited.map((id) => works.find((work) => work.id === id).title).join(", ")}. No need to see every work.` : "No visited markers yet. Choose any work to begin.";
    updateSaved();
}
function toggleSave(id)
{
    saved = saved.includes(id) ? saved.filter((value) => value !== id) : [...saved, id];
    $("#storage-status").textContent = "Saved work references updated.";
    persist();
    updateSaved();
}
document.addEventListener("click", (event) =>
{
    const save = event.target.closest("[data-save]");
    if (save)
    {
        const inDialog = Boolean(save.closest("dialog"));
        toggleSave(save.dataset.save);
        if (inDialog)
        {
            $("#saved-close").focus();
        }
    }
    const eventButton = event.target.closest("[data-event]");
    if (eventButton)
    {
        $("#event-status").textContent = `Local interest noted for ${eventButton.dataset.event}. Nothing booked or sent; no reminder will be delivered.`;
        eventButton.textContent = "Interest preview noted ✓";
    }
});
$("#save-current").addEventListener("click", () => toggleSave(currentId));
$("#saved-open").addEventListener("click", () =>
{
    updateSaved();
    $("#saved-dialog").showModal();
});
$("#saved-close").addEventListener("click", () => $("#saved-dialog").close());
$("#saved-inquiry").addEventListener("click", () => $("#saved-dialog").close());
$("#clear-preferences").addEventListener("click", () =>
{
    saved = [];
    visited = [];
    persist();
    renderExhibition();
    $("#storage-status").textContent = "Saved and visited work IDs cleared.";
});
$("#reset-visited").addEventListener("click", () =>
{
    visited = [];
    persist();
    renderExhibition();
});
function renderViewer()
{
    const work = current();
    $("#viewer-title").textContent = work.title;
    $("#viewer-artist").textContent = `${work.artist} / FICTIONAL ARTIST`;
    $("#viewer-meta").textContent = `${work.year} · ${work.medium} · 60-second browser study · Original SVG/CSS · Silent`;
    $("#viewer-image").src = work.image;
    $("#viewer-image").alt = `${work.title} by fictional artist ${work.artist}. ${work.transcript}`;
    $(".art-stage").style.setProperty("--ambient", work.ambient);
    document.body.style.setProperty("--fluent-acrylic", `${work.ambient}e0`);
    document.body.style.setProperty("--fluent-opaque", work.ambient);
    $("#work-thesis").textContent = work.thesis;
    $("#work-description").textContent = work.description;
    $("#work-transcript").textContent = work.transcript;
    $("#technical-copy").innerHTML = `<p>${work.title} / ${work.artist}, ${work.year}<br>Concept edition ${work.edition}<br>$${work.price.toLocaleString()} USD indicative, taxes excluded<br>Personal private-display right only; copyright retained.</p>`;
    $("#inquiry-work").value = work.id;
    updateSaved();
    renderTransport();
}
function renderTransport()
{
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    $(".art-stage").classList.toggle("playing", playing && !reduced);
    $("#art-play").textContent = playing ? "Pause slow study" : "Play slow study";
    $("#art-mute").textContent = muted ? "Muted · no audio track" : "Unmuted · no audio supplied";
    $("#art-mute").setAttribute("aria-pressed", String(muted));
    $("#viewer-caption").hidden = !$("#art-captions").checked;
    $("#viewer-caption").textContent = elapsed < 20 ? `${current().title} / ${current().artist}. ${current().thesis}` : elapsed < 40 ? "A measured composition, slowly expanding and returning. No outcome is waiting at the end." : "You can stay, pause, read the description or choose another work.";
    $("#viewer-state").textContent = `${playing ? "Study running" : "Still / paused"} · ${elapsed} of 60 seconds · ${reduced ? "Reduced motion: static art, written sequence only." : "Optional slow optical study."} Silent work.`;
}
$("#art-play").addEventListener("click", () =>
{
    if (elapsed === 60)
    {
        elapsed = 0;
    }
    playing = !playing;
    renderTransport();
});
$("#art-still").addEventListener("click", () =>
{
    playing = false;
    elapsed = 0;
    renderTransport();
});
$("#art-mute").addEventListener("click", () =>
{
    muted = !muted;
    renderTransport();
});
$("#art-captions").addEventListener("change", renderTransport);
setInterval(() =>
{
    if (playing && location.hash.startsWith("#viewer"))
    {
        elapsed = Math.min(60, elapsed + 1);
        if (elapsed === 60)
        {
            playing = false;
        }
        renderTransport();
    }
}, 1000);
function nextWork(direction)
{
    const index = works.findIndex((work) => work.id === currentId);
    location.hash = `viewer?work=${works[(index + direction + works.length) % works.length].id}`;
}
$("#previous-work").addEventListener("click", () => nextWork(-1));
$("#next-work").addEventListener("click", () => nextWork(1));
const archive =
[
    { title: "Measures of Attention", year: "2026", medium: "Generative", copy: "Current exhibition: line, absence and duration. Includes three complete browser works.", current: true },
    { title: "A Room Held Open", year: "2026", medium: "Spatial", copy: "Archive note: screen space as a temporary architecture. No full historical exhibition is supplied.", current: false },
    { title: "The Long Frame", year: "2025", medium: "Moving image", copy: "Archive note: duration without spectacle. Afterimage is presented in the current exhibition as an original browser interpretation.", current: false }
];
function renderArchive()
{
    const data = Object.fromEntries(new FormData($("#archive-form")));
    const matches = archive.filter((item) => (!data.year || data.year === item.year) && (!data.medium || data.medium === item.medium));
    $("#archive-status").textContent = `${matches.length} exhibition records match.`;
    $("#archive-results").innerHTML = matches.length ? matches.map((item) => `<article class="archive-item"><p class="eyebrow">${item.year} / ${item.medium}</p><h2>${item.title}</h2><p>${item.copy}</p><a href="#${item.current ? "exhibition" : "journal"}">${item.current ? "Enter the exhibition" : "Read related curatorial notes"} →</a></article>`).join("") : "<p>No archive records match. Try another year or Reset archive.</p>";
}
$("#archive-form").addEventListener("change", renderArchive);
$("#archive-form").addEventListener("submit", (event) => event.preventDefault());
$("#archive-form").addEventListener("reset", () => setTimeout(renderArchive));
function renderArtists()
{
    $("#artist-results").innerHTML = works.filter((work) => !$("#artist-filter").value || work.medium === $("#artist-filter").value).map((work) => `<article><img src="${work.image}" width="1600" height="750" alt="${work.title} by fictional artist ${work.artist}" loading="lazy"><p class="eyebrow">${work.medium} / FICTIONAL PROFILE</p><h2>${work.artist}</h2><p>${work.description}</p><p>Studio note: ${work.thesis} No real biography, award, institution or representation claim.</p><a href="#viewer?work=${work.id}">Experience ${work.title} →</a></article>`).join("");
}
$("#artist-filter").addEventListener("change", renderArtists);
const journal =
[
    { title: "Who chooses the rule?", tag: "Process", copy: "An algorithm carries a set of decisions; it does not remove them. In Intervals, the choice of spacing, line weight and displacement remains an authored act. Looking closely means noticing both the pattern and the decision that interrupts it." },
    { title: "A file is not a preservation plan.", tag: "Preservation", copy: "Keep source files, a documented environment, a checksum and a still reference. A future browser may interpret a work differently. Collecting responsibly includes a plan for discussion and migration, not an unsupported promise that a file will run forever." },
    { title: "Stillness is an access mode.", tag: "Access", copy: "A still frame and a written description are not lesser versions of an encounter. This exhibition defaults to stillness, offers optional slow motion and never requires a headset, camera, sound or a timed response." }
];
function renderJournal()
{
    $("#journal-results").innerHTML = journal.filter((item) => !$("#journal-filter").value || item.tag === $("#journal-filter").value).map((item) => `<article class="journal-item"><p class="eyebrow">${item.tag} / PARALLAX HOUSE DISPATCH / NOVEMBER 2026</p><h2>${item.title}</h2><p>${item.copy}</p></article>`).join("");
}
$("#journal-filter").addEventListener("change", renderJournal);
const events =
[
    { month: "11", date: "26 Nov 2026, 18:00 UTC", title: "Looking with the rule", access: "Text-led online conversation; transcript concept included." },
    { month: "12", date: "10 Dec 2026, 17:00 UTC", title: "Keeping digital work alive", access: "Online preservation roundtable; captioned format concept." }
];
function renderEvents()
{
    const matches = events.filter((event) => event.month === $("#event-month").value);
    $("#events").innerHTML = matches.length ? matches.map((event) => `<article class="event"><p class="eyebrow">${event.date} / FREE SAMPLE PROGRAM</p><h3>${event.title}</h3><p>${event.access} Fictional event; no actual session will occur.</p><button data-event="${event.title}">Preview program interest</button></article>`).join("") : "<p>No sample programs scheduled this month. Browse the dispatches instead.</p>";
    $("#event-status").textContent = "";
}
$("#event-month").addEventListener("change", renderEvents);
$("#inquiry-work").innerHTML = works.map((work) => `<option value="${work.id}">${work.title} / ${work.artist}</option>`).join("");
let inquirySummary = "";
$("#inquiry-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    const work = works.find((item) => item.id === data.work);
    inquirySummary = `${data.purpose}. Primary work: ${work.title} / ${work.artist}, ${work.year}. Question: ${data.question} Saved references: ${saved.length ? saved.map((id) => { const item = works.find((entry) => entry.id === id); return `${item.title} / ${item.artist}`; }).join("; ") : "none"}.`;
    $("#review-copy").textContent = inquirySummary;
    $("#review-dialog").showModal();
});
$("#review-close").addEventListener("click", () => $("#review-dialog").close());
$("#confirm-inquiry").addEventListener("click", () =>
{
    $("#review-dialog").close();
    $("#success-copy").textContent = `Local reference PH-DEMO-026. ${inquirySummary} Nothing was sent, sold or reserved. A real gallery would confirm scope, rights and technical requirements before proposing terms.`;
    $("#inquiry-success").hidden = false;
    $("#inquiry-success").scrollIntoView({ block: "center" });
});
$("#edit-inquiry").addEventListener("click", () =>
{
    $("#inquiry-success").hidden = true;
    $("#inquiry-work").focus();
});
const faqs =
[
    ["What am I collecting?", "A limited personal display license to a versioned digital work, not copyright, a token or a promise of appreciation. All edition terms here are fictional examples."],
    ["Are editions actually available?", "No live inventory or real sale exists. Edition counts describe a concept structure, not remaining stock or scarcity."],
    ["Can a museum display a personal edition?", "Public display needs a separate institutional agreement naming venue, duration, context and access provisions. A household license does not cover it."],
    ["Do I need special hardware?", "These browser studies use local SVG/CSS in a modern browser, with still alternatives. No headset, camera, wallet or GPU-specific renderer is required."],
    ["Is the work guaranteed to run forever?", "No. Versioned source, reference stills and documentation support preservation; future migration and technical support would need agreed scope."],
    ["Can I experience the work without motion or sound?", "Yes. Stillness is the default, written descriptions accompany every work and all works are silent. Reduced-motion mode keeps the art static even during the written sequence."],
    ["What is saved about me?", "Only saved and visited work IDs on this device. No account, analytics or contact data. Clear them from Saved works."]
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
    let name = document.querySelector(`[data-route="${CSS.escape(requested)}"]`) ? requested : "missing";
    if (name === "viewer")
    {
        const id = new URLSearchParams(query).get("work") || "interval";
        if (!works.some((work) => work.id === id))
        {
            name = "missing";
        }
        else
        {
            currentId = id;
            if (!visited.includes(id))
            {
                visited.push(id);
                persist();
            }
            playing = false;
            elapsed = 0;
            renderViewer();
            renderExhibition();
        }
    }
    else
    {
        playing = false;
        $(".art-stage").classList.remove("playing");
    }
    document.querySelectorAll("[data-route]").forEach((section) => section.hidden = section.dataset.route !== name);
    $("#menu").setAttribute("aria-expanded", "false");
    $("#nav").classList.remove("open");
    updateSaved();
    document.title = `Parallax House — ${name === "viewer" ? `${current().title} / ${current().artist}` : ({ home: "New media. Serious looking.", exhibition: "Measures of Attention", archive: "Exhibition archive", artists: "Artists", collecting: "Edition & display guidance", journal: "Journal & programs", inquiry: "Collector conversation", policies: "Policies" }[name] || "Page not found")}`;
    window.scrollTo(0, 0);
    $(`[data-route="${name}"] h1`)?.focus({ preventScroll: true });
}
window.addEventListener("hashchange", route);
renderExhibition();
renderArchive();
renderArtists();
renderJournal();
renderEvents();
route();
