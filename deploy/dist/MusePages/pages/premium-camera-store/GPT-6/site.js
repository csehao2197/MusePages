import { offerings, kits, faqs, price } from "./data.js";
import { enableReveal } from "./fluent.js";

const $ = (selector, base = document) => base.querySelector(selector);
const all = (selector, base = document) => [...base.querySelectorAll(selector)];
const money = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
const escape = (text) => String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const defaults = { finish: "Graphite", lens: "north35", storage: "0", care: false, flash: false };
let cart = [];
let configuration = { ...defaults };
try
{
    const saved = JSON.parse(localStorage.getItem("aperture-north-demo") || "{}");
    if (Array.isArray(saved.cart)) cart = saved.cart.filter((item) => typeof item.name === "string" && Number.isFinite(item.unit) && item.unit > 0 && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 10);
    if (saved.configuration && ["Graphite", "Titanium"].includes(saved.configuration.finish)
        && ["none", "north35", "fieldzoom"].includes(saved.configuration.lens)
        && ["0", "512"].includes(saved.configuration.storage) && typeof saved.configuration.care === "boolean")
        configuration = { ...defaults, ...saved.configuration };
}
catch {}
let comparisons = new Set();
let route = "";
let returningFocus;
function persist()
{
    try { localStorage.setItem("aperture-north-demo", JSON.stringify({ cart, configuration })); }
    catch { announce("Your browser cannot save this demo. Your kit remains available until this page is closed."); }
    all("[data-cart-count]").forEach((el) => { el.textContent = cart.reduce((sum, item) => sum + item.quantity, 0); });
}
function announce(message)
{
    $(".notice").textContent = message;
}
function modal(title, content, material = "solid")
{
    if (!$("#sheet").open) returningFocus = document.activeElement;
    $("#sheet").dataset.material = material;
    $("#sheet-title").textContent = title;
    $("#sheet-body").innerHTML = content;
    if (!$("#sheet").open) $("#sheet").showModal();
}
function close()
{
    $("#sheet").close();
    returningFocus?.focus?.();
}
function camera(className = "")
{
    return `<img class="product-render ${className}" src="camera.svg" alt="Original illustrative render of the graphite AN-1 camera and North lens on a charcoal plinth" width="1000" height="700">`;
}
function story()
{
    return `<section class="field-story" id="field"><div class="night-scene" role="img" aria-label="Original abstract illustration of a quiet city at blue hour"><div class="moon"></div><div class="building b1"></div><div class="building b2"></div><div class="building b3"></div><span>FIELD NOTES / 001</span><p>The city<br>after the city.</p><small>Illustrative scene · Not sample photography</small></div><div class="story-copy"><p class="eyebrow">IN THE FIELD — WITH ELLIS ROWE</p><h2>Some stories<br>start after dark.</h2><p>At 2:14 a.m., the market is quiet. Ellis works without a flash, keeping the soft blue of a shop window and the warmth of a closing café in the same frame.</p><p>The fictional AN-1's stabilized body and fast North prime are designed for this kind of deliberate, available-light work. Our simulated exposure lab lets you explore the tradeoffs before choosing a lens.</p><a class="underlink" href="#detail">Find your perspective <span>↗</span></a><small>Fictional field narrative. Specifications and illustrations are demonstrative.</small></div></section>`;
}
function home()
{
    return `<section class="hero"><div class="hero-copy"><p class="eyebrow"><span class="live-dot"></span> INTRODUCING THE AN-1 SYSTEM</p><h1>AN-1. The decisive<br>moment, <em>engineered.</em></h1><p class="hero-description">A 61 MP full-frame system for the light you chase. Built to hold the detail, stay out of your way, and go further.</p><div class="actions"><a class="button" href="#detail">Configure your AN-1 <span>↗</span></a><a class="underlink" href="#catalog">Explore the system</a></div><p class="hero-meta">BODY FROM $3,299 <span>·</span> EST. DISPATCH IN 4–6 WEEKS</p></div><div class="hero-object">${camera()}<div class="spec-overlay"><span><strong>61<span> MP</span></strong>FULL-FRAME SENSOR</span><span><strong>8<span> K</span></strong>OPEN-GATE VIDEO</span><span><strong>8<span> stops</span></strong>IN-BODY STABILIZATION</span></div></div><div class="hero-baseline"><span>MAKE LIGHT TANGIBLE.</span><span>DESIGNED FOR THE WAY YOU SEE <span aria-hidden="true">↓</span></span><span>01 — 06</span></div></section>
    <section class="intro-line"><p>Not more between<br>you and the moment.</p><h2>Just more<br><em>possibility.</em></h2><span>PRECISION WITHOUT THE NOISE.</span></section>
    <section class="features section-pad"><div class="section-title"><p class="eyebrow">01 / THE INNER WORKINGS</p><h2>A considered system.<br>An instinctive extension.</h2></div><div class="bento"><article class="sensor-tile"><div class="sensor-graphic" aria-hidden="true"></div><div><span class="eyebrow">61 MP FULL-FRAME</span><h3>Room for the unexpected.</h3><p>Crop into a new composition without losing the small details that made you stop.</p></div></article><article class="focus-tile"><div class="focus-target" aria-hidden="true"><i></i></div><span class="eyebrow">SUBJECT-DETECTION AF</span><h3>Stay with the story.</h3><p>Track people, animals and vehicles across 759 detection points. Fictional specifications.</p></article><article class="quiet-tile"><span class="big-number">8<span>stops</span></span><h3>A steadier point of view.</h3><p>In-body stabilization for a slower shutter and a lighter bag.</p></article><article class="weather-tile"><span class="eyebrow">WEATHER-SEALED MAGNESIUM</span><h3>Keep going.</h3><p>Sealed against dust and light rain. Not waterproof; keep the camera out of standing water.</p></article></div></section>
    <section class="lens-section section-pad"><div><p class="eyebrow">02 / A DIFFERENT PERSPECTIVE</p><h2>One mount.<br>Whole new worlds.</h2><p>The North 35 opens up the everyday. The Field zoom brings the distance closer. See how each frames the same illustrated scene.</p><div class="segmented" role="group" aria-label="Select a lens"><button data-lens="north35" aria-pressed="true">35 mm / f1.4</button><button data-lens="fieldzoom" aria-pressed="false">24–70 mm / f2.8</button></div><p class="lens-description">North 35 mm f/1.4 · $1,199 · Street & available light</p><a class="underlink" href="#detail">Build your kit ↗</a></div><div class="framing"><div class="framed-landscape"><div class="sun"></div><div class="ridge ridge-back"></div><div class="ridge"></div><div class="viewfinder"></div></div><span class="frame-caption">NORTH 35 MM · ILLUSTRATIVE FIELD OF VIEW</span></div></section>
    ${story()}
    <section class="kits section-pad"><div class="section-title"><p class="eyebrow">04 / FIND YOUR STARTING POINT</p><h2>Three ways in.<br>One uncompromising system.</h2><a class="underlink" href="#catalog">Compare the system ↗</a></div><div class="kit-grid">${kits.map((kit, i) => `<article class="kit"><span class="kit-number">0${i + 1} / ${kit.name.toUpperCase()}</span><div class="kit-art">${camera(i === 1 ? "warm" : "")}</div><h3>${kit.purpose}</h3><p>${kit.detail}</p><small>${kit.spec}</small><div class="kit-price"><strong>${money(kit.price)}</strong><a href="#detail" data-kit="${kit.name}">Configure ${kit.name} ↗</a></div></article>`).join("")}</div></section>
    <section class="service-band"><div><span>01 / KEEP CREATING</span><h3>Trade up, thoughtfully.</h3><p>A useful second life for your current kit.</p><button class="underlink" data-trade>Estimate a trade-in ↗</button></div><div><span>02 / BUILT TO STAY</span><h3>Two years. Covered.</h3><p>Our fictional limited manufacturing warranty.</p><button class="underlink" data-policy="Warranty & returns">Read the details ↗</button></div><div><span>03 / REAL ANSWERS</span><h3>Talk to a camera person.</h3><p>Demo dealer locations and pro support.</p><button class="underlink" data-dealer>Find a dealer ↗</button></div></section>
    <section class="faq section-pad"><p class="eyebrow">BEFORE YOU HEAD OUT</p><h2>A little clarity.</h2>${faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>`;
}
function catalog()
{
    return `<section class="page-section"><p class="eyebrow">HOME / THE SYSTEM</p><h1>Tools for a<br><em>considered eye.</em></h1><p>One mount. A small, purposeful collection. All prices are fictional USD demonstration prices.</p><form class="filters" data-filters><label>Search the system<input name="search" type="search" placeholder="Try 35 mm, weather, camera"></label><label>Product<select name="type"><option value="">All products</option><option>Camera</option><option>Lens</option><option>Accessory</option></select></label><label>Made for<select name="use"><option value="">All use cases</option><option>Street</option><option>Studio</option><option>Cinema</option></select></label><button type="reset" class="underlink">Clear all</button></form><p data-result-count role="status"></p><div class="catalog-grid" data-results></div><section class="comparison"><h2>Side by side.</h2><p>Select two or more products above for an aligned specification comparison.</p><div data-comparison class="table-scroll" tabindex="0" role="region" aria-label="Product comparison"></div></section></section>`;
}
function updateResults()
{
    const form = $("[data-filters]");
    if (!form) return;
    const query = form.elements.search.value.toLowerCase().trim();
    const items = offerings.filter((p) => (!form.elements.type.value || p.type === form.elements.type.value)
        && (!form.elements.use.value || p.use === form.elements.use.value)
        && `${p.name} ${p.description} ${p.specs.join(" ")}`.toLowerCase().includes(query));
    $("[data-result-count]").textContent = `${items.length} ${items.length === 1 ? "product" : "products"} found`;
    $("[data-results]").innerHTML = items.length ? items.map((p) => `<article class="catalog-product"><div class="catalog-art">${camera()}<span>${p.type === "Camera" ? "BODY" : p.type === "Lens" ? "AN MOUNT" : "LIGHT"}</span></div><p class="eyebrow">${p.type} / ${p.use}</p><h2>${p.name}</h2><p>${p.description}</p><strong>${money(p.price)}</strong><ul>${p.specs.map((s) => `<li>${s}</li>`).join("")}</ul><div class="product-actions"><a class="underlink" href="#detail?product=${p.id}">Explore ↗</a><label><input type="checkbox" data-compare="${p.id}" ${comparisons.has(p.id) ? "checked" : ""}> Compare</label></div></article>`).join("") : `<div class="empty-state"><h2>No matches. Room to explore.</h2><p>Try a shorter search or clear the product and use-case filters.</p><button class="button" data-clear>Clear filters</button></div>`;
    updateComparison();
}
function updateComparison()
{
    if (!$("[data-comparison]")) return;
    const selected = offerings.filter((p) => comparisons.has(p.id));
    $("[data-comparison]").innerHTML = selected.length >= 2 ? `<table><caption>Selected products — different tools, shared AN system</caption><thead><tr><th>Attribute</th>${selected.map((p) => `<th>${p.name}</th>`).join("")}</tr></thead><tbody>${["Type", "Made for", "Price", "Key specification"].map((label, i) => `<tr><th>${label}</th>${selected.map((p) => `<td>${[p.type, p.use, money(p.price), p.specs[0]][i]}</td>`).join("")}</tr>`).join("")}</tbody></table>` : `<p>${selected.length} selected. Choose at least two products to compare.</p>`;
}
function detail()
{
    const productId = new URLSearchParams(location.hash.split("?")[1]).get("product");
    const product = offerings.find((p) => p.id === productId);
    if (product && product.id !== "an1")
    {
        return `<section class="page-section product-detail"><p class="eyebrow">HOME / THE SYSTEM / ${product.name}</p><div class="detail-grid"><div>${camera()}<small>System illustration. Not a product photograph.</small></div><div><p class="eyebrow">${product.type} / AN SYSTEM</p><h1>${product.name}</h1><p>${product.description}</p><ul>${product.specs.map((s) => `<li>${s}</li>`).join("")}</ul><strong class="detail-price">${money(product.price)}</strong><button class="button" data-add-product="${product.id}">Add to kit bag ↗</button><p class="policy-note">Fictional offer · Estimated 4–6 weeks · Two-year limited warranty · 30-day returns.</p></div></div></section>`;
    }
    return `<section class="page-section product-detail"><p class="eyebrow">HOME / THE SYSTEM / AN-1</p><div class="detail-grid"><div class="detail-camera">${camera()}<div class="spec-list"><span>61 MP</span><span>8K OPEN GATE</span><span>WEATHER SEALED</span></div><p>Original product illustration. Every specification is fictional.</p></div><div><p class="eyebrow">YOUR NEXT POINT OF VIEW</p><h1>Make it<br><em>your AN-1.</em></h1><p>The AN-1 body, the lens that fits your work, and nothing you don't need.</p><form data-configure><label>Body finish<select name="finish"><option>Graphite</option><option>Titanium</option></select></label><label>Your first lens<select name="lens"><option value="none">Body only · +$0</option><option value="north35">North 35 mm f/1.4 · +$1,199</option><option value="fieldzoom">Field 24–70 mm f/2.8 · +$1,699</option></select></label><label>Storage<select name="storage"><option value="0">Bring your own card · +$0</option><option value="512">512 GB CFexpress card · +$129</option></select></label><label class="check-label"><input type="checkbox" name="care"> Add Creator Care · $249 / two years <small>Priority demo support. Accidental damage excluded.</small></label><div class="config-summary"><p data-config-summary></p><strong data-config-price></strong><button class="button" type="submit">Add configured kit ↗</button></div><button class="underlink" type="reset">Reset configuration</button></form><p class="policy-note">No charge today or later. Fictional reservation only.<br>Estimated 4–6 weeks · Two-year limited warranty · 30-day returns.</p></div></div></section><section class="exposure section-pad"><p class="eyebrow">LEARN THE LIGHT</p><h2>Three settings.<br>A different feeling.</h2><p>Explore a deterministic exposure illustration, not a sensor test.</p><div class="exposure-grid"><div class="exposure-image"><div class="framed-landscape"><div class="sun"></div><div class="ridge ridge-back"></div><div class="ridge"></div></div></div><form data-exposure><label>Shutter speed <output data-shutter-output>1/125 s</output><input name="shutter" type="range" min="0" max="4" value="2" step="1"></label><label>Aperture <output data-aperture-output>f/4</output><input name="aperture" type="range" min="0" max="4" value="2" step="1"></label><label>ISO <output data-iso-output>400</output><input name="iso" type="range" min="0" max="4" value="2" step="1"></label><button type="reset" class="underlink">Reset exposure</button></form></div><div class="raw"><div><h3>Room in the shadows.</h3><p>Move the simulated RAW latitude slider to lift illustrated shadow detail. Use arrow keys for precise control.</p></div><label>Shadow recovery <output data-raw-output>0%</output><input type="range" min="0" max="100" value="0" data-raw></label><div class="raw-sample" role="img" aria-label="Simulated shadow-recovery illustration"><span>ILLUSTRATIVE RAW RECOVERY · NOT A MEASUREMENT</span></div></div></section>`;
}
function updateConfiguration()
{
    const form = $("[data-configure]");
    if (!form) return;
    configuration = { finish: form.elements.finish.value, lens: form.elements.lens.value, storage: form.elements.storage.value, care: form.elements.care.checked, flash: Boolean(configuration.flash) };
    $("[data-config-summary]").textContent = `${configuration.finish} · ${configuration.lens === "none" ? "Body only" : offerings.find((p) => p.id === configuration.lens).name} · ${configuration.storage === "512" ? "512 GB" : "No card"}${configuration.care ? " · Creator Care" : ""}${configuration.flash ? " · Lumen Pro" : ""}`;
    $("[data-config-price]").textContent = money(price(configuration));
    $(".detail-camera").classList.toggle("titanium", configuration.finish === "Titanium");
    persist();
}
function bag()
{
    const total = cart.reduce((sum, item) => sum + item.unit * item.quantity, 0);
    modal("Your kit bag", cart.length ? `<p class="policy-note">Fictional reservation. No real purchase or payment. USD; shipping included, demonstration tax $0.</p>${cart.map((item, index) => `<article class="bag-item"><div><h3>${escape(item.name)}</h3><p>${escape(item.description || "AN system")}</p><strong>${money(item.unit)}</strong></div><div class="quantity"><button data-quantity="${index}" data-delta="-1" aria-label="Decrease quantity">−</button><span aria-live="polite">${item.quantity}</span><button data-quantity="${index}" data-delta="1" aria-label="Increase quantity" ${item.quantity >= 10 ? "disabled" : ""}>+</button><button data-remove="${index}" class="underlink">Remove</button></div></article>`).join("")}<div class="bag-total"><span>Total</span><strong>${money(total)}</strong></div><button class="button" data-checkout>Review demo reservation ↗</button><button class="underlink" data-close>Continue exploring</button>` : `<div class="empty-state"><h3>A little room for possibility.</h3><p>Your bag is empty. Configure a kit to start your fictional reservation.</p><a href="#detail" class="button" data-close>Explore AN-1 ↗</a></div>`, "acrylic");
}
function checkout()
{
    modal("Review your demo reservation", `<p>No name, email, address or payment details are needed. This is a local simulation, not an actual reservation.</p><ul>${cart.map((item) => `<li>${escape(item.name)} × ${item.quantity} — ${money(item.unit * item.quantity)}</li>`).join("")}</ul><div class="bag-total"><span>Total · demo only</span><strong>${money(cart.reduce((sum, item) => sum + item.unit * item.quantity, 0))}</strong></div><p>Estimated shipping: 4–6 weeks. Two-year limited warranty; 30-day returns. No stock or funds are reserved.</p><form data-confirm><label class="check-label"><input type="checkbox" required name="acknowledge"> I understand that this is a fictional, non-transactional demonstration.</label><button class="button">Confirm demo reservation ↗</button></form><button class="underlink" data-cart>Edit kit bag</button>`);
}
function support()
{
    return `<section class="page-section"><p class="eyebrow">HOME / FOR THE LONG RUN</p><h1>Good tools.<br><em>Long relationships.</em></h1><p>Look after your kit, and keep making work. These are fictional service terms and support details.</p><div class="support-grid"><article><h2>Creator Care</h2><p>$249 for two years. Priority support, annual sensor checks, and loan-equipment consultation. No accidental damage coverage or actual service.</p><a class="button" href="#detail">Add care to your kit</a></article><article><h2>A fair next chapter.</h2><p>Explore an illustrative trade-in estimate. Values are examples, not binding offers.</p><button class="button" data-trade>Estimate a trade-in</button></article><article><h2>A place to try it.</h2><p>Meet the system at a fictional partner showroom. No geolocation permission is requested.</p><button class="button" data-dealer>Find a demo dealer</button></article></div><h2>Support, without the runaround.</h2><p>support@aperturenorth.example · Weekdays 09:00–17:00 UTC. Demonstration address; messages cannot be delivered.</p><p>Two-year limited manufacturing warranty; 30-day return policy. Estimates and service commitments are fictional.</p>${faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>`;
}
function navigate()
{
    if (location.hash === "#content")
    {
        $("#content").focus();
        return;
    }
    route = (location.hash || "#home").slice(1).split("?")[0];
    if ($("#sheet").open) close();
    const views = { home, catalog, detail, story: () => `<div class="story-page"><p class="eyebrow">FIELD NOTES / STORIES WORTH THE WALK</p><h1>The light<br><em>between things.</em></h1>${story()}</div>`, support };
    $("#content").innerHTML = views[route]?.() || `<section class="page-section"><p class="eyebrow">404 / A DIFFERENT PATH</p><h1>This frame is missing.</h1><p>Let's bring you back to the light.</p><a class="button" href="#home">Back to Aperture North</a></section>`;
    document.title = `${({ home: "Make light tangible.", catalog: "The system", detail: "Configure AN-1", story: "Field Notes", support: "For the long run" })[route] || "Page not found"} — Aperture North`;
    all(".desktop-nav a").forEach((a) => { if (a.hash.slice(1) === route) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    updateResults();
    const form = $("[data-configure]");
    if (form)
    {
        Object.entries(configuration).forEach(([key, value]) => { if (!form.elements[key]) return; if (key === "care") form.elements[key].checked = value; else form.elements[key].value = value; });
        updateConfiguration();
    }
    window.scrollTo(0, 0);
    $("#content").focus({ preventScroll: true });
}
document.addEventListener("click", (event) =>
{
    const button = event.target.closest("button, a");
    if (!button) return;
    if (button.hasAttribute("data-close")) close();
    if (button.hasAttribute("data-cart")) bag();
    if (button.hasAttribute("data-checkout")) checkout();
    if (button.hasAttribute("data-menu")) modal("Explore Aperture North", `<nav class="mobile-links" aria-label="Mobile navigation"><a href="#catalog">The system</a><a href="#detail">Configure AN-1</a><a href="#story">Field Notes</a><a href="#support">For the long run</a></nav>`);
    if (button.hasAttribute("data-lens"))
    {
        const zoom = button.dataset.lens === "fieldzoom";
        all("[data-lens]").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
        $(".framed-landscape").classList.toggle("zoom", zoom);
        $(".lens-description").textContent = zoom ? "Field 24–70 mm f/2.8 · $1,699 · Flexible documentary framing" : "North 35 mm f/1.4 · $1,199 · Street & available light";
        $(".frame-caption").textContent = zoom ? "FIELD 70 MM · ILLUSTRATIVE FIELD OF VIEW" : "NORTH 35 MM · ILLUSTRATIVE FIELD OF VIEW";
    }
    if (button.hasAttribute("data-kit"))
    {
        configuration = { ...defaults, lens: button.dataset.kit === "Street" ? "north35" : "fieldzoom", flash: button.dataset.kit === "Studio" };
        persist();
    }
    if (button.hasAttribute("data-add-product"))
    {
        const item = offerings.find((p) => p.id === button.dataset.addProduct);
        cart.push({ name: item.name, unit: item.price, quantity: 1 });
        persist();
        bag();
    }
    if (button.hasAttribute("data-quantity"))
    {
        const index = Number(button.dataset.quantity);
        cart[index].quantity = Math.min(10, Math.max(0, cart[index].quantity + Number(button.dataset.delta)));
        cart = cart.filter((p) => p.quantity > 0);
        persist();
        bag();
    }
    if (button.hasAttribute("data-remove"))
    {
        cart.splice(Number(button.dataset.remove), 1);
        persist();
        bag();
    }
    if (button.hasAttribute("data-clear"))
    {
        $("[data-filters]").reset();
        updateResults();
        $("[name=search]").focus();
    }
    if (button.hasAttribute("data-dealer")) modal("Find a demo dealer", `<p>Fictional showrooms. No location tracking. Choose a sample city.</p><form data-dealer-search><label>Sample city<select name="city"><option>Portland</option><option>Seattle</option><option>New York</option></select></label><button class="button">Find showrooms</button></form><div class="dealer-result" role="status"></div>`);
    if (button.hasAttribute("data-trade")) modal("Give your kit a next chapter", `<p>Illustrative estimate only; not a binding offer or actual appraisal.</p><form data-trade-form><label>Your current camera<select name="body"><option value="900">Full-frame mirrorless</option><option value="450">APS-C mirrorless</option><option value="250">Digital SLR</option></select></label><label>Condition<select name="condition"><option value="1">Excellent</option><option value=".75">Well used</option><option value=".4">Needs repair</option></select></label><button class="button">Calculate demo estimate</button></form><p class="trade-result" role="status"></p>`);
    if (button.hasAttribute("data-policy")) modal(button.dataset.policy, `<p>Aperture North is a fictional business. This site sends no form data and processes no purchases. Only anonymous kit preferences are saved locally; Reset demo data clears them.</p><p>The example warranty lasts two years and excludes accidental damage. Sample returns are accepted within 30 days of delivery. These are not legally binding commercial terms.</p><p>Keyboard access, visible focus, native dialog controls, scalable text, reduced motion and forced-colors fallbacks are provided. Contact: access@aperturenorth.example (non-deliverable demo address).</p>`);
    if (button.hasAttribute("data-reset"))
    {
        cart = [];
        configuration = { ...defaults };
        comparisons.clear();
        persist();
        navigate();
        announce("Demo data reset. Your kit bag and saved configuration are clear.");
    }
});
document.addEventListener("input", (event) =>
{
    if (event.target.closest("[data-filters]")) updateResults();
    if (event.target.closest("[data-configure]")) updateConfiguration();
    if (event.target.hasAttribute("data-compare"))
    {
        if (event.target.checked) comparisons.add(event.target.dataset.compare);
        else comparisons.delete(event.target.dataset.compare);
        updateComparison();
    }
    const form = event.target.closest("[data-exposure]");
    if (form)
    {
        const shutter = Number(form.elements.shutter.value);
        const aperture = Number(form.elements.aperture.value);
        const iso = Number(form.elements.iso.value);
        $("[data-shutter-output]").textContent = ["1/30 s", "1/60 s", "1/125 s", "1/250 s", "1/500 s"][shutter];
        $("[data-aperture-output]").textContent = ["f/1.4", "f/2", "f/4", "f/5.6", "f/8"][aperture];
        $("[data-iso-output]").textContent = [100, 200, 400, 800, 1600][iso];
        $(".exposure-image").style.filter = `brightness(${Math.max(.25, Math.min(2.5, 1 + (iso - 2) * .2 - (aperture - 2) * .2 - (shutter - 2) * .15))})`;
    }
    if (event.target.hasAttribute("data-raw"))
    {
        $("[data-raw-output]").textContent = `${event.target.value}%`;
        $(".raw-sample").style.filter = `brightness(${.6 + Number(event.target.value) / 70})`;
    }
});
document.addEventListener("reset", (event) =>
{
    setTimeout(() =>
    {
        if (event.target.matches("[data-filters]")) updateResults();
        if (event.target.matches("[data-configure]"))
        {
            configuration = { ...defaults };
            const form = event.target;
            Object.entries(defaults).forEach(([key, value]) => { if (!form.elements[key]) return; if (key === "care") form.elements[key].checked = value; else form.elements[key].value = value; });
            updateConfiguration();
        }
        if (event.target.matches("[data-exposure]")) event.target.elements.shutter.dispatchEvent(new Event("input", { bubbles: true }));
    }, 0);
});
document.addEventListener("submit", (event) =>
{
    event.preventDefault();
    const form = event.target;
    if (!form.reportValidity()) return;
    if (form.matches("[data-configure]"))
    {
        updateConfiguration();
        cart.push({ name: `AN-1 · ${configuration.finish}`, description: $("[data-config-summary]").textContent, unit: price(configuration), quantity: 1 });
        persist();
        bag();
    }
    if (form.matches("[data-confirm]"))
    {
        cart = [];
        persist();
        modal("Your demo kit is reserved.", `<p class="success">Demo reference AN-DEMO-001</p><h3>Go find your light.</h3><p>This confirmation is fictional. Nothing was charged, transmitted, shipped or actually reserved.</p><p>You can start again at any time.</p><a href="#detail" class="button" data-close>Build another kit ↗</a>`);
    }
    if (form.matches("[data-dealer-search]")) $(".dealer-result").textContent = `North Light Studio — ${form.elements.city.value}. Fictional showroom, Tuesday–Saturday 10:00–18:00. Demonstration appointment only; no real address or booking.`;
    if (form.matches("[data-trade-form]")) $(".trade-result").textContent = `Illustrative credit: ${money(Number(form.elements.body.value) * Number(form.elements.condition.value))}. Final physical inspection would be required. No actual offer is made.`;
    if (form.matches("[data-newsletter]")) $(".form-result", form).textContent = "You're on the demo list. No address was saved and no message will be sent.";
});
$("#sheet").addEventListener("click", (event) => { if (event.target === $("#sheet")) close(); });
$("#sheet").addEventListener("cancel", () => { returningFocus?.focus?.(); });
window.addEventListener("hashchange", navigate);
if (matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)").matches)
{
    let frame;
    document.addEventListener("pointermove", (event) =>
    {
        if (frame) return;
        frame = requestAnimationFrame(() =>
        {
            const image = $(".hero-object .product-render");
            if (image)
            {
                const tilt = Math.max(-2, Math.min(2, (event.clientX / innerWidth - .5) * 4));
                image.style.transform = `perspective(1200px) rotateY(${tilt}deg)`;
            }
            frame = null;
        });
    });
}
persist();
enableReveal();
navigate();
