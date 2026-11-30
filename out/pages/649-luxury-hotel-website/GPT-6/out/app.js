/** @typedef {{id:string,name:string,size:number,view:string,guests:number,access:string,price:number,image:string,description:string}} Room */
/** @type {Room[]} */
const rooms =
[
    { id: "sea", name: "Sea Room", size: 32, view: "Sea", guests: 2, access: "Lift; bathroom threshold 12 cm; 72 cm bath door", price: 320, image: "sea-room.svg", description: "A king or twin setup, reading chair and sea-facing window. No terrace. Not the adapted room category." },
    { id: "garden", name: "Garden Suite", size: 48, view: "Enclosed garden", guests: 3, access: "Step-free route; 90 cm doors; roll-in shower", price: 480, image: "garden.svg", description: "Separate sitting area, garden outlook and conceptual adapted layout. Third guest uses a daybed; all ages count." },
    { id: "cliff", name: "Cliff House", size: 120, view: "Coast and courtyard", guests: 6, access: "12 exterior steps; no lift; not adapted", price: 1100, image: "courtyard.svg", description: "Three bedrooms in a private residence beside the main house. Courtyard image is a setting illustration, not a separate interior tour." }
];
const $ = (selector) => document.querySelector(selector);
const usd = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
function roomCard(room, available = false)
{
    return `<article class="room-card"><img src="${room.image}" width="1200" height="800" alt="${room.id === "cliff" ? "Original coastal courtyard setting illustration for fictional Cliff House" : "Original " + room.name + " concept illustration"}" loading="lazy"><p class="eyebrow">${room.size} SQ M / ${room.view} / UP TO ${room.guests}</p><h3>${room.name}</h3><p>${room.description}</p><p>${room.access}</p><p>Breakfast included · ${usd(room.price)} base/night<br>Mandatory fees and sample tax shown before confirmation.</p>${room.id === "sea" ? '<a href="#room">Inside the Sea Room →</a>' : '<a href="#details">Understand access and policies →</a>'}<button data-room="${room.id}">${available ? "Choose " + room.name : "Explore sample dates"} ↗</button></article>`;
}
$("#home-rooms").innerHTML = rooms.map((room) => roomCard(room)).join("");
$("#all-rooms").innerHTML = rooms.map((room) => roomCard(room)).join("");
$("#comparison").innerHTML = rooms.map((room) => `<tr><th>${room.name}</th><td>${room.size} sq m</td><td>${room.view}</td><td>${room.guests} all ages</td><td>${room.access}</td><td>Breakfast, Wi-Fi, still water</td><td>${usd(room.price)}</td></tr>`).join("");
let stay = { arrival: "2026-12-01", departure: "2026-12-03", guests: "2" };
let selectedRoom = "sea";
let searched = false;
function validateStay(data)
{
    const start = Date.parse(data.arrival + "T00:00:00Z");
    const end = Date.parse(data.departure + "T00:00:00Z");
    const nights = Math.round((end - start) / 86400000);
    if (!Number.isFinite(start) || !Number.isFinite(end) || data.arrival < "2026-11-18" || data.departure > "2027-03-31")
    {
        return { error: "Choose dates within the fixed sample season, 18 November 2026–31 March 2027." };
    }
    if (nights <= 0)
    {
        return { error: "Departure must be after arrival." };
    }
    if (nights < 2)
    {
        return { error: "The sample season has a two-night minimum. Extend departure by at least one night." };
    }
    if (nights > 14)
    {
        return { error: "This preview supports up to 14 nights. Shorten the sample stay." };
    }
    if (data.arrival < "2026-12-26" && data.departure > "2026-12-24")
    {
        return { error: "No sample availability: the house is closed for the nights of 24–25 December. Choose dates outside that closure." };
    }
    if (!Number.isInteger(+data.guests) || +data.guests < 1 || +data.guests > 6)
    {
        return { error: "Choose 1–6 guests, counting all ages." };
    }
    return { nights, error: "" };
}
function syncStayForm()
{
    for (const [key, value] of Object.entries(stay))
    {
        $("#availability-form").elements[key].value = value;
    }
}
function searchAvailability()
{
    const result = validateStay(stay);
    $("#availability-error").textContent = result.error;
    $("#available-rooms").innerHTML = "";
    searched = !result.error;
    if (result.error)
    {
        $("#availability-status").textContent = "";
        return;
    }
    const available = rooms.filter((room) => room.guests >= +stay.guests);
    $("#availability-status").textContent = `${available.length} category options for ${result.nights} nights, ${stay.arrival} to ${stay.departure}, ${stay.guests} guests. Fixed demonstration inventory, not reserved availability.`;
    $("#available-rooms").innerHTML = available.map((room) => roomCard(room, true)).join("");
}
$("#quick-booking").addEventListener("submit", (event) =>
{
    event.preventDefault();
    stay = Object.fromEntries(new FormData(event.target));
    syncStayForm();
    searchAvailability();
    location.hash = "availability";
});
$("#availability-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    stay = Object.fromEntries(new FormData(event.target));
    searchAvailability();
});
$("#availability-form").addEventListener("input", () =>
{
    searched = false;
    $("#available-rooms").innerHTML = "";
    $("#availability-status").textContent = "Dates or guests changed. Check sample availability again.";
});
const resetStay = document.createElement("button");
resetStay.type = "button";
resetStay.textContent = "Start over with sample dates";
$("#availability-form").after(resetStay);
resetStay.addEventListener("click", () =>
{
    stay = { arrival: "2026-12-01", departure: "2026-12-03", guests: "2" };
    selectedRoom = "sea";
    $("#quick-booking").reset();
    $("#reservation-form").reset();
    $("#reservation-error").textContent = "";
    syncStayForm();
    searchAvailability();
});
document.addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-room]");
    if (button)
    {
        selectedRoom = button.dataset.room;
        if (button.closest("#available-rooms") && searched)
        {
            renderReservation();
            location.hash = "reservation";
        }
        else
        {
            location.hash = "availability";
        }
    }
    const experience = event.target.closest(".experience-open");
    if (experience)
    {
        $("#experience-title").textContent = experience.dataset.experience;
        $("#experience-result").textContent = "";
        $("#experience-dialog").showModal();
    }
});
function reservationData()
{
    const room = rooms.find((item) => item.id === selectedRoom);
    const validation = validateStay(stay);
    if (validation.error || room.guests < +stay.guests)
    {
        return null;
    }
    const flexible = $("#reservation-form").elements.rate.value === "flex";
    const base = room.price * validation.nights;
    const adjustment = flexible ? base * .1 : 0;
    const fee = 18 * validation.nights;
    const tax = Math.round((base + adjustment + fee) * 10) / 100;
    return { room, nights: validation.nights, flexible, base, adjustment, fee, tax, total: base + adjustment + fee + tax };
}
function reservationSummary(data)
{
    return `${data.room.name}, ${stay.arrival}–${stay.departure}, ${data.nights} nights, ${stay.guests} guests. Room ${usd(data.base)}, flexible adjustment ${usd(data.adjustment)}, mandatory house fee ${usd(data.fee)}, sample 10% tax ${usd(data.tax)}. Total ${usd(data.total)} USD. ${data.flexible ? "Flexible: cancel without charge until 18:00 hotel local time three days before arrival; afterward one night plus applicable fees/tax." : "Advance: nonrefundable after confirmation, subject to statutory rights."} Breakfast included; no additional extras.`;
}
function renderReservation()
{
    const data = reservationData();
    $("#reservation-review").disabled = !data;
    $("#reservation-success").hidden = true;
    if (!data)
    {
        $("#reservation-room").textContent = "Choose valid dates and an occupancy-compatible room from availability before continuing.";
        $("#reservation-total").textContent = "No valid stay estimate yet.";
        return;
    }
    $("#reservation-room").textContent = `${data.room.name} / ${data.room.size} sq m / ${data.room.view}. ${stay.arrival} to ${stay.departure}, ${stay.guests} guests. ${data.room.access}.`;
    $("#reservation-total").innerHTML = `<p>${data.nights} nights × ${usd(data.room.price)} base: ${usd(data.base)}<br>Flexible room adjustment: ${usd(data.adjustment)}<br>Mandatory $18/night house fee: ${usd(data.fee)}<br>10% sample tax on room + fees: ${usd(data.tax)}</p><h2>Total ${usd(data.total)}</h2><p>${data.flexible ? "Cancel without charge until 18:00 hotel local time three days before arrival. Afterward: one night plus applicable fee/tax." : "Advance rate: nonrefundable after confirmation, subject to statutory rights."}</p>`;
}
$("#reservation-form").elements.rate.addEventListener("change", renderReservation);
$("#reservation-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = reservationData();
    if (!data)
    {
        return;
    }
    if (event.target.elements.payment.value === "declined")
    {
        $("#reservation-error").textContent = "Mock payment declined. No charge attempted. Your stay choices remain; select Demo approved to continue.";
        return;
    }
    $("#reservation-error").textContent = "";
    $("#review-summary").textContent = reservationSummary(data);
    $("#review-dialog").showModal();
});
$("#review-close").addEventListener("click", () => $("#review-dialog").close());
$("#confirm-reservation").addEventListener("click", () =>
{
    $("#review-dialog").close();
    $("#success-copy").textContent = `Local reference SH-DEMO-026. ${reservationSummary(reservationData())} Nothing was booked, sent, reserved or charged. In a real service, a verified confirmation would include directions, access arrangements and cancellation instructions.`;
    $("#reservation-success").hidden = false;
    $("#reservation-success").scrollIntoView({ block: "center" });
});
$("#edit-reservation").addEventListener("click", () =>
{
    $("#reservation-success").hidden = true;
    $("#reservation-form select").focus();
});
$("#experience-close").addEventListener("click", () => $("#experience-dialog").close());
$("#experience-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#experience-result").textContent = `${$("#experience-title").textContent}: ${event.target.elements.preference.value}. Local brief prepared only. No inquiry or appointment sent; a real team would confirm details before accepting a reservation.`;
});
$("#season").addEventListener("change", () =>
{
    const summer = $("#season").value === "summer";
    $("#season-image").src = summer ? "summer.svg" : "courtyard.svg";
    $("#season-image").alt = summer ? "Original summer courtyard illustration with bright sky, a shaded terrace and calm sea" : "Original winter dawn courtyard illustration with cool sea and soft morning light";
    $("#season-copy").textContent = summer ? "Summer: garden sketching, tide-aware shore walks and terrace suppers. Core room facts and sample booking season do not change." : "Winter: sheltered reading, long lunches and weather-aware coastal walks.";
});
const destinationNotes =
[
    { title: "A studio, and a conversation.", season: "Winter", access: "Step-free indoor", copy: "Fictional kiln studio visit, 45 minutes. Level entrance and movable seating in the concept; no real address or booking supplied. Watch the weather from the workbench, not from an exposed cliff." },
    { title: "The garden, before breakfast.", season: "Summer", access: "Uneven outdoor", copy: "A 600 m imagined garden loop with gravel, gentle gradients and no guaranteed shade. Bring appropriate support and choose the indoor journal alternative if conditions or access do not suit." },
    { title: "Read the coast from indoors.", season: "Winter", access: "Step-free indoor", copy: "A text-led look at tide, working harbors and changing light. No route, tide forecast or outdoor safety guarantee; local conditions require current information." },
    { title: "A shore walk, when it is right.", season: "Summer", access: "Uneven outdoor", copy: "A fictional guided 2 km route with steps and tidal access. A real operator would check tide, weather, suitability and access; no one should follow this demo as navigation." }
];
function renderDestination()
{
    const data = Object.fromEntries(new FormData($("#destination-form")));
    const matches = destinationNotes.filter((note) => (!data.season || data.season === note.season) && (!data.access || data.access === note.access));
    $("#destination-status").textContent = `${matches.length} field notes match.`;
    $("#destination-results").innerHTML = matches.length ? matches.map((note) => `<article class="destination-note"><p class="eyebrow">${note.season} / ${note.access}</p><h2>${note.title}</h2><p>${note.copy}</p></article>`).join("") : "<p>No field notes match both choices. Try another season or Reset destination notes.</p>";
}
$("#destination-form").addEventListener("change", renderDestination);
$("#destination-form").addEventListener("reset", () => setTimeout(renderDestination));
$("#destination-form").addEventListener("submit", (event) => event.preventDefault());
const faqs =
[
    ["When can I arrive and depart?", "Concept check-in is 15:00 and check-out 11:00 hotel local time. Early arrival and late departure would require confirmation; no room is held in this prototype."],
    ["What is included in the price?", "Breakfast for registered occupants, Wi-Fi and still water. Every reservation estimate separates the room charge, optional flexible-rate adjustment, mandatory $18/night house fee and illustrative 10% tax. Dining, treatments and activities are extra."],
    ["Which cancellation terms apply?", "Flexible is 10% above base room rate and permits free cancellation until 18:00 local time three days before arrival; afterward one night plus applicable fees/tax. Advance is nonrefundable, subject to statutory rights. No real charge or contract here."],
    ["Which category has step-free access?", "Garden Suite concept: step-free route, 90 cm doors and roll-in shower. Sea Room has lift access but a 12 cm bathroom threshold and 72 cm doorway. Cliff House has 12 exterior steps and no lift. These are invented dimensions, not a verified access audit."],
    ["Are families welcome?", "Yes in the concept. All ages count toward room occupancy: Sea Room 2, Garden Suite 3 and Cliff House 6. No extra bed or child discount is silently assumed. Spa treatments are 18+."],
    ["Can I bring an animal?", "Pets by prior approval in Garden Suites only, with no sample pet fee. Assistance animals are welcomed across the house. A real team would discuss arrangements privately without requesting medical details."],
    ["Are the hotel and availability real?", "No. All locations, suppliers, rooms and dates are fictional. Fixed season 18 Nov 2026–31 Mar 2027, minimum two nights, maximum fourteen, with sample closure on the nights of 24–25 Dec. No real booking or scarcity claim."]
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
    if (name === "reservation")
    {
        renderReservation();
    }
    $("#menu").setAttribute("aria-expanded", "false");
    $("#nav").classList.remove("open");
    document.title = `Solenne House — ${{ home: "A quieter way to arrive", rooms: "Rooms & suites", room: "Sea Room", dining: "Tide Table", restore: "Stillwater & experiences", destination: "Destination field notes", details: "Access & house policies", availability: "Sample availability", reservation: "Reservation preview", policies: "Policies" }[name] || "Page not found"}`;
    window.scrollTo(0, 0);
    $(`[data-route="${name}"] h1`)?.focus({ preventScroll: true });
}
window.addEventListener("hashchange", route);
renderDestination();
renderReservation();
route();
if (matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches)
{
    let frame = 0;
    document.addEventListener("pointermove", (event) =>
    {
        const target = event.target.closest(".button");
        if (!target || frame)
        {
            return;
        }
        frame = requestAnimationFrame(() =>
        {
            const rect = target.getBoundingClientRect();
            target.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
            target.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
            frame = 0;
        });
    });
}
