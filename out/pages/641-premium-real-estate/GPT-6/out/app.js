/** @typedef {{id:string,name:string,location:string,type:string,beds:number,area:number,price:number,architecture:string,amenity:string,image:string,architect:string}} Property */
/** @type {Property[]} */
const properties =
[
    { id: "cliff", name: "Cliff House", location: "Seacliff", type: "Coastal", beds: 4, area: 3240, price: 4850000, architecture: "Contemporary", amenity: "Step-free entry", image: "coast.svg", architect: "Atelier Vale, 2019" },
    { id: "courtyard", name: "Courtyard Loft", location: "North Quarter", type: "City", beds: 3, area: 2150, price: 2250000, architecture: "Restored", amenity: "Lift", image: "city.svg", architect: "Form & Field, 2022 restoration" },
    { id: "orchard", name: "Orchard Estate", location: "Oak Valley", type: "Estate", beds: 5, area: 5100, price: 6300000, architecture: "Restored", amenity: "Garden", image: "country.svg", architect: "Common Workshop, 2020 restoration" },
    { id: "dune", name: "Dune Pavilion", location: "Seacliff", type: "Coastal", beds: 3, area: 2400, price: 3150000, architecture: "Contemporary", amenity: "Garden", image: "dune.svg", architect: "Shore Practice, 2021" }
];
const $ = (selector) => document.querySelector(selector);
const money = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
let saved = [];
let savedSearch = null;
try
{
    const stored = JSON.parse(localStorage.getItem("vela-preferences") || "{}");
    saved = Array.isArray(stored.homes) ? stored.homes.filter((id) => properties.some((p) => p.id === id)) : [];
    savedSearch = stored.search && typeof stored.search === "object" ? stored.search : null;
}
catch {}
function persist()
{
    try
    {
        localStorage.setItem("vela-preferences", JSON.stringify({ homes: saved, search: savedSearch }));
    }
    catch
    {
        $("#storage-status").textContent = "Browser storage is unavailable. Your choices remain available for this visit.";
    }
}
function card(home, mapButton = false)
{
    return `<article class="property-card" id="card-${mapButton ? "search-" : ""}${home.id}"><a href="#${home.id === "cliff" ? "property" : "search"}"><img src="${home.image}" width="900" height="650" alt="Original architectural illustration of ${home.name}" loading="lazy"></a><p class="eyebrow">${home.location.toUpperCase()} / ${home.type.toUpperCase()}</p><h3>${home.name}</h3><p><strong>${money(home.price)}</strong> · ${home.beds} beds · ${home.area.toLocaleString()} sq ft</p><p>${home.architect}</p><p>Available · Updated 17 Nov 2026</p>${home.id === "cliff" ? '<a href="#property">Explore this residence →</a>' : "<p>Illustrated listing summary · Detailed due diligence by request</p>"}<button class="save" data-id="${home.id}">${saved.includes(home.id) ? "Saved ✓ · Remove" : "Save " + home.name}</button>${mapButton ? `<button class="select-home" data-select="${home.id}">Locate on schematic map ↗</button>` : ""}</article>`;
}
function renderSaved()
{
    $("#saved-count").textContent = String(saved.length);
    $("#saved-homes").innerHTML = saved.length ? properties.filter((p) => saved.includes(p.id)).map((p) => card(p)).join("") : "<p>No saved homes yet. Explore the collection and choose Save on a residence.</p>";
    document.querySelectorAll(".save").forEach((button) =>
    {
        const home = properties.find((p) => p.id === button.dataset.id);
        button.textContent = saved.includes(home.id) ? "Saved ✓ · Remove" : `Save ${home.name}`;
        button.setAttribute("aria-pressed", String(saved.includes(home.id)));
    });
    $("#saved-search-description").textContent = savedSearch ? `Saved criteria: ${Object.entries(savedSearch).filter(([key, value]) => value && !["price", "beds", "sort"].includes(key)).map(([key, value]) => `${key}: ${value}`).join("; ") || "All locations and types"}. Maximum price ${savedSearch.price === "99999999" ? "any" : money(+savedSearch.price)}. Minimum bedrooms ${savedSearch.beds}.` : "No search saved. Save your criteria from the collection.";
    $("#restore-search").disabled = !savedSearch;
}
function renderSearch()
{
    const values = Object.fromEntries(new FormData($("#filters")));
    let matches = properties.filter((p) => (!values.location || p.location === values.location) && p.price <= +values.price && (!values.type || p.type === values.type) && p.beds >= +values.beds && (!values.architecture || p.architecture === values.architecture) && (!values.amenity || p.amenity === values.amenity));
    if (values.sort !== "featured")
    {
        matches.sort((a, b) => values.sort === "low" ? a.price - b.price : b.price - a.price);
    }
    $("#result-count").textContent = `${matches.length} ${matches.length === 1 ? "residence" : "residences"} found.`;
    $("#results").innerHTML = matches.length ? matches.map((p) => card(p, true)).join("") : "<p>No homes match all of these criteria. Try a higher maximum price or choose Clear all.</p>";
    $("#map-pins").innerHTML = matches.map((p, index) => `<button data-pin="${p.id}" aria-pressed="false">${index + 1}. ${p.name} · ${p.location}</button>`).join("");
    $("#map-selection").textContent = "No home selected.";
    $("#comparison").innerHTML = matches.map((p) => `<tr><th scope="row">${p.name}</th><td>${money(p.price)}</td><td>${p.beds}</td><td>${p.area.toLocaleString()} sq ft</td><td>${p.architecture}</td><td>${p.amenity}</td></tr>`).join("");
    renderSaved();
}
function selectMap(id, focusCard)
{
    const home = properties.find((p) => p.id === id);
    document.querySelectorAll("[data-pin]").forEach((pin) => pin.setAttribute("aria-pressed", String(pin.dataset.pin === id)));
    document.querySelectorAll("#results .property-card").forEach((element) => element.classList.toggle("selected", element.id === `card-search-${id}`));
    $("#map-selection").textContent = `Selected: ${home.name}, ${home.location}, ${money(home.price)}.`;
    const target = focusCard ? $(`#card-search-${id} .save`) : $(`[data-pin="${id}"]`);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "nearest", behavior: "instant" });
}
$("#home-cards").innerHTML = properties.slice(0, 3).map((p) => card(p)).join("");
$("#view-home").innerHTML = properties.map((p) => `<option value="${p.id}">${p.name} · ${money(p.price)}</option>`).join("");
document.addEventListener("click", (event) =>
{
    const save = event.target.closest(".save");
    if (save)
    {
        const id = save.dataset.id;
        saved = saved.includes(id) ? saved.filter((value) => value !== id) : [...saved, id];
        persist();
        renderSaved();
    }
    const pin = event.target.closest("[data-pin]");
    const select = event.target.closest("[data-select]");
    if (pin || select)
    {
        selectMap(pin ? pin.dataset.pin : select.dataset.select, Boolean(pin));
    }
    if (event.target.closest(".dialog-close"))
    {
        event.target.closest("dialog").close();
    }
});
$("#filters").addEventListener("change", renderSearch);
$("#filters").addEventListener("submit", (event) => event.preventDefault());
$("#filters").addEventListener("reset", () => setTimeout(renderSearch));
$("#save-search").addEventListener("click", () =>
{
    savedSearch = Object.fromEntries(new FormData($("#filters")));
    persist();
    renderSaved();
    $("#result-count").textContent += " Search saved on this device.";
});
$("#restore-search").addEventListener("click", () =>
{
    for (const [key, value] of Object.entries(savedSearch || {}))
    {
        if ($("#filters").elements.namedItem(key))
        {
            $("#filters").elements.namedItem(key).value = value;
        }
    }
    renderSearch();
    location.hash = "search";
});
$("#reset-storage").addEventListener("click", () =>
{
    saved = [];
    savedSearch = null;
    persist();
    renderSaved();
    $("#storage-status").textContent = "All Vela saved preferences cleared.";
});
const gallery =
[
    { image: "coast.svg", caption: "Exterior / sheltered limestone wings above the Pacific. Original concept illustration." },
    { image: "living.svg", caption: "Living room / a low roof, deep window and sea-facing terrace. Original concept illustration." },
    { image: "plan.svg", caption: "Conceptual floor plan / not to scale, not a survey or construction document." }
];
let galleryIndex = 0;
function showGallery(index)
{
    galleryIndex = (index + gallery.length) % gallery.length;
    const item = gallery[galleryIndex];
    $("#gallery-image").src = item.image;
    $("#gallery-image").alt = item.caption;
    $("#gallery-caption").textContent = item.caption;
    $("#large-image").src = item.image;
    $("#large-image").alt = item.caption;
    $("#large-caption").textContent = item.caption;
    document.querySelectorAll("[data-gallery]").forEach((button) => button.setAttribute("aria-pressed", String(+button.dataset.gallery === galleryIndex)));
}
document.querySelectorAll("[data-gallery]").forEach((button) => button.addEventListener("click", () => showGallery(+button.dataset.gallery)));
$("#fullscreen").addEventListener("click", () =>
{
    showGallery(galleryIndex);
    $("#gallery-dialog").showModal();
});
$("#previous-image").addEventListener("click", () => showGallery(galleryIndex - 1));
$("#next-image").addEventListener("click", () => showGallery(galleryIndex + 1));
let touchStart = 0;
$("#gallery-frame").addEventListener("touchstart", (event) => touchStart = event.changedTouches[0].clientX, { passive: true });
$("#gallery-frame").addEventListener("touchend", (event) =>
{
    const difference = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(difference) > 40)
    {
        showGallery(galleryIndex + (difference < 0 ? 1 : -1));
    }
}, { passive: true });
$("#mortgage").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    const principal = 4850000 * (1 - +data.deposit / 100);
    const rate = +data.rate / 1200;
    const months = +data.term * 12;
    const payment = rate === 0 ? principal / months : principal * rate / (1 - (1 + rate) ** -months);
    $("#payment").textContent = `${money(payment)}/month estimated principal & interest. Loan ${money(principal)}. Excludes all other ownership costs.`;
});
let viewingRequest;
$("#viewing-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    if (data.name !== "Alex Example" || !/^[a-z0-9._%+-]+@example\.com$/i.test(data.email))
    {
        $("#viewing-error").textContent = "Use Alex Example and an @example.com address. Real contact details are not accepted.";
        return;
    }
    $("#viewing-error").textContent = "";
    viewingRequest = data;
    $("#review-copy").replaceChildren();
    const summary = document.createElement("p");
    summary.textContent = `${properties.find((p) => p.id === data.home).name}. ${data.slot}. ${data.format}. Contact: ${data.name}, ${data.email}. No cost, no booking, no transmission.`;
    $("#review-copy").append(summary);
    $("#review-dialog").showModal();
});
$("#confirm-viewing").addEventListener("click", () =>
{
    $("#review-dialog").close();
    $("#viewing-success").hidden = false;
    $("#viewing-success").innerHTML = `<h2>Consider it a first look.</h2><p>Local reference VELA-DEMO-026. Your ${properties.find((p) => p.id === viewingRequest.home).name} preview is complete. Nothing was sent or booked. In a real service, an adviser would confirm the appointment and access arrangements before your visit.</p><a href="#saved">Return to saved homes →</a>`;
    $("#viewing-success").scrollIntoView({ block: "center" });
});
$("#seller-open").addEventListener("click", () => $("#seller-dialog").showModal());
$("#seller-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    $("#seller-result").textContent = `${data.type}: ${data.intent}. Sample next steps: confirm representation, agree a scope and fee, then commission independent market evidence. No valuation, instruction or inquiry has been made.`;
});
const faqs =
[
    ["Who does Vela represent?", "For collection listings, the seller. A buyer should obtain independent representation and legal advice. Any separate buyer engagement requires a conflict check."],
    ["Are the asking prices total purchase costs?", "No. Taxes, legal fees, finance, inspections and ongoing costs are excluded. Prices are invented USD asking prices, not valuations."],
    ["Are viewing slots guaranteed?", "No. These are sample scheduling preferences only. No appointment is reserved or sent."],
    ["What does step-free entry mean?", "Only that the fictional arrival route has no steps. It is not a whole-home accessibility certification; request measurements and discuss your needs."],
    ["Can I see off-market homes?", "This prototype has no hidden inventory. Real advisory would start with a brief, representation terms and an explicit consent process."],
    ["How is listing information checked?", "All figures are fictional examples updated 17 Nov 2026. A real purchase requires independent survey, legal review and verification of measurements and planning."],
    ["What is saved on my device?", "Property IDs and filter choices only. No contact details are persisted. Clear them from Saved homes."]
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
    $("#nav").classList.remove("open");
    $("#menu").setAttribute("aria-expanded", "false");
    document.title = `Vela Residences — ${{ home: "Live somewhere considered", search: "The collection", property: "Cliff House", places: "Places & perspectives", advisory: "Our approach", saved: "Saved homes", viewing: "Private viewing", policies: "Policies" }[name] || "Page not found"}`;
    if (name === "saved")
    {
        renderSaved();
    }
    window.scrollTo(0, 0);
    $(`[data-route="${name}"] h1`)?.focus({ preventScroll: true });
}
window.addEventListener("hashchange", route);
renderSearch();
showGallery(0);
route();
