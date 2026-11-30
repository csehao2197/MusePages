"use strict";
/** @typedef {{id:string,name:string,price:number,standard:string,description:string}} Device */
/** @type {Device[]} */
const devices =
[
    { id: "halo", name: "Halo", price: 89, standard: "Matter · plug-in light", description: "Adaptive warm-to-cool light for morning and evening. Standard outlet; no rewiring." },
    { id: "tempo", name: "Tempo", price: 199, standard: "Matter · 24V thermostat", description: "Local comfort schedules for compatible 24V HVAC with a C-wire. Not for line-voltage systems." },
    { id: "quietkey", name: "QuietKey", price: 159, standard: "Thread · secure entry hub", description: "Local arrival scenes and entry-event history. Requires compatible access hardware; not a deadbolt." },
    { id: "roomtone", name: "Roomtone", price: 249, standard: "Wi-Fi · spatial speaker", description: "Room-filling sound and local scene chimes. Internet required for streamed music." },
    { id: "bridge", name: "Hearthline Bridge", price: 129, standard: "Matter / Thread · Ethernet", description: "Local processing for up to 60 devices. Required once per home. No microphone or camera." }
];
const $ = (selector) => document.querySelector(selector);
const currency = (amount) => `$${amount.toLocaleString("en-US")}`;
let rooms = [];
let setupStep = 0;
const scenes =
[
    ["Late afternoon", "4:00 pm", "Soft daylight · 72°F · shades open · sound off", "1"],
    ["Welcome evening", "7:00 pm", "Warm light · 70°F · shades half-closed · quiet jazz indicator", ".8"],
    ["Time to unwind", "10:00 pm", "Amber light · 67°F · shades closed · sound off", ".58"]
];
function scene()
{
    const [title, time, description, brightness] = scenes[Number($("#time").value)];
    $("#scene-title").textContent = title;
    $("#scene-time").textContent = time;
    $("#ambience").textContent = description;
    $("#room").style.setProperty("--brightness", brightness);
}
function catalog()
{
    const query = $("#search").value.trim().toLowerCase();
    const filtered = devices.filter((device) => `${device.name} ${device.standard} ${device.description}`.toLowerCase().includes(query));
    $("#count").textContent = `${filtered.length} devices${filtered.length ? "" : " · No matches. Try light, Matter or clear the search."}`;
    $("#catalog").innerHTML = filtered.map((device) => `<article class="device"><div class="device-icon" aria-hidden="true">${device.name === "Hearthline Bridge" ? "h" : device.name[0]}</div><h3>${device.name}</h3><p>${device.description}</p><p><strong>${currency(device.price)}</strong> · ${device.standard}</p><a href="${device.id === "bridge" ? "#detail" : "#planner"}">${device.id === "bridge" ? "Meet Bridge" : "Add to a room"} →</a></article>`).join("");
}
function total()
{
    return 129 + rooms.reduce((sum, room) => sum + room.devices.reduce((value, id) => value + devices.find((device) => device.id === id).price, 0), 0);
}
function renderPlan()
{
    $("#plan-lines").innerHTML = `<p>1 × Hearthline Bridge · $129</p>${rooms.map((room, index) => `<div class="plan-line"><strong>${room.name} / ${room.scene}</strong><p>${room.devices.map((id) => devices.find((device) => device.id === id).name).join(" + ")}</p><p>${room.devices.includes("tempo") ? "Check: 24V HVAC and C-wire required." : "Compatible with Bridge. Local scenes supported."}</p><button class="plain" data-remove="${index}" aria-label="Remove room ${index + 1}">Remove room</button></div>`).join("")}`;
    $("#plan-total").textContent = currency(total());
    $("#cart-total").textContent = `${currency(total())} estimated hardware total`;
}
$("#device-options").innerHTML = devices.filter((device) => device.id !== "bridge").map((device) => `<label><input type="checkbox" name="device" value="${device.id}"> ${device.name} · ${currency(device.price)}<br><small>${device.standard}</small></label>`).join("");
$("#plan").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const selected = [...document.querySelectorAll('[name="device"]:checked')].map((input) => input.value);
    if (!selected.length)
    {
        $("#plan-message").textContent = "Choose at least one device for this room.";
        return;
    }
    rooms.push({ name: $("#plan-room").value, scene: $("#plan-scene").value, devices: selected });
    $("#plan-message").textContent = `${$("#plan-room").value} added. You can add another room or review your plan.`;
    renderPlan();
});
$("#plan-lines").addEventListener("click", (event) =>
{
    const remove = event.target.closest("[data-remove]");
    if (remove)
    {
        rooms.splice(Number(remove.dataset.remove), 1);
        renderPlan();
        $("#reset").focus();
    }
});
$("#reset").addEventListener("click", () =>
{
    rooms = [];
    $("#plan").reset();
    $("#plan-message").textContent = "Plan reset. Bridge is included; add your first room.";
    renderPlan();
});
$("#review").addEventListener("click", () =>
{
    if (!rooms.length)
    {
        $("#plan-message").textContent = "Add a room before reviewing your starter plan.";
        $("#plan-room").focus();
        return;
    }
    $("#cart-lines").innerHTML = `<p>1 × Hearthline Bridge</p>${rooms.map((room) => `<p>${room.name} · ${room.scene}<br>${room.devices.map((id) => devices.find((device) => device.id === id).name).join(", ")}</p>`).join("")}`;
    $("#cart").showModal();
});
["#close-cart", "#edit", "#cart-consult"].forEach((selector) => $(selector).addEventListener("click", () => $("#cart").close()));
$("#time").addEventListener("input", scene);
$("#search").addEventListener("input", catalog);
$("#clear").addEventListener("click", () =>
{
    $("#search").value = "";
    catalog();
    $("#search").focus();
});
$("#energy").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#energy-result").textContent = `${currency(Math.round(Number($("#cost").value) * Number($("#months").value) * .08))} illustrative annual reduction`;
});
const data =
{
    routines: ["PROCESSED ON BRIDGE", "Routines stay local.", "Your scene rules and schedules are stored on Bridge. They continue on your home network during an internet outage."],
    entry: ["STORED ON BRIDGE", "Your threshold. Your history.", "Entry-event history stays on Bridge for a proposed 30 days. You can erase it locally. No camera footage or biometric data is collected by QuietKey."],
    remote: ["OPTIONAL ENCRYPTED RELAY", "Away does not mean exposed.", "Remote commands use an encrypted cloud relay only when you enable remote access. Disable the service to keep control on your home network."],
    audio: ["STREAMING PROVIDER", "Music has its own route.", "A streaming provider receives the requests needed to play your selected music. Its own policy applies. Local scene chimes work without internet."]
};
document.querySelectorAll("[data-data]").forEach((button) => button.addEventListener("click", () =>
{
    document.querySelectorAll("[data-data]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    const [location, title, copy] = data[button.dataset.data];
    $("#data-location").textContent = location;
    $("#data-title").textContent = title;
    $("#data-copy").textContent = copy;
}));
function setup()
{
    const states = ["Step 1 of 3 · Bridge is ready to connect.", "Step 2 of 3 · Bridge connected locally. Place Halo nearby.", "Step 3 of 3 · Halo found. Confirm the fictional code 4821.", "Setup complete · Halo is paired in this simulation. No actual device was contacted."];
    $("#setup-status").textContent = states[setupStep];
    $("#setup-next").textContent = ["Simulate connection →", "Find demo Halo →", "Confirm code 4821 →", "Setup complete"][setupStep];
    $("#setup-next").disabled = setupStep === 3;
}
$("#setup-next").addEventListener("click", () =>
{
    setupStep = Math.min(3, setupStep + 1);
    setup();
});
$("#setup-reset").addEventListener("click", () =>
{
    setupStep = 0;
    setup();
});
$("#consultation").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#consult-status").textContent = `Demo request ready for ${new FormData(event.currentTarget).get("type")}. No appointment was sent or contact details saved.`;
});
$("#newsletter").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#newsletter-status").textContent = "Welcome to the demo list. No email was stored or sent.";
    event.currentTarget.reset();
});
const info =
{
    about: ["Made around life.", "Hearthline is a fictional home-technology company built around a practical belief: connected devices should reduce the work of living, not add another layer to manage. These original illustrated products and interiors are concepts, not available goods."],
    accessibility: ["Room for everyone.", "Keyboard controls, labeled inputs, native dialogs, reduced motion and responsive layouts are supported. The setup simulation needs no sight-only indicator or audio. No real device access is attempted."],
    legal: ["A clear foundation.", "All products, prices, energy calculations, compatibility claims and warranties are fictional demonstrations. No orders, installation appointments or subscriptions are created. All room and product illustrations are original SVG/CSS artwork. No third-party imagery. No sensitive data should be entered."],
    journal: ["Small notes on a thoughtful home.", "Field note 01: A familiar switch should still work when the internet does not. Field note 02: Warm light is an invitation to slow down, not a notification to answer. This fictional brand has no operating social accounts."]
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
    document.title = `Hearthline — ${name === "home" ? "A home that understands the rhythm." : name}`;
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
catalog();
renderPlan();
scene();
setup();
route();
