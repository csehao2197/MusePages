"use strict";
const $ = (selector) => document.querySelector(selector);
/** @type {{place:string,celsius:boolean,contrast:boolean,layer:string,saved:string[],alerts:{place:string,event:string,threshold:number,quiet:string,channel:string}[]}} */
let state = { place: "Seattle", celsius: false, contrast: false, layer: "rain", saved: [], alerts: [] };
const cities =
{
    Seattle: { state: "WA", c: 12, feels: 10.5, wind: 9, rain: 65, condition: "Light rain, easing after 3 pm.", decision: "Take the later walk home.", copy: "Rain chance falls to 25% by 5 pm. Carry a light layer; the breeze will linger." },
    Portland: { state: "OR", c: 13, feels: 12, wind: 7, rain: 45, condition: "Cloudy, with a chance of showers.", decision: "Keep a layer close.", copy: "A 45% rain chance leaves room for a shower. Keep an indoor alternative for the afternoon." },
    Denver: { state: "CO", c: 7, feels: 4, wind: 14, rain: 10, condition: "Dry intervals, with a cool breeze.", decision: "Plan for the wind.", copy: "Low example rain chance does not mean calm conditions. A 14 mph breeze makes exposed stops feel colder." }
};
try
{
    const saved = JSON.parse(localStorage.getItem("frontline-demo"));
    if (saved && Object.hasOwn(cities, saved.place))
    {
        state = { ...state, ...saved, saved: (saved.saved || []).filter((name) => Object.hasOwn(cities, name)), alerts: Array.isArray(saved.alerts) ? saved.alerts : [] };
    }
}
catch {}
function save()
{
    try
    {
        localStorage.setItem("frontline-demo", JSON.stringify(state));
    }
    catch {}
}
const temp = (c) => `${Math.round(state.celsius ? c : c * 9 / 5 + 32)}°${state.celsius ? "C" : "F"}`;
function forecast()
{
    const city = cities[state.place];
    $("#place-label").textContent = `${state.place.toUpperCase()}, ${city.state} / SAMPLE FORECAST`;
    $("#temperature").textContent = temp(city.c);
    $("#feels").textContent = temp(city.feels);
    $("#wind").textContent = `SW ${city.wind} mph`;
    $("#rain").textContent = `${city.rain}%`;
    $("#condition").textContent = city.condition;
    $("#decision-title").textContent = city.decision;
    $("#decision-copy").textContent = city.copy;
    $("#save-place").textContent = `${state.saved.includes(state.place) ? "Saved" : "Save"} ${state.place} →`;
    $("#forecast-title").textContent = `${state.place}, in context.`;
    const probabilities = [city.rain, Math.max(0, city.rain - 10), Math.max(0, city.rain - 15), Math.max(0, city.rain - 25), Math.max(0, city.rain - 35), Math.max(0, city.rain - 40)];
    const hours = probabilities.map((probability, index) => `<article class="hour"><p>${12 + index > 12 ? 12 + index - 12 : 12} pm</p><span class="weather-icon" aria-hidden="true">${probability > 40 ? "☂" : "☁"}</span><b>${temp(city.c + (index < 3 ? 0 : -1))}</b><p>${probability > 40 ? "Showers" : "Cloudy"} · ${probability}%</p><p>SW ${Math.max(4, city.wind - Math.floor(index / 2))} mph</p></article>`).join("");
    $("#hourly-home").innerHTML = hours;
    $("#hourly-detail").innerHTML = hours;
    $("#daily").innerHTML = Array.from({ length: 10 }, (_, index) => `<tr><th>Nov ${17 + index}</th><td>${temp(city.c + [0, 1, -1, 0, 1, 2, 0, -1, 1, 0][index])} / ${temp(city.c - 5)}</td><td>${Math.max(10, city.rain - (index % 4) * 10)}%</td><td>${index < 2 ? "Higher" : index < 5 ? "Moderate" : "Lower"}</td><td>${index < 2 ? "Check before departure" : index < 5 ? "Keep a flexible window" : "Plan an alternative; timing uncertain"}</td></tr>`).join("");
    document.body.classList.toggle("high-contrast", state.contrast);
    $("#contrast").checked = state.contrast;
    $("#units").textContent = state.celsius ? "°C · switch to °F" : "°F · switch to °C";
    places();
}
let searchTimer;
$("#search-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    clearTimeout(searchTimer);
    const query = $("#location").value.trim().toLowerCase();
    $("#search-results").replaceChildren();
    if (!query)
    {
        $("#search-status").textContent = "Enter Seattle, Portland or Denver to explore an example.";
        return;
    }
    $("#search-status").textContent = "Searching the local example catalog…";
    searchTimer = setTimeout(() =>
    {
        const matches = Object.keys(cities).filter((name) => name.toLowerCase().includes(query));
        $("#search-status").textContent = matches.length ? `${matches.length} example location${matches.length === 1 ? "" : "s"} found. Choose to update the forecast.` : "No match. Try Seattle, Portland or Denver; no remote search is used.";
        $("#search-results").innerHTML = matches.map((name) => `<button type="button" data-place="${name}">${name}, ${cities[name].state} →</button>`).join("");
    }, 180);
});
$("#search-results").addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-place]");
    if (button)
    {
        state.place = button.dataset.place;
        forecast();
        save();
        $("#search-status").textContent = `${state.place} sample forecast selected. Updated 17 Nov 2026, 12:00 PT.`;
    }
});
$("#geolocation").addEventListener("click", () =>
{
    $("#search-status").textContent = "Permission-denied simulation: location access is unavailable in this demo. Enter a sample city manually. No actual permission was requested.";
    $("#location").focus();
});
$("#units").addEventListener("click", () =>
{
    state.celsius = !state.celsius;
    forecast();
    save();
});
function savePlace()
{
    if (!state.saved.includes(state.place))
    {
        state.saved.push(state.place);
    }
    forecast();
    save();
}
$("#save-place").addEventListener("click", savePlace);
document.querySelectorAll(".save-current").forEach((button) => button.addEventListener("click", savePlace));
function places()
{
    $("#saved-places").innerHTML = state.saved.length ? state.saved.map((name) => `<div class="place"><strong>${name}</strong> · ${temp(cities[name].c)} · fictional snapshot <button class="text-button" data-remove-place="${name}">Remove ${name}</button></div>`).join("") : "<p>No places saved. Search a sample city, then save it.</p>";
    $("#alert-place").innerHTML = (state.saved.length ? state.saved : [state.place]).map((name) => `<option>${name}</option>`).join("");
    $("#alert-list").innerHTML = state.alerts.length ? state.alerts.map((alert, index) => `<div class="alert"><strong>${alert.place}</strong> · ${alert.event} ${alert.threshold}${alert.event === "rain" ? "%" : alert.event === "wind" ? " mph" : " °C"} · ${alert.quiet} · ${alert.channel}<br>LOCAL RULE ONLY — NO DELIVERY <button class="text-button" data-remove-alert="${index}">Remove rule ${index + 1}</button></div>`).join("") : "<p>No alert rules yet. Create one to see its complete boundary.</p>";
}
$("#saved-places").addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-remove-place]");
    if (button)
    {
        state.saved = state.saved.filter((name) => name !== button.dataset.removePlace);
        forecast();
        save();
        $(".save-current").focus();
    }
});
$("#alert-list").addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-remove-alert]");
    if (button)
    {
        state.alerts.splice(Number(button.dataset.removeAlert), 1);
        places();
        save();
        $("#event").focus();
    }
});
$("#event").addEventListener("change", () =>
{
    const rules = { rain: [1, 100, 60, "Rain probability at or above the threshold, in percent."], wind: [1, 100, 20, "Wind speed at or above the threshold, in mph."], cold: [-40, 40, 0, "Temperature below the threshold, always in °C regardless of display preference."] };
    const [min, max, value, copy] = rules[$("#event").value];
    Object.assign($("#threshold"), { min, max, value });
    $("#threshold-hint").textContent = copy;
});
$("#alert-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    state.alerts.push({ place: $("#alert-place").value, event: $("#event").value, threshold: Number($("#threshold").value), quiet: $("#quiet").value, channel: $("#channel").value });
    places();
    save();
    $("#alert-status").textContent = "Local example rule created. No notification, email or background monitoring is enabled.";
});
function frame()
{
    const index = Number($("#frame").value);
    $("#map-canvas").dataset.layer = state.layer;
    $("#rain-cell").style.setProperty("--rain-x", `${-10 + index * 15}%`);
    $("#frame-label").textContent = `17 NOV 2026 · 12:${String(index * 10).padStart(2, "0")} PT · ${state.layer.toUpperCase()}`;
    $("#frame-description").textContent = `${$("#frame-label").textContent}. ${state.layer === "rain" ? ["Light rain southwest of Seattle", "Rain approaching the sample city", "Rain over the sample city", "Rain moving northeast", "Rain easing east of the sample city"][index] : "Southwesterly wind, illustrative 9–14 mph"}. Fictional frame; not current radar.`;
}
$("#layer").value = state.layer;
$("#layer").addEventListener("change", () =>
{
    state.layer = $("#layer").value;
    frame();
    save();
});
$("#frame").addEventListener("input", frame);
$("#next-frame").addEventListener("click", () =>
{
    $("#frame").value = String((Number($("#frame").value) + 1) % 5);
    frame();
});
$("#reset-frame").addEventListener("click", () =>
{
    $("#frame").value = "0";
    frame();
});
$("#contrast").addEventListener("change", () =>
{
    state.contrast = $("#contrast").checked;
    forecast();
    save();
});
$("#reset-settings").addEventListener("click", () =>
{
    state = { place: "Seattle", celsius: false, contrast: false, layer: "rain", saved: [], alerts: [] };
    $("#layer").value = "rain";
    forecast();
    frame();
    try
    {
        localStorage.removeItem("frontline-demo");
    }
    catch {}
    $("#reset-status").textContent = "Saved places, example rules and preferences cleared from this device.";
});
const plans = [["Free", "$0", "Local hourly and ten-day example forecasts; up to 3 saved places."], ["Pro", "$8/mo", "Advanced layer concepts and 12-month historical context; individual use."], ["Crew", "$29/mo", "Shared board concept for up to 10 people; planning, not emergency command."], ["Field", "$49/mo", "API concept, 10,000 calls/day; no real endpoint or credentials."]];
$("#plans").innerHTML = plans.map(([name, price, copy]) => `<article class="plan"><p class="eyebrow">${name}</p><p class="price">${price}</p><p>${copy}</p><button class="button" data-plan="${name}">Explore ${name} →</button></article>`).join("");
$("#plans").addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-plan]");
    if (button)
    {
        $("#plan-status").textContent = `${button.dataset.plan} is a fictional plan concept. No trial, account, API key or subscription was created. All example features remain accessible without payment.`;
    }
});
const faqs = [["Is this current weather?", "No. Every value is a fixed fictional snapshot dated 17 November 2026, 12:00 PT."], ["What does rain probability mean?", "It expresses uncertainty about precipitation, not how much of your day will be wet or a guarantee for your exact location."], ["Will my alert be delivered?", "No. Rules are local examples, with no background monitoring or notification delivery."], ["What is the difference between watch and warning?", "A watch means prepare for possible conditions; a warning means a hazard is occurring or imminent. Consult the issuing authority."], ["How is location used?", "Only a selected sample city name is stored. The fallback control simulates denied permission without accessing GPS."], ["Can I use the map for safety?", "No. It is a schematic illustration. Use official meteorological and emergency sources."]];
$("#faq").innerHTML = faqs.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join("");
$("#newsletter").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#newsletter-status").textContent = "Demo list confirmed locally. No email was stored or sent.";
    event.currentTarget.reset();
});
const info =
{
    about: ["Decisions, not spectacle.", "Frontline Weather is a fictional forecast platform for people planning a commute, a crew day or time outdoors. We pair useful context with explicit uncertainty and safety boundaries."],
    privacy: ["A local forecast preference.", "No analytics, trackers, remote assets, GPS or notification permissions. Selected example city, unit/contrast/layer preferences, saved city names and fictional rule thresholds save locally under frontline-demo. Reset on Places & alerts. No contact data is stored."],
    accessibility: ["Clarity under changing conditions.", "Labeled weather symbols, text forecasts, accessible table equivalents, keyboard timeline stepping, visible focus, contrast preference and reduced-motion support are provided. No moving radar or sound is required."],
    legal: ["A demonstration, not a warning service.", "All forecasts, data sources and plans are fictional. Cascade Forecast Lab / Model C-4 is invented. Do not rely on this site for current conditions, marine navigation or emergency decisions. Original CSS atmospheric and map art; no third-party imagery. No actual alert delivery or subscriptions."],
    journal: ["Notes on uncertainty.", "Note 01: A useful forecast includes its timestamp. Note 02: The cost of being wrong matters as much as the probability. No social channels are operated for this fictional brand."]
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
    document.title = `Frontline Weather — ${name === "home" ? "See the change before it arrives." : name}`;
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
forecast();
frame();
route();
