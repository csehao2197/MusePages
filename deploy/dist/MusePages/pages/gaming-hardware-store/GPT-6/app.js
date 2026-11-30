/** @typedef {{id:string,name:string,category:string,price:number,spec:string,purpose:string,image:string,details:string}} Product */
/** @type {Product[]} */
const products =
[
    { id: "pc", name: "V/One", category: "PC", price: 1254, spec: "R6-600 / F60-8 / 32 GB / 1 TB", purpose: "Modular gaming system", image: "tower.svg", details: "Base configuration. Two-year fictional system warranty. No real stock; configure before purchase." },
    { id: "display", name: "Flux 27 OLED", category: "Display", price: 799, spec: "27 in / 2560×1440 / 360 Hz target", purpose: "High-refresh display", image: "display.svg", details: "Target refresh requires a compatible DisplayPort source and settings. Static-image retention is a consideration; see the care guide. No measured latency claim." },
    { id: "mouse", name: "Relay", category: "Peripheral", price: 89, spec: "58 g / 2.4 GHz / 1,000 Hz target", purpose: "Wireless pointer control", image: "peripherals.svg", details: "USB receiver included in the concept. Wireless conditions and battery settings affect performance. No zero-latency claim." },
    { id: "keyboard", name: "Axis", category: "Peripheral", price: 129, spec: "75% / hot-swap / wired USB-C", purpose: "Repairable typing input", image: "peripherals.svg", details: "Fictional five-pin-compatible switch sockets. Unplug before replacing switches; no universal switch compatibility is implied." }
];
/** @typedef {{id:string,label:string,price:number,socket?:string,watts?:number,length?:number,capacity?:number,limit?:number}} Component */
/** @type {Record<string, Component[]>} */
const components =
{
    cpu: [{ id: "r6", label: "Forge R6-600 · 6 cores · V1 · 95 W", price: 199, socket: "v1", watts: 95 }, { id: "r8", label: "Forge R8-800 · 8 cores · V2 · 170 W", price: 349, socket: "v2", watts: 170 }],
    board: [{ id: "b1", label: "Forge B1 · V1 · DDR5", price: 139, socket: "v1" }, { id: "b2", label: "Forge B2 · V2 · DDR5", price: 189, socket: "v2" }],
    gpu: [{ id: "f60", label: "Forge F60-8 · 8 GB · 220 W · 260 mm", price: 399, watts: 220, length: 260 }, { id: "f90", label: "Forge F90-16 · 16 GB · 360 W · 340 mm", price: 749, watts: 360, length: 340 }],
    power: [{ id: "p650", label: "Forge P650 · 650 W", price: 89, capacity: 650 }, { id: "p850", label: "Forge P850 · 850 W", price: 129, capacity: 850 }],
    cooling: [{ id: "air", label: "Forge Air 140 · 130 W CPU limit", price: 39, limit: 130 }, { id: "liquid", label: "Forge Liquid 280 · 220 W CPU limit", price: 119, limit: 220 }],
    case: [{ id: "compact", label: "V/One Compact · 300 mm GPU · air only", price: 99, limit: 300 }, { id: "tower", label: "V/One Tower · 360 mm GPU · 280 mm radiator", price: 139, limit: 360 }]
};
const labels = { cpu: "Processor", board: "Motherboard platform", gpu: "Graphics card", power: "Power supply", cooling: "CPU cooling", case: "Case" };
const $ = (selector) => document.querySelector(selector);
const usd = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(value);
let cart = [];
let build = { cpu: "r6", board: "b1", gpu: "f60", power: "p650", cooling: "air", case: "compact" };
function partsOf(selection)
{
    return Object.fromEntries(Object.entries(selection).map(([key, id]) => [key, components[key].find((part) => part.id === id)]));
}
function validateBuild(selection)
{
    const parts = partsOf(selection);
    const errors = [];
    if (parts.cpu.socket !== parts.board.socket)
    {
        errors.push("Platform mismatch: the CPU and motherboard must use the same V1 or V2 socket.");
    }
    if (parts.gpu.length > parts.case.limit)
    {
        errors.push(`GPU clearance: ${parts.gpu.length} mm exceeds the ${parts.case.limit} mm case limit. Choose Tower or the shorter F60.`);
    }
    if (parts.cpu.watts > parts.cooling.limit)
    {
        errors.push("Cooling mismatch: R8 needs Liquid 280 under this conservative concept rule.");
    }
    if (parts.cooling.id === "liquid" && parts.case.id !== "tower")
    {
        errors.push("Radiator clearance: Liquid 280 requires the Tower case.");
    }
    const required = Math.ceil((parts.cpu.watts + parts.gpu.watts + 80) / .8);
    if (required > parts.power.capacity)
    {
        errors.push(`Power headroom: this build needs at least ${required} W under the sample 20% headroom rule. Choose P850.`);
    }
    return { parts, errors, required, price: Object.values(parts).reduce((sum, part) => sum + part.price, 0) + 290 };
}
function specOf(selection)
{
    return Object.values(partsOf(selection)).map((part) => part.label).join(" / ") + " / Forge M32 32 GB DDR5 / Forge N1 1 TB NVMe / ForgeCare included.";
}
$("#build-form").innerHTML = Object.entries(components).map(([key, options]) => `<label>${labels[key]}<select name="${key}">${options.map((option) => `<option value="${option.id}">${option.label} · ${usd(option.price)}</option>`).join("")}</select></label>`).join("") + "<p>Fixed bundle $290: Forge M32 32 GB DDR5, Forge N1 1 TB NVMe, assembly and two-year fictional system warranty. No OS licence. All brand/model names invented.</p><button type=\"reset\">Reset to base configuration</button>";
function renderBuild()
{
    for (const [key, id] of Object.entries(build))
    {
        $("#build-form").elements[key].value = id;
    }
    const result = validateBuild(build);
    $("#build-price").textContent = usd(result.price);
    $("#build-spec").textContent = specOf(build);
    $("#compatibility").innerHTML = result.errors.length ? result.errors.map((error) => `<li class="error">Needs attention: ${error}</li>`).join("") : `<li>Compatible within the fictional rule set. Power planning minimum: ${result.required} W.</li><li>Physical and electrical targets still require real manufacturer validation.</li>`;
    $("#add-build").disabled = Boolean(result.errors.length);
    $("#build-link").hidden = true;
}
$("#build-form").addEventListener("change", () =>
{
    build = Object.fromEntries(new FormData($("#build-form")));
    renderBuild();
});
$("#build-form").addEventListener("submit", (event) => event.preventDefault());
$("#build-form").addEventListener("reset", () =>
{
    build = { cpu: "r6", board: "b1", gpu: "f60", power: "p650", cooling: "air", case: "compact" };
    setTimeout(renderBuild);
});
$("#save-build").addEventListener("click", () =>
{
    $("#build-link").href = `#configure?${new URLSearchParams(build)}`;
    $("#build-link").hidden = false;
    $("#build-link").textContent = "Saved configuration link ready — open or copy this link ↗";
});
$("#add-build").addEventListener("click", () =>
{
    const result = validateBuild(build);
    if (result.errors.length)
    {
        return;
    }
    const id = "build-" + new URLSearchParams(build).toString();
    addItem({ id, name: "V/One configured system", price: result.price, spec: specOf(build) });
    location.hash = "cart";
});
function addItem(item)
{
    const existing = cart.find((entry) => entry.id === item.id);
    if (existing)
    {
        existing.quantity = Math.min(9, existing.quantity + 1);
    }
    else
    {
        cart.push({ ...item, quantity: 1 });
    }
    renderCart();
}
function productCard(product)
{
    return `<article class="product-card"><img src="${product.image}" width="900" height="750" alt="Original ${product.id === "keyboard" || product.id === "mouse" ? "Relay mouse and Axis keyboard" : product.name} concept illustration" loading="lazy"><p class="eyebrow">${product.category} / DEMO INQUIRY STATE</p><h3>${product.name}</h3><p>${product.spec}</p><p>${product.details}</p><p><strong>${usd(product.price)}</strong> ${product.id === "pc" ? "base configuration" : "indicative"}</p>${product.id === "pc" ? '<a href="#pc">Inside V/One →</a> <a class="button" href="#configure">Configure system ↗</a>' : `<button data-add="${product.id}">Add ${product.name} to cart ↗</button>`}</article>`;
}
$("#home-products").innerHTML = products.slice(1).map(productCard).join("");
function renderStore()
{
    const data = Object.fromEntries(new FormData($("#store-filter")));
    const matches = products.filter((product) => (!data.category || data.category === product.category) && product.price <= +data.price);
    $("#store-status").textContent = `${matches.length} products match. Fictional availability only; nothing is reserved.`;
    $("#store-products").innerHTML = matches.length ? matches.map(productCard).join("") : "<p>No hardware matches. Try a higher maximum price or Reset hardware.</p>";
    $("#comparison").innerHTML = matches.map((product) => `<tr><th>${product.name}</th><td>${product.purpose}</td><td>${product.spec}</td><td>${usd(product.price)}</td><td>Concept only</td></tr>`).join("");
}
$("#store-filter").addEventListener("change", renderStore);
$("#store-filter").addEventListener("reset", () => setTimeout(renderStore));
$("#store-filter").addEventListener("submit", (event) => event.preventDefault());
document.addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-add]");
    if (button)
    {
        const product = products.find((item) => item.id === button.dataset.add);
        addItem({ id: product.id, name: product.name, price: product.price, spec: product.spec });
        button.textContent = `${product.name} in cart ✓ · Add another`;
    }
    const remove = event.target.closest("[data-remove]");
    if (remove)
    {
        cart.splice(+remove.dataset.remove, 1);
        renderCart();
    }
});
function totals()
{
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = cart.length ? { domestic: 25, remote: 60, pickup: 0 }[$("#shipping-form").elements.zone.value] : 0;
    const tax = Math.round(subtotal * 8) / 100;
    return { subtotal, shipping, tax, total: subtotal + shipping + tax };
}
function renderCart()
{
    $("#cart-count").textContent = String(cart.reduce((sum, item) => sum + item.quantity, 0));
    $("#cart-items").innerHTML = cart.length ? cart.map((item, index) => `<article class="cart-row"><div><h2>${item.name}</h2><p>${item.spec}</p><p>${usd(item.price)} each</p></div><label>Quantity<input data-quantity="${index}" type="number" min="1" max="9" value="${item.quantity}" required></label><button data-remove="${index}" aria-label="Remove ${item.name}">Remove</button></article>`).join("") : "<p>Your cart is empty. Configure a compatible V/One or explore the hardware collection.</p>";
    const value = totals();
    $("#cart-total").innerHTML = `<p>Merchandise: ${usd(value.subtotal)}<br>Example shipping: ${usd(value.shipping)}<br>Illustrative 8% merchandise tax: ${usd(value.tax)}</p><h2>Total ${usd(value.total)}</h2><p>Estimated USD total, not a quote or charge.</p>`;
    $("#checkout-button").disabled = !cart.length;
    $("#order-success").hidden = true;
}
$("#cart-items").addEventListener("change", (event) =>
{
    if (event.target.matches("[data-quantity]"))
    {
        const value = +event.target.value;
        if (!Number.isInteger(value) || value < 1 || value > 9)
        {
            event.target.setCustomValidity("Choose a whole number from 1 to 9.");
            event.target.reportValidity();
            return;
        }
        event.target.setCustomValidity("");
        const index = +event.target.dataset.quantity;
        cart[index].quantity = value;
        renderCart();
        $(`[data-quantity="${index}"]`).focus();
    }
});
$("#shipping-form").addEventListener("change", renderCart);
$("#shipping-form").addEventListener("submit", (event) => event.preventDefault());
$("#checkout-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    if (!cart.length)
    {
        return;
    }
    if (event.target.elements.payment.value === "declined")
    {
        $("#checkout-error").textContent = "Mock payment declined. No real attempt or charge. Keep the cart and choose Demo approved to continue.";
        return;
    }
    $("#checkout-error").textContent = "";
    $("#review-summary").replaceChildren();
    for (const item of cart)
    {
        const element = document.createElement("p");
        element.textContent = `${item.quantity} × ${item.name}: ${item.spec}. ${usd(item.price * item.quantity)}.`;
        $("#review-summary").append(element);
    }
    const total = document.createElement("p");
    total.textContent = `Estimated total ${usd(totals().total)}, including sample shipping and 8% merchandise tax.`;
    $("#review-summary").append(total);
    $("#order-dialog").showModal();
});
$("#close-order").addEventListener("click", () => $("#order-dialog").close());
$("#confirm-order").addEventListener("click", () =>
{
    $("#order-dialog").close();
    $("#order-copy").textContent = `VF-DEMO-026 · ${cart.reduce((sum, item) => sum + item.quantity, 0)} sample items · ${usd(totals().total)} illustrative total. Nothing charged, reserved, sent or shipped. Your cart remains available to edit.`;
    $("#order-success").hidden = false;
    $("#order-success").scrollIntoView({ block: "center" });
});
function benchmark(game, resolution, preset = "high")
{
    const factor = { "1080": 1.3, "1440": 1, "2160": .57 }[resolution] * (game === "arena" ? 1 : .6) * (preset === "ultra" ? .82 : 1);
    return [{ name: "Forge F60-8", average: Math.round(156 * factor), low: Math.round(111 * factor) }, { name: "Forge F90-16", average: Math.round(238 * factor), low: Math.round(171 * factor) }];
}
function renderHero()
{
    const data = benchmark($("#hero-game").value, $("#hero-resolution").value)[0];
    $("#hero-fps").innerHTML = `${data.average} <small>AVG FPS</small>`;
    $("#hero-conditions").textContent = `F60-8 / R8-800 / ${$("#hero-resolution").value}p / High / native raster. 1% low ${data.low} FPS. Hypothetical data.`;
}
$("#hero-game").addEventListener("change", renderHero);
$("#hero-resolution").addEventListener("change", renderHero);
function renderLab()
{
    const data = Object.fromEntries(new FormData($("#lab-form")));
    const rows = benchmark(data.game, data.resolution, data.preset);
    $("#benchmark-table").innerHTML = rows.map((row) => `<tr><th>${row.name}</th><td>${row.average}</td><td>${row.low}</td></tr>`).join("");
    $("#benchmark-chart").innerHTML = rows.map((row) => `<div class="bar-row"><span>${row.name}: ${row.average} average FPS / ${row.low} FPS 1% low</span><div class="bar-track"><div class="bar" style="width:${Math.min(100, row.average / 3.2)}%"></div></div></div>`).join("");
    $("#benchmark-chart").setAttribute("aria-label", rows.map((row) => `${row.name} ${row.average} average and ${row.low} one percent low FPS`).join("; "));
    $("#lab-conditions").textContent = `Selected: ${data.game === "arena" ? "Arena competitive" : "Open world cinematic"} / ${data.resolution === "2160" ? "4K" : data.resolution + "p"} / ${data.preset}. Fictional figures; all other conditions fixed below.`;
}
$("#lab-form").addEventListener("change", renderLab);
$("#lab-form").addEventListener("submit", (event) => event.preventDefault());
const support =
[
    ["What does ForgeCare cover?", "A fictional two-year system assembly warranty against manufacturing defects. Normal wear, accidents and modifications causing failure are excluded. Statutory rights remain unaffected."],
    ["Can I upgrade the CPU?", "R6 requires V1 and R8 requires V2. Changing between platforms needs a compatible motherboard. Recheck cooling, firmware targets and power; no universal upgrade guarantee."],
    ["What do the benchmark numbers mean?", "They are invented deterministic examples, not measured results. Game profile, resolution, settings and hardware change performance; native raster examples exclude ray tracing, upscaling and frame generation."],
    ["How should I care for OLED?", "Avoid prolonged static high-brightness content, use the display’s maintenance features and follow actual manufacturer guidance. The fictional Flux concept has no real burn-in warranty or measured panel life."],
    ["What are the return terms?", "Fictional 30-day window for unused items in original packaging. Customized system assessment would be explained in writing before purchase. No real transaction occurs here."],
    ["Are these parts real?", "No. Every Forge component, model, specification, stock state and test environment is invented. The configurator validates only its stated planning rules."],
    ["Where is my saved build?", "Use Create saved configuration link. Component IDs are encoded in the URL hash only. Cart and selections are not synchronized or stored in an account."]
];
function renderSupport()
{
    const search = $("#support-search").value.trim().toLowerCase();
    const matches = support.filter(([question, answer]) => `${question} ${answer}`.toLowerCase().includes(search));
    $("#support-results").innerHTML = matches.length ? matches.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join("") : "<p>No support notes match. Try warranty, upgrade, benchmark or OLED.</p>";
}
$("#support-search").addEventListener("input", renderSupport);
$("#tracking-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#tracking-result").textContent = event.target.elements.reference.value.trim().toUpperCase() === "VF-DEMO-026" ? "Sample timeline: configuration reviewed → assembly checklist → inspection pending. Fictional status as of 17 Nov 2026. No shipment exists or arrival date is promised." : "No sample order found. Use VF-DEMO-026 only; do not enter a real customer reference.";
});
const recommended =
[
    { name: "V/One Base", selection: { cpu: "r6", board: "b1", gpu: "f60", power: "p650", cooling: "air", case: "compact" } },
    { name: "V/One Headroom", selection: { cpu: "r6", board: "b1", gpu: "f90", power: "p850", cooling: "air", case: "tower" } },
    { name: "V/One Studio", selection: { cpu: "r8", board: "b2", gpu: "f90", power: "p850", cooling: "liquid", case: "tower" } }
];
$("#recommended-builds").innerHTML = recommended.map((item) => `<a class="recommended" href="#configure?${new URLSearchParams(item.selection)}">${item.name} / ${usd(validateBuild(item.selection).price)} →</a>`).join("");
$("#menu").addEventListener("click", () =>
{
    const open = $("#menu").getAttribute("aria-expanded") !== "true";
    $("#menu").setAttribute("aria-expanded", String(open));
    $("#nav").classList.toggle("open", open);
});
function route()
{
    const [requested = "home", query = ""] = (location.hash.slice(1) || "home").split("?");
    const name = document.querySelector(`[data-route="${CSS.escape(requested)}"]`) ? requested : "missing";
    if (name === "configure" && query)
    {
        const parameters = new URLSearchParams(query);
        for (const [key, options] of Object.entries(components))
        {
            if (options.some((part) => part.id === parameters.get(key)))
            {
                build[key] = parameters.get(key);
            }
        }
        renderBuild();
    }
    document.querySelectorAll("[data-route]").forEach((section) => section.hidden = section.dataset.route !== name);
    $("#menu").setAttribute("aria-expanded", "false");
    $("#nav").classList.remove("open");
    document.title = `Vector Forge — ${{ home: "Performance you can account for", store: "Hardware collection", pc: "Inside V/One", configure: "Compatible system configurator", lab: "Illustrative performance lab", cart: "Cart & safe order preview", support: "Support & order tracking", policies: "Policies" }[name] || "Page not found"}`;
    window.scrollTo(0, 0);
    $(`[data-route="${name}"] h1`)?.focus({ preventScroll: true });
}
window.addEventListener("hashchange", route);
renderBuild();
renderStore();
renderCart();
renderHero();
renderLab();
renderSupport();
route();
