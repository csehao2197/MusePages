/** @typedef {{id:string,title:string,focus:string,minutes:number,rhythm:string,equipment:string,description:string}} Program */
/** @type {Program[]} */
const programs =
[
    { id: "steady", title: "Start steady", focus: "Strength", minutes: 20, rhythm: "2 nonconsecutive days/week", equipment: "None", description: "An introductory pattern of manageable strength sessions, with lower-impact alternatives and time between efforts." },
    { id: "room", title: "Room to move", focus: "Mobility", minutes: 12, rhythm: "2–3 flexible days/week", equipment: "Stable chair", description: "Supported movement options, with seated and standing versions and no requirement to reach the floor." },
    { id: "unwind", title: "Evening ease", focus: "Recovery", minutes: 8, rhythm: "As fits your evening", equipment: "None", description: "A gentle transition away from the workday. General habits and comfortable pauses, not treatment for sleep conditions." }
];
/** @typedef {{id:string,title:string,minutes:number,equipment:string,intensity:string,image:string,description:string}} Class */
/** @type {Class[]} */
const classes =
[
    { id: "room", title: "Room to move", minutes: 12, equipment: "Stable chair", intensity: "Gentle", image: "seated.svg", description: "A supported mobility concept with a complete seated option." },
    { id: "steady", title: "Start steady", minutes: 20, equipment: "None", intensity: "Moderate", image: "studio.svg", description: "An introductory strength class summary. Full class not supplied in this prototype." },
    { id: "unwind", title: "Evening ease", minutes: 8, equipment: "None", intensity: "Gentle", image: "seated.svg", description: "General wind-down education, without breath holds or sleep promises." },
    { id: "carry", title: "Everyday capacity", minutes: 25, equipment: "Light weights", intensity: "Moderate", image: "studio.svg", description: "A fictional progression option. Choose appropriate support before adding resistance." }
];
const $ = (selector) => document.querySelector(selector);
function programCard(program, index)
{
    return `<article class="program-card"><span class="number">0${index + 1}</span><p class="eyebrow">${program.focus} / ${program.minutes} MIN</p><h3>${program.title}</h3><p>${program.description}</p><p>${program.rhythm}<br>${program.equipment}</p><a href="#${program.id === "room" ? "class" : "finder"}">${program.id === "room" ? "Preview the supported class" : "Explore a starting rhythm"} →</a></article>`;
}
$("#home-programs").innerHTML = programs.map(programCard).join("");
function renderPrograms()
{
    const data = Object.fromEntries(new FormData($("#program-filter")));
    const matches = programs.filter((program) => (!data.focus || program.focus === data.focus) && program.minutes <= +data.time);
    $("#program-status").textContent = `${matches.length} programs match.`;
    $("#program-results").innerHTML = matches.length ? matches.map(programCard).join("") : "<p>No program matches both choices. Try more time or Reset programs.</p>";
    $("#program-comparison").innerHTML = matches.map((program) => `<tr><th>${program.title}</th><td>${program.focus}</td><td>${program.minutes} minutes</td><td>${program.rhythm}</td><td>${program.equipment}</td></tr>`).join("");
}
function renderClasses()
{
    const data = Object.fromEntries(new FormData($("#class-filter")));
    const matches = classes.filter((item) => (!data.search || item.title.toLowerCase().includes(data.search.trim().toLowerCase())) && item.minutes <= +data.minutes && (!data.equipment || item.equipment === data.equipment));
    $("#class-status").textContent = `${matches.length} classes match.`;
    $("#class-results").innerHTML = matches.length ? matches.map((item) => `<article class="class-card"><img src="${item.image}" width="900" height="750" alt="Original ${item.id === "room" || item.id === "unwind" ? "seated" : "home studio"} concept illustration" loading="lazy"><p class="eyebrow">${item.minutes} MIN / ${item.intensity}</p><h3>${item.title}</h3><p>${item.description}</p><p>Equipment: ${item.equipment}</p><a href="#${item.id === "room" ? "class" : item.id === "unwind" ? "recovery" : "finder"}">${item.id === "room" ? "Open written class preview" : "Explore this direction"} →</a></article>`).join("") : "<p>No classes match. Try fewer filters or Reset classes. There is no need to make a session fit today.</p>";
}
for (const [id, render] of [["program-filter", renderPrograms], ["class-filter", renderClasses]])
{
    $(`#${id}`).addEventListener("input", render);
    $(`#${id}`).addEventListener("submit", (event) => event.preventDefault());
    $(`#${id}`).addEventListener("reset", () => setTimeout(render));
}
let finderResult = null;
let previewActive = false;
let week = ["steady", "rest", "room", "rest", "steady", "rest", "rest"];
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const sessionOptions =
[
    { id: "rest", title: "Rest / open space", load: 0 },
    { id: "steady", title: "Start steady", load: 2 },
    { id: "room", title: "Room to move", load: 1 },
    { id: "unwind", title: "Evening ease", load: 0 },
    { id: "short", title: "10-min gentle sampler", load: 1 }
];
function renderWeek(focusIndex)
{
    $("#week").innerHTML = days.map((day, index) => `<article class="day" draggable="true" data-day="${index}"><p class="eyebrow">DAY ${index + 1}</p><h2>${day}</h2><label>Session for ${day}<select data-session="${index}">${sessionOptions.map((option) => `<option value="${option.id}" ${week[index] === option.id ? "selected" : ""}>${option.title}</option>`).join("")}</select></label><button data-later="${index}" aria-label="Move ${day} session to ${days[(index + 1) % 7]}">Move later ↔</button></article>`).join("");
    const intense = week.filter((id) => id === "steady").length;
    const consecutive = week.some((id, index) => id === "steady" && week[index + 1] === "steady");
    const rest = week.filter((id) => id === "rest" || id === "unwind").length;
    $("#load-warning").textContent = intense > 3 || consecutive || !rest ? "Load note: this sample has closely spaced or frequent strength work, or no open rest day. Consider spacing effort and adding rest. This is a conservative planning cue, not an assessment of your capacity." : "A spacious sample rhythm: effort is separated and rest remains available. Adapt freely; this is not a prescription.";
    if (Number.isInteger(focusIndex))
    {
        $(`[data-later="${focusIndex}"]`).focus();
    }
}
$("#week").addEventListener("change", (event) =>
{
    if (event.target.matches("[data-session]"))
    {
        week[+event.target.dataset.session] = event.target.value;
        const index = +event.target.dataset.session;
        renderWeek();
        $(`[data-session="${index}"]`).focus();
    }
});
function swapDays(first, second)
{
    [week[first], week[second]] = [week[second], week[first]];
    renderWeek(second);
}
$("#week").addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-later]");
    if (button)
    {
        const index = +button.dataset.later;
        swapDays(index, (index + 1) % 7);
    }
});
let draggedDay = null;
$("#week").addEventListener("dragstart", (event) =>
{
    draggedDay = +event.target.closest("[data-day]").dataset.day;
    event.dataTransfer.setData("text/plain", String(draggedDay));
    event.dataTransfer.effectAllowed = "move";
});
$("#week").addEventListener("dragover", (event) =>
{
    event.preventDefault();
    event.target.closest("[data-day]")?.classList.add("drag-over");
});
$("#week").addEventListener("dragleave", (event) => event.target.closest("[data-day]")?.classList.remove("drag-over"));
$("#week").addEventListener("drop", (event) =>
{
    event.preventDefault();
    const target = event.target.closest("[data-day]");
    if (target && Number.isInteger(draggedDay))
    {
        swapDays(draggedDay, +target.dataset.day);
    }
    draggedDay = null;
});
$("#week").addEventListener("dragend", () =>
{
    draggedDay = null;
    document.querySelectorAll(".drag-over").forEach((item) => item.classList.remove("drag-over"));
});
$("#reset-week").addEventListener("click", () =>
{
    week = ["steady", "rest", "room", "rest", "steady", "rest", "rest"];
    renderWeek();
});
$("#finder-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    const session = data.consideration === "seated" ? "room" : data.goal === "recovery" ? "unwind" : +data.minutes < 20 ? "short" : data.goal === "mobility" ? (data.equipment === "none" ? "short" : "room") : "steady";
    const count = data.experience === "returning" && session === "steady" ? Math.min(+data.days, 3) : +data.days;
    const order = [0, 3, 5, 1, 6];
    week = Array(7).fill("rest");
    for (let index = 0; index < count; index++)
    {
        week[order[index]] = session === "steady" && index > 1 ? (data.equipment === "none" ? "short" : "room") : session;
    }
    finderResult = { ...data, session, count };
    $("#recommendation").hidden = false;
    $("#recommendation-copy").textContent = `${sessionOptions.find((option) => option.id === session).title}: ${count} sample days per week, with open rest days. Goal: ${data.goal}. ${data.consideration === "seated" ? "Supported preference takes priority over intensity goals. Room to move is 12 minutes; pause at 10 if that is your available window." : `Your ${data.minutes}-minute window sets the upper starting direction, not a completion requirement.`} ${data.equipment === "weights" ? "Weights are optional; no resistance is added automatically." : data.equipment === "chair" || data.consideration === "seated" ? "A stable non-wheeled chair is needed for the supported option." : "No equipment preference: the gentle sampler and strength concept need no equipment."} ${data.experience === "returning" ? "Returning experience favors a conservative start with no more than two strength sessions." : "Regular experience still keeps rest and optional adaptations."}`;
    $("#preview-consent").checked = false;
    renderWeek();
    $("#recommendation").scrollIntoView({ block: "start" });
});
$("#finder-form").addEventListener("reset", () =>
{
    finderResult = null;
    $("#recommendation").hidden = true;
    $("#finder-error").textContent = "";
});
$("#begin-preview").addEventListener("click", () =>
{
    if (!$("#preview-consent").checked)
    {
        $("#finder-error").textContent = "Please acknowledge the educational demo boundary before beginning.";
        $("#preview-consent").focus();
        return;
    }
    if (!finderResult)
    {
        return;
    }
    previewActive = true;
    $("#member-welcome").textContent = "Your 14-day local preview is open. No account, payment or renewal was created. Edit the sample week at any time; reloading clears this preview.";
    location.hash = "member";
});
$("#end-preview").addEventListener("click", () =>
{
    previewActive = false;
    finderResult = null;
    week = ["steady", "rest", "room", "rest", "steady", "rest", "rest"];
    renderWeek();
    $("#member-welcome").textContent = "Explore a sample 14-day experience. No account is created.";
    $("#preview-status").textContent = "Local preview ended and week reset. Nothing was stored.";
});
let elapsed = 0;
let playing = false;
const transcript =
[
    "Welcome. Choose a comfortable, supported position; you may pause or stop at any time.",
    "This written preview introduces the choice of seated or standing participation. The option is part of the class.",
    "Move only in a comfortable range. No pace, range or repetition is required here.",
    "A pause can be the whole session. Stop for pain, dizziness or unusual breathlessness and seek appropriate help.",
    "Notice what feels manageable today. There is no score to reach and no missed movement to make up.",
    "The preview is ending. Take your time before returning to the rest of your day."
];
$("#transcript").innerHTML = transcript.map((line, index) => `<p><strong>0:${String(index * 10).padStart(2, "0")}</strong> ${line}</p>`).join("");
function renderPlayer()
{
    $("#caption").textContent = transcript[Math.min(5, Math.floor(elapsed / 10))];
    $("#caption").hidden = !$("#captions").checked;
    $("#seek").value = String(Math.floor(elapsed));
    $("#play").textContent = playing ? "Pause written preview" : "Play written preview";
    $("#player-state").textContent = `${playing ? "Playing" : "Paused"} · ${elapsed >= 60 ? "1:00" : "0:" + String(Math.floor(elapsed)).padStart(2, "0")} / 1:00 · ${$("#speed").value}×`;
}
setInterval(() =>
{
    if (playing && location.hash === "#class")
    {
        elapsed = Math.min(60, elapsed + +$("#speed").value);
        if (elapsed === 60)
        {
            playing = false;
        }
        renderPlayer();
    }
}, 1000);
$("#play").addEventListener("click", () =>
{
    if (elapsed >= 60)
    {
        elapsed = 0;
    }
    playing = !playing;
    renderPlayer();
});
$("#restart").addEventListener("click", () =>
{
    elapsed = 0;
    playing = false;
    renderPlayer();
});
$("#seek").addEventListener("input", (event) =>
{
    elapsed = +event.target.value;
    renderPlayer();
});
$("#captions").addEventListener("change", renderPlayer);
$("#speed").addEventListener("change", renderPlayer);
function modification()
{
    const seated = $("#modification").value === "seated";
    $("#class-art").src = seated ? "seated.svg" : "studio.svg";
    $("#class-art").alt = seated ? "Original seated adaptation concept illustration" : "Original supported standing concept illustration";
    $("#modification-copy").textContent = seated ? "Seated track: remain supported in a stable chair. No floor transfers are part of this concept. Choose only comfortable movement, or simply observe." : "Standing track: stable chair support may remain within reach. Standing is optional, not a progression requirement. Return to the seated version whenever useful.";
}
$("#modification").addEventListener("change", modification);
const coaches =
[
    { name: "Rowan Ellis", focus: "Strength", credential: "Fictional certified personal trainer profile", scope: "Gradual training progression and practical session planning. Not a physiotherapist." },
    { name: "Sam Rivera", focus: "Mobility", credential: "Fictional adapted-movement educator profile", scope: "Seated and supported general movement options. Not rehabilitation or diagnosis." },
    { name: "Jules Chen", focus: "Recovery", credential: "Fictional wellbeing coach profile", scope: "General habit reflection and wind-down routines. Not a sleep clinician or therapist." }
];
function renderCoaches()
{
    $("#coach-results").innerHTML = coaches.filter((coach) => !$("#coach-filter").value || coach.focus === $("#coach-filter").value).map((coach) => `<article class="program-card"><p class="eyebrow">${coach.focus}</p><h2>${coach.name}</h2><p>${coach.credential}</p><p>${coach.scope}</p><a href="#membership">Understand Coach Check-in →</a></article>`).join("");
}
$("#coach-filter").addEventListener("change", renderCoaches);
$("#coach-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    $("#coach-status").textContent = `Sample brief for ${data.coach}: ${data.topic}. A real coach would clarify scope before giving personal guidance. Nothing sent; no personal health information requested.`;
});
$("#teams-open").addEventListener("click", () => $("#teams-dialog").showModal());
$("#teams-close").addEventListener("click", () => $("#teams-dialog").close());
$("#teams-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    $("#teams-status").textContent = `${data.size} members × $12 = $${+data.size * 12}/month indicative, taxes excluded. Priority: ${data.priority}. No inquiry, contract or data report created.`;
});
const faqs =
[
    ["Is this medical or rehabilitation care?", "No. This is fictional general adult fitness and recovery education, not diagnosis, clinical advice or treatment. Seek qualified guidance for suitability or persistent concerns."],
    ["Do I have to finish a session?", "No. Pause, shorten, adapt or stop. No streak, catch-up requirement, calorie target or completion penalty is used."],
    ["Are seated options less valuable?", "No. They are complete options. The right version is one that feels manageable and appropriate to your circumstances, not a hierarchy."],
    ["Does the preview renew automatically?", "No. The local 14-day preview creates no subscription or charge. Illustrative paid memberships would be monthly and cancellable before the next billing date."],
    ["What does a coach check-in include?", "One asynchronous written exchange each week, with an illustrative two-business-day reply target. Not real-time, emergency, clinical or therapeutic support."],
    ["Does my employer see health information?", "No employee or individual activity information exists in this demo. The Teams concept explicitly excludes individual health reporting to employers."],
    ["What information is stored?", "None persistently. Only predefined sample preferences remain in memory. There are no free-text health fields, external calls or accounts."]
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
    const requested = location.hash.slice(1) || "home";
    const name = document.querySelector(`[data-route="${CSS.escape(requested)}"]`) ? requested : "missing";
    document.querySelectorAll("[data-route]").forEach((section) => section.hidden = section.dataset.route !== name);
    $("#menu").setAttribute("aria-expanded", "false");
    $("#nav").classList.remove("open");
    if (name !== "class")
    {
        playing = false;
        renderPlayer();
    }
    document.title = `Cadence Well — ${{ home: "Progress that fits real life", programs: "Programs", library: "Class library", class: "Room to move", finder: "Find your rhythm", planner: "Weekly rhythm builder", recovery: "Recovery & sleep", coaches: "Coaches & methodology", membership: "Memberships", member: "14-day member preview", policies: "Safety & policies" }[name] || "Page not found"}`;
    window.scrollTo(0, 0);
    $(`[data-route="${name}"] h1`)?.focus({ preventScroll: true });
}
window.addEventListener("hashchange", route);
renderPrograms();
renderClasses();
renderWeek();
renderCoaches();
renderPlayer();
modification();
route();
