"use strict";

/** @typedef {{id:string,name:string,price:number,range:number,power:number,character:string,description:string}} Model */
/** @type {Model[]} */
const models =
[
    { id: "gt", name: "Serein Grand Touring", price: 78000, range: 410, power: 430, character: "touring", description: "For the unhurried long way home. Our longest illustrative range, 19-inch Aero wheels and a quietly resolved cabin." },
    { id: "r", name: "Serein R", price: 92000, range: 365, power: 540, character: "performance", description: "A more immediate connection. Adaptive damping and 540 kW of dual-motor response, with the same considered interior." }
];
const paints = { pearl: { name: "Pearl", price: 0 }, slate: { name: "Atlantic Slate", price: 1800 }, bronze: { name: "Dune Bronze", price: 2200 } };
const $ = (selector) => document.querySelector(selector);
const money = (amount) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
const config = { model: "gt", paint: "pearl", wheels: "19", charger: false };
const information =
{
    about: ["Our story.", "Aurel is a fictional design-led mobility company founded on a quieter idea of progress. Serein considers long journeys as human experiences, not just engineering targets. This independently authored concept does not represent an operating manufacturer."],
    accessibility: ["Considered for everyone.", "This concept supports keyboard navigation, visible focus, native form controls, reduced motion and responsive layouts. The private-drive concept offers accessible arrangements; no real appointments are available. Essential information remains readable without transparency effects."],
    privacy: ["Your attention is yours.", "No analytics, trackers, remote assets or permissions are used. Form entries stay in this browser session and are never transmitted or persisted. Configuration is temporary and resets when the page reloads. Use fictional contact details only."],
    legal: ["A clear boundary.", "Aurel Motion, Serein, Arc and Passage are fictional offers. Prices in USD exclude tax, delivery and installation. All performance, range and charging figures are illustrative, not certified. Original SVG and CSS artwork depicts a prototype, not available equipment. No orders, payments, reservations or appointments are actually made. Original implementation and artwork created for MusePages; no third-party imagery."],
    journal: ["Notes from the journey.", "Field note 01: A tactile temperature dial means one less reason to look away. Field note 02: Quiet is not an absence of character; it is the space to notice a conversation. Social channels are not operated for this fictional brand. The newsletter below produces a local demonstration confirmation only."]
};
function route()
{
    const name = location.hash.slice(1) || "home";
    const isInfo = Object.hasOwn(information, name);
    const target = isInfo ? "information" : document.querySelector(`[data-view="${CSS.escape(name)}"]`) ? name : "not-found";
    document.querySelectorAll("[data-view]").forEach((view) => view.hidden = view.dataset.view !== target);
    if (isInfo)
    {
        $("#info-title").textContent = information[name][0];
        $("#info-content").textContent = information[name][1];
    }
    $("#navigation").classList.remove("open");
    $("#menu").setAttribute("aria-expanded", "false");
    document.title = `Aurel Motion — ${name === "home" ? "Silence, with intent." : name.charAt(0).toUpperCase() + name.slice(1)}`;
    $("#drive-summary").textContent = `${models.find((m) => m.id === config.model).name} · ${paints[config.paint].name} · ${$("#total").textContent} configured estimate`;
    const heading = document.querySelector(`[data-view="${target}"] h1`);
    heading?.setAttribute("tabindex", "-1");
    if (location.hash)
    {
        heading?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
    }
}
function renderModels()
{
    const filtered = models.filter((model) => $("#model-filter").value === "all" || model.character === $("#model-filter").value);
    $("#model-count").textContent = `${filtered.length} expression${filtered.length === 1 ? "" : "s"}`;
    $("#model-cards").innerHTML = filtered.map((model) => `<article class="model-card"><p class="eyebrow">${model.character} / DUAL-MOTOR AWD</p><img src="serein.svg" width="1000" height="340" alt="Original Serein prototype illustration"><h2>${model.name}</h2><p>${model.description}</p><p>From ${money(model.price)} · ${model.range} mi illustrative range</p><a class="button dark" href="#configure" data-select-model="${model.id}">Configure ${model.id.toUpperCase()} ↗</a></article>`).join("");
}
function updateConfig()
{
    config.model = $("#expression").value;
    config.paint = document.querySelector('[name="paint"]:checked').value;
    config.wheels = $("#wheels").value;
    config.charger = $("#charger").checked;
    const model = models.find((item) => item.id === config.model);
    const price = model.price + paints[config.paint].price + (config.wheels === "21" ? 2400 : 0) + (config.charger ? 850 : 0);
    $("#total").textContent = money(price);
    $("#config-range").textContent = `${Math.round(model.range * (config.wheels === "21" ? .93 : 1))} mi illustrative range`;
    $("#config-description").textContent = `${model.name} · ${paints[config.paint].name} · ${config.wheels}-inch ${config.wheels === "19" ? "Aero" : "Sculpted"}${config.charger ? " · Arc included" : ""}`;
    $("#config-car").dataset.paint = config.paint;
    $("#config-car").dataset.wheels = config.wheels;
    $("#config-car").alt = `${model.name} prototype in ${paints[config.paint].name} with ${config.wheels}-inch wheels`;
    $('[name="model"]').value = model.name;
}
function range()
{
    const distance = Number($("#distance").value);
    $("#distance-label").textContent = `${distance} miles`;
    $("#weather-results").innerHTML = [["Mild · 68°F", 410], ["Rain · 45°F", 340], ["Cold · 20°F", 285]].map(([label, total]) =>
    {
        const charge = Math.round(90 - distance / total * 100);
        return `<div><span>${label}</span><b>${Math.max(0, charge)}%</b><span>${charge < 10 ? "Charging stop needed" : "Estimated arrival"}</span></div>`;
    }).join("");
}
$("#menu").addEventListener("click", () =>
{
    const open = $("#navigation").classList.toggle("open");
    $("#menu").setAttribute("aria-expanded", String(open));
});
document.addEventListener("keydown", (event) =>
{
    if (event.key === "Escape" && $("#navigation").classList.contains("open"))
    {
        $("#navigation").classList.remove("open");
        $("#menu").setAttribute("aria-expanded", "false");
        $("#menu").focus();
    }
});
$("#model-filter").addEventListener("change", renderModels);
$("#clear-filter").addEventListener("click", () =>
{
    $("#model-filter").value = "all";
    renderModels();
});
$("#model-cards").addEventListener("click", (event) =>
{
    const link = event.target.closest("[data-select-model]");
    if (link)
    {
        $("#expression").value = link.dataset.selectModel;
        updateConfig();
    }
});
$("#config-form").addEventListener("change", updateConfig);
$("#config-form").addEventListener("reset", () => setTimeout(updateConfig, 0));
$("#distance").addEventListener("input", range);
$("#reset-range").addEventListener("click", () =>
{
    $("#distance").value = "180";
    range();
});
const materialDetails =
{
    ash: "Responsibly sourced ash veneer uses a water-based finish. The grain remains visible and pleasantly tactile.",
    wool: "A wool-rich upholstery blend is breathable and soft to the touch. Material sourcing and durability claims remain prototype targets.",
    controls: "A physical temperature dial and raised steering controls stay locatable by feel, reducing the need to search a screen."
};
document.querySelectorAll("[data-material]").forEach((button) => button.addEventListener("click", () =>
{
    document.querySelectorAll("[data-material]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    $("#material-detail").textContent = materialDetails[button.dataset.material];
}));
$("#charge-region").addEventListener("change", () =>
{
    const counts = { "Pacific Coast": 4, "Northeast": 6, "Mountain West": 3 };
    $("#stations").textContent = `${$("#charge-region").value} · ${counts[$("#charge-region").value]} illustrative compatible stops · 150–250 kW`;
});
const dateInput = $('[name="date"]');
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
dateInput.min = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;
dateInput.addEventListener("input", () => dateInput.setCustomValidity(""));
$("#drive-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    if (dateInput.value < dateInput.min)
    {
        dateInput.setCustomValidity("Choose tomorrow or a later date.");
        dateInput.reportValidity();
        return;
    }
    const data = new FormData(event.currentTarget);
    $("#confirmed-detail").textContent = `${data.get("name")}, your demonstration review is for ${data.get("model")} at ${data.get("studio")} on ${data.get("date")}. Demo contact: ${data.get("email")}.`;
    $("#booking-feedback").textContent = "Local review prepared. No real appointment was booked.";
    $("#confirmation").showModal();
});
$(".close").addEventListener("click", () => $("#confirmation").close());
$("#edit-drive").addEventListener("click", () => $("#confirmation").close());
$("#newsletter").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#news-status").textContent = "You are on the demo list. No email was stored or sent.";
    event.currentTarget.reset();
});
window.addEventListener("hashchange", route);
renderModels();
updateConfig();
range();
route();
