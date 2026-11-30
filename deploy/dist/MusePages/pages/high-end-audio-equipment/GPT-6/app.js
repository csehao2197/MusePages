"use strict";
const $ = (selector) => document.querySelector(selector);
/** @type {{id:string,name:string,price:number,role:string,connection:string,description:string}[]} */
const products =
[
    { id: "m1", name: "M1", price: 1290, role: "listening", connection: "32 Ω · headphone-level output", description: "Open-back planar magnetic headphones. A quiet room, not isolation. Includes standard cable." },
    { id: "column", name: "Column 7", price: 3800, role: "listening", connection: "Active pair · balanced line input", description: "Active two-way loudspeakers for 12–40 m² rooms. Built-in amplification; no power amplifier needed." },
    { id: "source", name: "Source One", price: 890, role: "source", connection: "Ethernet / Wi-Fi · analog line output", description: "Lossless network player, PCM up to 24-bit/192 kHz. Streaming subscriptions are separate." },
    { id: "amp", name: "Quiet Current", price: 690, role: "source", connection: "Line input · 16–300 Ω headphones", description: "Balanced headphone amplifier. Not a speaker power amplifier. Start with low gain and volume." }
];
let cart = [];
const money = (value) => `$${value.toLocaleString("en-US")}`;
function catalog()
{
    const filtered = products.filter((product) => $("#product-filter").value === "all" || product.role === $("#product-filter").value);
    $("#product-count").textContent = `${filtered.length} components`;
    $("#products").innerHTML = filtered.map((product) => `<article class="product"><div class="product-art" data-id="${product.id}" role="img" aria-label="Original ${product.name} product illustration"></div><h2>${product.name}</h2><p>${product.description}</p><p><b>${money(product.price)}</b> · ${product.connection}</p><a href="${product.id === "m1" ? "#m1" : "#builder"}">${product.id === "m1" ? "Explore M1" : "Build a system"} →</a></article>`).join("");
}
$("#comparison").innerHTML = products.map((product) => `<tr><th>${product.name}</th><td>${product.role === "listening" ? "Listening" : "Source / amplification"}</td><td>${product.connection}</td><td>${money(product.price)}</td></tr>`).join("");
$("#product-filter").addEventListener("change", catalog);
$("#profile").addEventListener("change", () =>
{
    const profiles = { reference: ["#55432e", "Neutral light."], intimate: ["#78522d", "Warm amber light."], expansive: ["#594665", "Violet spatial light."] };
    $("#stage").style.setProperty("--light", profiles[$("#profile").value][0]);
    $("#profile-copy").textContent = `${profiles[$("#profile").value][1]} Visual demonstration only. No audio is played or altered.`;
});
$("#finish").addEventListener("change", () =>
{
    $("#detail-product").dataset.finish = $("#finish").value;
    $("#detail-product").alt = `M1 in ${$("#finish").value} finish, original product illustration`;
    $("#detail-price").textContent = money($("#finish").value === "walnut" ? 1390 : 1290);
});
function build()
{
    const speaker = $("#system").value === "column";
    const walnut = $("#builder-finish").value === "walnut";
    const lines = [{ name: `${speaker ? "Column 7 active pair" : "M1"} / ${walnut ? "Walnut" : "Graphite"}`, price: (speaker ? 3800 : 1290) + (walnut ? speaker ? 200 : 100 : 0) }];
    if ($("#source").value === "sourceone")
    {
        lines.push({ name: "Source One", price: 890 });
    }
    if ($("#amp").checked)
    {
        lines.push({ name: "Quiet Current", price: 690 });
    }
    if ($("#stands").checked)
    {
        lines.push({ name: "Speaker stands / pair", price: 240 });
    }
    if ($("#cables").checked)
    {
        lines.push({ name: "Balanced line cables / pair", price: 60 });
    }
    const errors = [];
    if (!speaker && !$("#amp").checked && $("#source").value !== "phone")
    {
        errors.push("M1 needs a headphone output. Add Quiet Current, choose a phone headphone output, or use a suitable existing headphone amplifier outside this demo configuration.");
    }
    if (speaker && $("#amp").checked)
    {
        errors.push("Column 7 is active. Quiet Current cannot power speakers; remove the headphone amplifier.");
    }
    if (!speaker && $("#stands").checked)
    {
        errors.push("Speaker stands are not needed for M1. Remove them to continue.");
    }
    if (speaker && $("#source").value === "phone")
    {
        errors.push("A phone headphone output is not the recommended balanced line source for Column 7. Choose a line-level source.");
    }
    const size = Number($("#room-size").value);
    const roomNote = speaker && (size < 12 || size > 40) ? "Room outside the illustrative 12–40 m² range. Arrange a placement consultation before choosing." : speaker ? "Room within the illustrative 12–40 m² guidance. Placement still matters." : "Open-back headphones leak sound. Choose a quiet listening space.";
    $("#system-summary").innerHTML = lines.map((line) => `<p>${line.name} · ${money(line.price)}</p>`).join("");
    $("#system-total").textContent = money(lines.reduce((sum, line) => sum + line.price, 0));
    $("#compatibility").textContent = errors.length ? errors.join(" ") : `Compatible example signal path. ${roomNote} Accessories remain optional.`;
    return { lines, errors };
}
$("#builder").addEventListener("change", build);
$("#builder").addEventListener("input", build);
$("#builder").addEventListener("reset", () => setTimeout(build, 0));
$("#builder").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const result = build();
    if (!result.errors.length)
    {
        cart.push(...result.lines);
        renderCart();
        $("#cart").showModal();
    }
});
function renderCart()
{
    $("#cart-count").textContent = String(cart.length);
    const lines = cart.length ? cart.map((line, index) => `<div class="cart-line">${line.name} · ${money(line.price)} <button class="plain" data-remove="${index}" aria-label="Remove item ${index + 1}">Remove</button></div>`).join("") : "<p>Your demo bag is empty. Explore a compatible system to begin.</p>";
    $("#cart-lines").innerHTML = lines;
    $("#checkout-lines").innerHTML = cart.map((line) => `<p>${line.name} · ${money(line.price)}</p>`).join("") || "<p>Your bag is empty. Return to the builder before continuing.</p>";
    const total = money(cart.reduce((sum, line) => sum + line.price, 0));
    $("#cart-total").textContent = total;
    $("#checkout-total").textContent = total;
    $("#checkout-link").hidden = !cart.length;
    $("#checkout button").disabled = !cart.length;
}
$("#add-m1").addEventListener("click", () =>
{
    cart.push({ name: `M1 / ${$("#finish").value}`, price: $("#finish").value === "walnut" ? 1390 : 1290 });
    renderCart();
    $("#add-status").textContent = "M1 added to your demo bag. A suitable headphone output is required.";
});
$("#cart-lines").addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-remove]");
    if (button)
    {
        cart.splice(Number(button.dataset.remove), 1);
        renderCart();
        $("#empty-cart").focus();
    }
});
$("#empty-cart").addEventListener("click", () =>
{
    cart = [];
    renderCart();
});
["#cart-open", "#checkout-edit"].forEach((selector) => $(selector).addEventListener("click", () => $("#cart").showModal()));
["#close-cart", "#checkout-link"].forEach((selector) => $(selector).addEventListener("click", () => $("#cart").close()));
$("#checkout").addEventListener("submit", (event) =>
{
    event.preventDefault();
    if (!cart.length)
    {
        return;
    }
    $("#checkout-status").textContent = `Local review complete for ${cart.length} items, ${$("#checkout-total").textContent} before tax/shipping. No order, charge or delivery was created. No contact data was saved. You can return to edit your bag.`;
});
const response = [[50, -2], [100, 0], [500, .5], [1000, 0], [2000, 1.5], [4000, -.5], [8000, .8], [10000, -1.8]];
$("#frequency").innerHTML = response.map(([frequency, level]) => `<option value="${frequency}">${frequency.toLocaleString("en-US")} Hz</option>`).join("");
$("#frequency-table").innerHTML = response.map(([frequency, level]) => `<tr><th>${frequency.toLocaleString("en-US")} Hz</th><td>${level > 0 ? "+" : ""}${level} dB</td></tr>`).join("");
function frequency()
{
    const [hz, level] = response.find(([value]) => value === Number($("#frequency").value));
    $("#frequency-detail").textContent = `${hz.toLocaleString("en-US")} Hz: ${level > 0 ? "+" : ""}${level} dB relative to 1 kHz. Illustrative, not measured evidence.`;
}
$("#frequency").addEventListener("change", frequency);
function dealers()
{
    const locations = { West: "The Quiet Room / Portland / appointment concept", East: "Studio Twenty / Boston / appointment concept", Europe: "The Listening Table / Copenhagen / appointment concept" };
    $("#dealers").textContent = locations[$("#dealer-region").value];
}
$("#dealer-region").addEventListener("change", dealers);
$("#audition").addEventListener("click", () => $("#audition-status").textContent = `Demo audition note prepared for ${$("#dealers").textContent}. No studio was contacted or appointment made.`);
const support =
[
    ["M1 / impedance and amplifier matching", "32 Ω nominal, 94 dB/mW illustrative sensitivity. Use a suitable headphone output, start at low volume and confirm amplifier specifications."],
    ["M1 / cleaning and pad replacement", "Disconnect the cable. Use a dry soft cloth; do not press the diaphragm or use solvents. Ear pads are proposed replaceable wear parts."],
    ["Column 7 / room placement", "Begin at least 40 cm from the rear wall, form an approximate listening triangle and adjust for the room. The 12–40 m² range is illustrative."],
    ["Source One / network setup", "Use Ethernet for initial setup or a supported Wi-Fi network. Streaming services require separate subscriptions and internet."],
    ["Quiet Current / balanced connections", "Use only the correct headphone wiring. Never short balanced negative terminals together or connect a speaker load."]
];
function searchSupport()
{
    const query = $("#support-search").value.toLowerCase().trim();
    const filtered = support.filter((entry) => entry.join(" ").toLowerCase().includes(query));
    $("#support-count").textContent = `${filtered.length} guides${filtered.length ? "" : " · No matches. Try impedance, cleaning, room or network."}`;
    $("#support-results").innerHTML = filtered.map(([title, copy]) => `<details><summary>${title}</summary><p>${copy}</p></details>`).join("");
}
$("#support-search").addEventListener("input", searchSupport);
const faqs =
[
    ["Can I audition at home?", "Proposed policy: 30 days from delivery, undamaged with original packaging. Customer pays return shipping; final written terms would precede a real sale."],
    ["What does the warranty cover?", "A fictional 2-year limited hardware warranty covers manufacturing defects, not normal pad/cable wear or accidental damage."],
    ["Will M1 isolate outside noise?", "No. It is open-back, with sound leakage and little isolation. Choose a quiet room."],
    ["Do Column 7 speakers need an amplifier?", "No separate power amplifier. They are active and take an appropriate line-level signal."],
    ["Are special cables necessary?", "Correct connectors and safe wiring matter. We claim no magical improvement from optional cables; use compatible existing cables if suitable."],
    ["Can the website demonstrate sound quality?", "No. The profile control changes lighting only. Charts are fictional examples and not an acoustic audition or hearing-health claim."]
];
$("#faq").innerHTML = faqs.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join("");
$("#newsletter").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#newsletter-status").textContent = "Demo list confirmed locally. No email was stored or sent.";
    event.currentTarget.reset();
});
const info =
{
    about: ["Engineering, then listening.", "Monument Audio is a fictional acoustics-led company. Our concept treats measurements as evidence with limits and listening as a personal context, not a universal ranking."],
    privacy: ["A quiet signal path.", "No analytics, trackers, storage, microphone access, permissions or remote assets are used. Bag and form state remain only in page memory. Use fictional contact details; no payment or address is requested."],
    accessibility: ["Clarity is part of the design.", "Labeled controls, keyboard-operable frequency selection, text measurement tables, native disclosures and modal focus handling are provided. No sound or motion is needed to understand the page."],
    legal: ["A considered boundary.", "All products, specifications, studios, prices and policies are fictional. Measurements are illustrative data, not certified tests. Product and driver art is original SVG/CSS. No third-party imagery. No actual audio playback, medically superior hearing claim, real purchase or payment."],
    journal: ["Listening notes.", "Note 01: A quiet room changes the question before a new component does. Note 02: Read a curve with the fixture, fit and reference in mind. No operating social channels exist for this fictional brand."]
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
    document.title = `Monument Audio — ${name === "home" ? "Hear the room disappear." : name}`;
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
build();
renderCart();
frequency();
dealers();
searchSupport();
route();
