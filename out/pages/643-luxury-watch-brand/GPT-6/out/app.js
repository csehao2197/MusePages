/** @typedef {{id:string,name:string,size:number,thickness:number,lugs:number,complication:string,winding:string,caliber:string,reserve:number,water:string,price:number,description:string}} Watch */
/** @type {Watch[]} */
const watches =
[
    { id: "equilibre", name: "Équilibre 38", size: 38, thickness: 8.6, lugs: 44, complication: "Time only", winding: "Automatic", caliber: "A7", reserve: 60, water: "30 m / 3 bar", price: 6800, description: "An ivory dial, open minute track and measured proportions for daily considered wear." },
    { id: "meridian", name: "Meridian GMT", size: 40, thickness: 11.2, lugs: 47, complication: "GMT", winding: "Automatic", caliber: "A9", reserve: 55, water: "100 m / 10 bar", price: 8900, description: "A separate 24-hour hand for a second time zone, with a navy dial and steel case." },
    { id: "nocturne", name: "Nocturne", size: 39, thickness: 10.1, lugs: 45, complication: "Moonphase", winding: "Hand-wound", caliber: "H3", reserve: 72, water: "30 m / 3 bar", price: 12400, description: "A hand-wound moonphase concept, inviting a daily winding ritual rather than automatic wear." }
];
const $ = (selector) => document.querySelector(selector);
const usd = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
let reference = { material: "steel", strap: "ox" };
function renderWatch(model = "equilibre", material = "steel", strap = "ox")
{
    const dial = model === "meridian" ? "#243b52" : model === "nocturne" ? "#272635" : "#e6dec9";
    const indices = model === "equilibre" ? "#9a7953" : "#cdbb91";
    const metal = material === "rose" ? "#bf9174" : "#adb4bb";
    const band = strap === "ox" ? "#4d242b" : "#27364a";
    const marks = Array.from({ length: 60 }, (_, index) => `<path transform="rotate(${index * 6} 325 450)" d="M325 292v${index % 5 === 0 ? 20 : 6}" stroke="${indices}" stroke-width="${index % 5 === 0 ? 4 : 1}"/>`).join("");
    const complication = model === "meridian" ? '<path d="m325 450-90 65" stroke="#d08a73" stroke-width="4"/><text x="325" y="350" fill="#ede5d4" font-size="12" text-anchor="middle">24 · 06 · 12 · 18</text>' : model === "nocturne" ? '<path d="M275 490a50 50 0 0 1 100 0z" fill="#111b31"/><circle cx="337" cy="472" r="13" fill="#decb8e"/>' : "";
    return `<svg role="img" aria-label="Original ${model} watch rendering, ${material} case and ${strap === "ox" ? "oxblood leather" : "navy textile"} strap" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 650 900"><defs><linearGradient id="metal-${model}" x2="1" y2=".5"><stop stop-color="#555c64"/><stop offset=".25" stop-color="${metal}"/><stop offset=".48" stop-color="#f0e9db"/><stop offset=".7" stop-color="${metal}"/><stop offset="1" stop-color="#535760"/></linearGradient></defs><path d="M244 20h162l25 300H220zM220 580h211l-25 300H244z" fill="${band}" stroke="#755359" stroke-width="3"/><g stroke="#b09b8b" stroke-width="1" opacity=".55"><path d="m253 20-20 290m161-290 22 290M233 590l20 290m163-290-22 290"/></g><path d="m220 260 30-42h150l30 42v380l-30 42H250l-30-42z" fill="url(#metal-${model})"/><rect x="510" y="427" width="34" height="46" rx="8" fill="${metal}"/><circle cx="325" cy="450" r="200" fill="url(#metal-${model})"/><circle cx="325" cy="450" r="183" fill="#5a5b5b"/><circle cx="325" cy="450" r="178" fill="${dial}"/><circle cx="325" cy="450" r="158" fill="none" stroke="${indices}" stroke-width="1"/>${marks}<g fill="${indices}" font-family="Georgia" text-anchor="middle"><text x="325" y="390" font-size="16" letter-spacing="3">ARDENT</text><text x="325" y="535" font-size="9" letter-spacing="2">${model === "equilibre" ? "ÉQUILIBRE / A7" : model === "meridian" ? "MERIDIAN / A9" : "NOCTURNE / H3"}</text></g>${complication}<path d="m325 457-89-84 6-7 89 79z" fill="#31556c"/><path d="m320 452 108-111 5 5-104 111z" fill="#31556c"/><path d="m325 450 18 115" stroke="${indices}" stroke-width="2"/><circle cx="325" cy="450" r="8" fill="${metal}"/><path d="M170 385q80-170 280-80" stroke="#fff" stroke-width="7" fill="none" opacity=".16"/></svg>`;
}
function card(watch)
{
    return `<article class="watch-card"><div class="mini-watch">${renderWatch(watch.id, "steel", watch.id === "meridian" ? "navy" : "ox")}</div><p class="eyebrow">${watch.complication} / ${watch.size} MM</p><h3>${watch.name}</h3><p>${watch.description}</p><p>${watch.caliber} · ${watch.reserve} hours · ${usd(watch.price)} indicative</p><p>Concept inquiry only · No live inventory</p><a href="#${watch.id === "equilibre" ? "watch" : "appointment"}">${watch.id === "equilibre" ? "Explore the reference" : "Discuss this timepiece"} →</a></article>`;
}
$("#home-collection").innerHTML = watches.map(card).join("");
function filterCollection()
{
    const data = Object.fromEntries(new FormData($("#filters")));
    const matches = watches.filter((watch) => (!data.complication || watch.complication === data.complication) && watch.size <= +data.size && (!data.winding || watch.winding === data.winding));
    $("#filter-status").textContent = `${matches.length} ${matches.length === 1 ? "timepiece" : "timepieces"} match.`;
    $("#collection-grid").innerHTML = matches.length ? matches.map(card).join("") : "<p>No timepieces match these requirements. Reset the collection or choose a larger diameter.</p>";
    $("#comparison").innerHTML = matches.map((watch) => `<tr><th scope="row">${watch.name}</th><td>${watch.size} / ${watch.thickness} mm</td><td>${watch.caliber} · ${watch.winding}</td><td>${watch.reserve} hours</td><td>${watch.water}</td><td>${usd(watch.price)}</td></tr>`).join("");
}
$("#filters").addEventListener("change", filterCollection);
$("#filters").addEventListener("reset", () => setTimeout(filterCollection));
$("#filters").addEventListener("submit", (event) => event.preventDefault());
function referenceText()
{
    return `E38-${reference.material === "steel" ? "S" : "RG"}-${reference.strap.toUpperCase()} · ${reference.material === "steel" ? "316L steel" : "18k rose gold"} · ${reference.strap === "ox" ? "Oxblood leather" : "Navy woven textile"} · ${usd((reference.material === "steel" ? 6800 : 13900) + (reference.strap === "navy" ? -150 : 0))} indicative, excluding taxes.`;
}
function updateReference()
{
    reference = Object.fromEntries(new FormData($("#config")));
    $("#configured-watch").innerHTML = renderWatch("equilibre", reference.material, reference.strap);
    $("#reference-summary").textContent = referenceText();
    $("#appointment-reference").textContent = `Selected reference: ${referenceText()}`;
}
$("#config").addEventListener("change", updateReference);
$("#config").addEventListener("reset", () => setTimeout(updateReference));
$("#config").addEventListener("submit", (event) => event.preventDefault());
$("#choose-reference").addEventListener("click", () => location.hash = "appointment");
const layers =
[
    { name: "Rotor", title: "01 / Capture the movement.", copy: "The schematic automatic rotor turns with wrist motion. A winding train would transfer that motion to the barrel. No actual winding system is manufactured or simulated mechanically.", transform: "translateY(-20px) rotate(-8deg)" },
    { name: "Barrel", title: "02 / Store the energy.", copy: "A coiled mainspring in the barrel stores energy. The 60-hour reserve is a fictional target, not a measured runtime. A slipping bridle would protect an automatic barrel from overwinding.", transform: "translateY(-10px) scale(.96)" },
    { name: "Gear train", title: "03 / Carry it forward.", copy: "The train reduces barrel rotation into useful timekeeping intervals. Jewels support pivots to reduce friction; jewel count alone does not establish movement quality.", transform: "scale(1.05)" },
    { name: "Escapement & balance", title: "04 / Meter the release.", copy: "The escapement impulses an oscillating balance. A7 targets 28,800 vibrations per hour (4 Hz). Temperature, position and regulation affect accuracy; no chronometer certificate is claimed.", transform: "translateY(12px) rotate(7deg)" }
];
let selectedLayer = 0;
function showLayer(index, focus = false)
{
    selectedLayer = (index + layers.length) % layers.length;
    const layer = layers[selectedLayer];
    $("#layer-copy").innerHTML = `<h2>${layer.title}</h2><p>${layer.copy}</p>`;
    $("#layer-indicator").textContent = `0${selectedLayer + 1} / ${layer.name}`;
    document.querySelectorAll("[data-part]").forEach((part) =>
    {
        const selected = +part.dataset.part === selectedLayer;
        part.style.opacity = selected ? "1" : ".3";
        part.style.filter = selected ? "drop-shadow(0 0 7px #cba78a55)" : "none";
    });
    document.querySelectorAll("[data-layer]").forEach((button) => button.setAttribute("aria-pressed", String(+button.dataset.layer === selectedLayer)));
    if (focus)
    {
        $(`[data-layer="${selectedLayer}"]`).focus();
    }
}
$("#layers").innerHTML = layers.map((layer, index) => `<button data-layer="${index}" aria-pressed="${index === 0}">0${index + 1} / ${layer.name}</button>`).join("");
$("#layers").addEventListener("click", (event) =>
{
    if (event.target.closest("[data-layer]"))
    {
        showLayer(+event.target.closest("[data-layer]").dataset.layer);
    }
});
$("#layers").addEventListener("keydown", (event) =>
{
    if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key))
    {
        event.preventDefault();
        showLayer(selectedLayer + (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1), true);
    }
});
$("#layer-reset").addEventListener("click", () => showLayer(0, true));
$("#size-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const wrist = +event.target.elements.wrist.value;
    $("#size-result").textContent = wrist < 150 ? "Sample short strap guidance: 105/65 mm. Try the 44 mm lug-to-lug case in person; overhang and comfort depend on wrist shape." : wrist > 190 ? "Sample long strap guidance: 125/85 mm. Ask about tail length and adjustment range before an appointment." : "Sample regular strap guidance: 115/75 mm. Circumference alone does not establish case fit; an in-person trial is recommended.";
});
$("#service-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    $("#service-result").textContent = data.condition === "water" ? "Stop wearing the watch and seek prompt professional assessment. Do not wind, heat or attempt to dry it yourself. This demo cannot diagnose damage." : data.condition === "change" ? "Arrange a watchmaker assessment now rather than waiting for the nominal interval. A change in behavior warrants inspection." : +data.years >= 5 ? "A full-service assessment is due under the fictional five-year guide. Condition, use and inspection determine the actual scope." : `About ${5 - +data.years} years until the nominal five-year full-service review. Arrange yearly water-resistance and condition inspections; do not wait if behavior changes.`;
});
$("#appointment-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    $("#review-summary").textContent = `${data.city}. Purpose: ${data.purpose}. Preferred window: ${data.date}. Access preference: ${data.access}. ${referenceText()}`;
    $("#review-dialog").showModal();
});
$("#close-review").addEventListener("click", () => $("#review-dialog").close());
$("#confirm-appointment").addEventListener("click", () =>
{
    $("#review-dialog").close();
    $("#appointment-success").hidden = false;
    $("#appointment-success").scrollIntoView({ block: "center" });
});
$("#edit-appointment").addEventListener("click", () =>
{
    $("#appointment-success").hidden = true;
    $("#appointment-form select").focus();
});
const faqs =
[
    ["Is this a real Swiss manufacturer?", "No. It is an original Geneva-inspired fictional concept. No Swiss Made claim, protected hallmark, historical provenance or real atelier is asserted."],
    ["What does in-house mean here?", "A7 is an invented in-house design intent. There are no manufactured parts or working movement; it does not mean all components would be made internally."],
    ["Can I swim with Équilibre 38?", "No swimming is recommended. Its fictional 30 m / 3 bar target is a laboratory pressure description, not a usable underwater depth. Keep the leather strap dry."],
    ["How long is the warranty?", "The fictional offer is two years against manufacturing defects, excluding normal wear, accidents and misuse. No real warranty contract is created."],
    ["How often is service needed?", "Yearly inspection and about five years between full-service assessments are illustrative guides. Changes in timekeeping, reserve or moisture require earlier professional assessment."],
    ["Will restoration remove scratches?", "Only after a documented discussion and approval. Polishing removes material and can affect originality; it is not an automatic part of restoration."],
    ["Does an appointment reserve a watch?", "No. All prices and dates are examples. No stock, allocation, deposit, booking or order exists in this demonstration."]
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
    document.title = `Maison Ardent — ${{ home: "Time, held in balance", collection: "The collection", watch: "Équilibre 38", caliber: "Calibre A7", size: "Wrist-size guidance", maison: "Maison & provenance", service: "Service & restoration", appointment: "Atelier appointment preview", policies: "Policies" }[name] || "Page not found"}`;
    window.scrollTo(0, 0);
    $(`[data-route="${name}"] h1`)?.focus({ preventScroll: true });
}
window.addEventListener("hashchange", route);
filterCollection();
updateReference();
showLayer(0);
route();
