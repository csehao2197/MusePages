"use strict";
const $ = (selector) => document.querySelector(selector);
/** @type {{id:string,name:string,place:string,season:string,style:string,nights:number,price:number,note:string}[]} */
const journeys =
[
    { id: "iceland", name: "Iceland After Light", place: "Iceland", season: "Summer", style: "Nature", nights: 7, price: 9800, note: "Private south-coast circuit · uneven coastal terrain" },
    { id: "japan", name: "Quiet Japan", place: "Japan", season: "Autumn", style: "Culture", nights: 10, price: 14500, note: "Architecture & craft · some traditional stays have stairs" },
    { id: "patagonia", name: "Patagonia by Air and Trail", place: "Patagonia", season: "Winter", style: "Nature", nights: 9, price: 16800, note: "Southern summer expedition · weather-dependent flights" },
    { id: "med", name: "Mediterranean Houses", place: "Mediterranean", season: "Summer", style: "Retreat", nights: 7, price: 11200, note: "Private-villa collection · host and chef visits by arrangement" }
];
let saved = [];
try
{
    const stored = JSON.parse(localStorage.getItem("elsewhere-shortlist"));
    if (Array.isArray(stored))
    {
        saved = stored.filter((id) => ["lodge", "craft", "house", "trail"].includes(id));
    }
}
catch {}
const stays =
[
    { id: "lodge", name: "The Basalt Lodge", place: "iceland", copy: "Eight fictional rooms, an open kitchen and views toward the south coast. Included as an example stay within the Iceland itinerary." },
    { id: "craft", name: "At the workshop table", place: "japan", copy: "A private craft conversation arranged around a maker's working day. Example experience, subject to host agreement." },
    { id: "house", name: "The Olive Courtyard", place: "med", copy: "A fictional four-bedroom house with a shaded dining court. Access and pool safety reviewed before any proposal." },
    { id: "trail", name: "A guide's quieter trail", place: "patagonia", copy: "A locally guided half-day walk chosen for weather and group pace. Alternatives discussed when conditions change." }
];
function card(journey)
{
    return `<article class="journey-card"><div class="landscape" data-place="${journey.id}" role="img" aria-label="Original abstract ${journey.place} landscape"></div><p class="eyebrow">${journey.place} / ${journey.season}</p><h3>${journey.name}</h3><p>${journey.nights} nights · from $${journey.price.toLocaleString("en-US")}/person</p><p>${journey.note}</p><a href="${journey.id === "iceland" ? "#journey" : "#compose"}" data-destination="${journey.id}">${journey.id === "iceland" ? "Explore the itinerary" : "Compose this journey"} →</a></article>`;
}
function filter()
{
    const filtered = journeys.filter((journey) => ($("#season").value === "all" || journey.season === $("#season").value) && ($("#style").value === "all" || journey.style === $("#style").value));
    $("#results").textContent = `${filtered.length} journeys${filtered.length ? "" : " · No match for this combination. Try another season or clear filters."}`;
    $("#journeys").innerHTML = filtered.map(card).join("");
}
$("#home-journeys").innerHTML = journeys.map(card).join("");
$("#comparison").innerHTML = journeys.map((journey) => `<tr><th>${journey.name}</th><td>${journey.nights}</td><td>$${journey.price.toLocaleString("en-US")}/person</td><td>${journey.note}</td></tr>`).join("");
$("#destination").innerHTML = journeys.map((journey) => `<option value="${journey.id}">${journey.name}</option>`).join("");
$("#season").addEventListener("change", filter);
$("#style").addEventListener("change", filter);
$("#clear-filters").addEventListener("click", () =>
{
    $("#season").value = "all";
    $("#style").value = "all";
    filter();
});
function quick()
{
    const journey = journeys.find((item) => item.id === $("#quick-destination").value);
    const seasons = { iceland: "June–September", japan: "October–November", patagonia: "December–February", med: "May–September" };
    $("#quick-context").textContent = `${seasons[journey.id]} · ${journey.nights} nights · from $${journey.price.toLocaleString("en-US")}/person`;
    $(".hero").style.setProperty("--accent", { iceland: "#3e6264", japan: "#686d4e", patagonia: "#376c81", med: "#9b674d" }[journey.id]);
    const image = $(".hero > img");
    image.src = journey.id === "iceland" ? "coast.svg" : `${journey.id}.svg`;
    image.alt = `Original ${journey.place} landscape illustration, not photography`;
    $(".art-credit").textContent = `ORIGINAL LANDSCAPE ILLUSTRATION · ${journey.name.toUpperCase()}`;
}
$("#quick-destination").addEventListener("change", quick);
$("#quick").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#destination").value = $("#quick-destination").value;
    location.hash = "compose";
});
document.addEventListener("click", (event) =>
{
    const link = event.target.closest("[data-destination]");
    if (link)
    {
        $("#destination").value = link.dataset.destination;
    }
});
const days =
[
    ["Days 1–2", "Reykjavík", "Arrival and a quiet beginning", "Settle into a small city hotel. A private walk introduces the harbour and the relationship between land, sea and daily life."],
    ["Days 3–4", "South coast", "Follow the long light", "Travel with a private naturalist, pausing at coastal viewpoints when conditions allow. Two nights in a lodge keep packing to a minimum."],
    ["Days 5–6", "Glacial country", "Read the changing landscape", "A guide interprets the glacial terrain from safe viewpoints. A farm kitchen lunch connects the landscape to the people who live here."],
    ["Days 7–8", "Westward return", "Leave room for the unexpected", "Return west with time for a weather-dependent walk or a quiet afternoon. One final night near the departure point keeps the last morning easy."]
];
function locate(index)
{
    $("#map-place").textContent = `0${index + 1} · ${days[index][1]} / ${days[index][2]}`;
    document.querySelectorAll("[data-map]").forEach((button) => button.setAttribute("aria-pressed", String(Number(button.dataset.map) === index)));
}
$("#itinerary").innerHTML = days.map(([date, place, title, copy], index) => `<details data-day="${index}"><summary>${date} / ${place}</summary><h3>${title}</h3><p>${copy}</p></details>`).join("");
$("#map-buttons").innerHTML = days.map((day, index) => `<button data-map="${index}" aria-pressed="${index === 0}" aria-label="Show ${day[1]}">${index + 1}</button>`).join("");
document.querySelectorAll("[data-day]").forEach((detail) => detail.addEventListener("toggle", () =>
{
    if (detail.open)
    {
        locate(Number(detail.dataset.day));
    }
}));
$("#map-buttons").addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-map]");
    if (button)
    {
        const index = Number(button.dataset.map);
        document.querySelectorAll("[data-day]").forEach((detail) => detail.open = Number(detail.dataset.day) === index);
        locate(index);
    }
});
function shortlist()
{
    $("#saved-count").textContent = String(saved.length);
    $("#shortlist-lines").innerHTML = saved.length ? saved.map((id) => `<p>${stays.find((stay) => stay.id === id).name}</p>`).join("") : "<p>No stays saved yet. Explore singular stays to begin.</p>";
    $("#brief-shortlist").textContent = saved.length ? `Your shortlist: ${saved.map((id) => stays.find((stay) => stay.id === id).name).join(", ")}.` : "Your shortlist is empty. You can still compose a journey, or save a stay first.";
    $("#stay-list").innerHTML = stays.map((stay) => `<article class="journey-card"><div class="landscape" data-place="${stay.place}" role="img" aria-label="Original abstract setting illustration"></div><h3>${stay.name}</h3><p>${stay.copy}</p><button class="plain" data-save="${stay.id}" aria-pressed="${saved.includes(stay.id)}">${saved.includes(stay.id) ? "Remove from" : "Save to"} shortlist</button></article>`).join("");
    try
    {
        localStorage.setItem("elsewhere-shortlist", JSON.stringify(saved));
    }
    catch {}
}
$("#stay-list").addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-save]");
    if (button)
    {
        const id = button.dataset.save;
        saved = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
        shortlist();
        $(`[data-save="${id}"]`).focus();
    }
});
["#open-shortlist", "#portal-preview"].forEach((selector) => $(selector).addEventListener("click", () => $("#shortlist").showModal()));
$("#clear-shortlist").addEventListener("click", () =>
{
    saved = [];
    shortlist();
});
$("#shortlist-compose").addEventListener("click", () => $("#shortlist").close());
document.querySelectorAll(".close").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
$("#edit-brief").addEventListener("click", () => $("#confirmation").close());
function budget()
{
    const value = Number($("#budget").value);
    $("#budget-label").textContent = `$${value.toLocaleString("en-US")} · ${value < 10000 ? "focused private circuit" : value < 18000 ? "considered private journey" : "extended bespoke journey"} estimate`;
}
$("#budget").addEventListener("input", budget);
$("#composer").addEventListener("reset", () => setTimeout(budget, 0));
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
$("#departure").min = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;
$("#composer").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!data.getAll("interest").length)
    {
        $("#brief-status").textContent = "Choose at least one interest so the brief has a starting point.";
        return;
    }
    const journey = journeys.find((item) => item.id === data.get("destination"));
    $("#confirmation-copy").textContent = `${data.get("name")}: ${journey.name}, ${data.get("party")} travelers, departing ${data.get("date")}, ${data.get("pace").toLowerCase()} pace. Interests: ${data.getAll("interest").join(", ")}. Budget: $${Number(data.get("budget")).toLocaleString("en-US")}/person. Access preference: ${data.get("access")}. Demo contact: ${data.get("email")}. ${saved.length} shortlisted ideas.`;
    $("#brief-status").textContent = "Local journey review prepared. No request was sent.";
    $("#confirmation").showModal();
});
$("#newsletter").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#newsletter-status").textContent = "You're on the demo list. No email was stored or sent.";
    event.currentTarget.reset();
});
const info =
{
    about: ["The art of going deeper.", "Elsewhere Atelier is a fictional travel-design studio. We imagine private journeys built around time, local knowledge and clear service boundaries rather than a checklist of sights."],
    privacy: ["A private beginning.", "No analytics, trackers, remote assets or permissions. Only stay and experience IDs in your shortlist are saved locally under elsewhere-shortlist. Clear them in the shortlist drawer. Form and access preferences are never stored or transmitted. Do not enter medical, passport or payment details."],
    accessibility: ["A journey should begin with a conversation.", "Keyboard-operable controls, native itinerary disclosure, synchronized map/list labels, focus-visible states and responsive layouts are provided. Physical access varies by destination; the demo offers preference selection without requesting medical information."],
    legal: ["A clear point of departure.", "All itineraries, stays, host stories, prices and policies are fictional examples. No bookings or payments are processed. Landscape imagery is original SVG/CSS illustration, not destination photography. No third-party artwork. Final travel terms would require a real operator, current official advice and written agreement."],
    journal: ["Letters from elsewhere.", "Field note 01: Leave an afternoon without a booking. Field note 02: The best introduction is often a patient local conversation. No operating social accounts exist for this fictional atelier."]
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
    document.title = `Elsewhere Atelier — ${name === "home" ? "Journeys composed, not packaged." : name}`;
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
filter();
shortlist();
budget();
route();
