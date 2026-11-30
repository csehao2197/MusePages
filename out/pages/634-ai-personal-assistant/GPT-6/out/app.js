"use strict";
/** @typedef {{plan:string,annual:boolean,history:string,permissions:Record<string,boolean>,checkDemo:boolean,checkPrivacy:boolean}} Preferences */
/** @type {Preferences} */
let state = { plan: "Individual", annual: false, history: "session", permissions: {}, checkDemo: false, checkPrivacy: false };
try
{
    const saved = JSON.parse(localStorage.getItem("nomi-demo-preferences"));
    if (saved && ["Individual", "Plus", "Family"].includes(saved.plan))
    {
        state = { ...state, ...saved };
    }
}
catch {}
const $ = (selector) => document.querySelector(selector);
function save()
{
    try
    {
        localStorage.setItem("nomi-demo-preferences", JSON.stringify(state));
    }
    catch {}
}
const plans =
[
    { name: "Individual", monthly: 8, limit: "100 requests/month", purpose: "A thoughtful start for your own plans and drafts.", detail: "Selected notes · 10 voice examples/month" },
    { name: "Plus", monthly: 16, limit: "1,000 requests/month", purpose: "Keep personal projects and connected work in view.", detail: "3 workspaces · Voice included" },
    { name: "Family", monthly: 24, limit: "2,000 shared requests/month", purpose: "Coordinate the shared things. Keep private things private.", detail: "Up to 5 invited adults · Voice included" }
];
const examples =
{
    plan: { input: "“Help me plan around my 11 am call and research deadline.”", title: "Protect the first clear hour.", copy: "09:00–10:00: research outline. 10:15: review call notes. 11:00: project call. 12:00: lunch. The outline is a proposal, not a calendar change.", source: "Sample calendar · 11 am call; sample task list · research deadline", action: "Review proposed calendar block" },
    write: { input: "“Write a warm follow-up about Friday's project review.”", title: "A note, not another task.", copy: "Hi Alex, thanks for the thoughtful review on Friday. I've captured the two next steps in our project note. Could you confirm whether Tuesday works for a short check-in? Best, Sam.", source: "Sample meeting note · Friday review, paragraph 2", action: "Review example message" },
    remember: { input: "“What did we decide about the research pilot?”", title: "A decision, with its source.", copy: "The example team agreed to run a two-week pilot with eight participants before expanding. No final launch date was agreed. This answer is limited to the selected fictional note.", source: "Sample research note · Pilot decision, paragraph 3", action: "Review example reminder" }
};
function showExample()
{
    const example = examples[$("#example").value];
    $("#response").innerHTML = `<p class="eyebrow">SCRIPTED EXAMPLE / NOT LIVE AI</p><h2>${example.title}</h2><p>${example.copy}</p><details><summary>Inspect example source</summary><p>${example.source}</p></details><p class="fine">Proposed only. No consequential action has occurred.</p><button class="button" id="review-action">${example.action} →</button><p id="action-status" role="status"></p>`;
    $("#review-action").addEventListener("click", () => $("#action-dialog").showModal());
}
$("#example").addEventListener("change", () => $("#demo-input").textContent = examples[$("#example").value].input);
$("#demo-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    showExample();
});
$("#demo-form").addEventListener("reset", () => setTimeout(() =>
{
    $("#demo-input").textContent = examples.plan.input;
    $("#response").innerHTML = "<h2>Ready when you are.</h2><p>Choose an example to see a source-aware draft.</p>";
}, 0));
$(".close").addEventListener("click", () => $("#action-dialog").close());
$("#approve").addEventListener("click", () =>
{
    $("#action-status").textContent = "Example approved locally. No message sent or calendar changed.";
    $("#action-dialog").close();
    state.checkDemo = true;
    $("#check-demo").checked = true;
    save();
});
const templates =
[
    ["A focused research morning", "Plan", "plan", "Protect one hour before the first call."],
    ["The thoughtful follow-up", "Compose", "write", "A clear note after a useful conversation."],
    ["Find the pilot decision", "Recall", "remember", "A concise answer with a visible source."],
    ["A realistic deadline day", "Plan", "plan", "See the trade-offs before you commit."],
    ["A gentle project check-in", "Compose", "write", "Ask for an update without adding pressure."],
    ["Pick up the research thread", "Recall", "remember", "Return to what the team actually agreed."]
];
function renderTemplates()
{
    const query = $("#search").value.toLowerCase().trim();
    const filtered = templates.filter(([name, category, , copy]) => `${name} ${copy}`.toLowerCase().includes(query) && ($("#category").value === "all" || $("#category").value === category));
    $("#template-count").textContent = `${filtered.length} templates${filtered.length ? "" : " · No matches. Try another intention or clear filters."}`;
    $("#templates").innerHTML = filtered.map(([name, category, example, copy]) => `<article class="template"><p class="eyebrow">${category}</p><h3>${name}</h3><p>${copy}</p><a href="#demo" data-example="${example}">Try this example →</a></article>`).join("");
}
$("#search").addEventListener("input", renderTemplates);
$("#category").addEventListener("change", renderTemplates);
$("#clear").addEventListener("click", () =>
{
    $("#search").value = "";
    $("#category").value = "all";
    renderTemplates();
});
$("#templates").addEventListener("click", (event) =>
{
    const link = event.target.closest("[data-example]");
    if (link)
    {
        $("#example").value = link.dataset.example;
        $("#demo-input").textContent = examples[link.dataset.example].input;
        showExample();
    }
});
const permissionCopy =
{
    calendar: "Calendar: read sample availability only. Creating events still requires confirmation.",
    mail: "Mail: prepare a draft from sample messages. Sending always requires review.",
    files: "Files: selected sample notes only. No broad file-system access.",
    location: "Location: manually chosen example city. No GPS permission or tracking."
};
function permissions()
{
    const enabled = Object.keys(permissionCopy).filter((key) => state.permissions[key]);
    $("#permission-summary").innerHTML = enabled.length ? enabled.map((key) => `<p>${permissionCopy[key]}</p>`).join("") : "<p>All example connections are off. Curated examples still work with fictional sample data.</p>";
}
$("#permissions").addEventListener("change", () =>
{
    Object.keys(permissionCopy).forEach((key) => state.permissions[key] = $(`[name="${key}"]`).checked);
    permissions();
    save();
});
$("#permissions").addEventListener("reset", () =>
{
    state.permissions = {};
    permissions();
    save();
});
function pricing()
{
    $("#plans").innerHTML = plans.map((plan) => `<article class="plan-card ${plan.name === "Plus" ? "featured" : ""}"><p class="eyebrow">${plan.name === "Plus" ? "A LITTLE MORE CONNECTED" : "YOUR PACE"}</p><h2>${plan.name}</h2><p>${plan.purpose}</p><p class="price">$${state.annual ? plan.monthly * 10 : plan.monthly}<small>/${state.annual ? "year" : "month"}</small></p><p>${state.annual ? "Billed annually. Two months included." : "Billed monthly. Cancel renewal anytime."}</p><p><b>${plan.limit}</b></p><p>${plan.detail}</p><button class="button" data-plan="${plan.name}">Try ${plan.name} →</button></article>`).join("");
    const selected = plans.find((plan) => plan.name === state.plan);
    $("#selected-plan").textContent = `${state.plan} · $${state.annual ? selected.monthly * 10 : selected.monthly}/${state.annual ? "year" : "month"} after proposed 7-day trial · ${state.history === "session" ? "Session-only history" : "30-day history preference"}. No real billing.`;
    $("#trial-plan").value = state.plan;
    $("#history").value = state.history;
}
$("#annual").checked = state.annual;
$("#annual").addEventListener("change", () =>
{
    state.annual = $("#annual").checked;
    pricing();
    save();
});
$("#plans").addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-plan]");
    if (button)
    {
        state.plan = button.dataset.plan;
        pricing();
        save();
        location.hash = "trial";
    }
});
$("#trial-plan").addEventListener("change", () =>
{
    state.plan = $("#trial-plan").value;
    pricing();
    save();
});
$("#history").addEventListener("change", () =>
{
    state.history = $("#history").value;
    pricing();
    save();
});
for (const [selector, key] of [["#check-demo", "checkDemo"], ["#check-privacy", "checkPrivacy"]])
{
    $(selector).checked = state[key];
    $(selector).addEventListener("change", () =>
    {
        state[key] = $(selector).checked;
        save();
    });
}
$("#continue").addEventListener("click", () =>
{
    $("#step-one").hidden = true;
    $("#step-two").hidden = false;
    $('[name="name"]').focus();
});
$("#back").addEventListener("click", () =>
{
    $("#step-one").hidden = false;
    $("#step-two").hidden = true;
    $("#continue").focus();
});
$("#signup").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#signup-status").textContent = `Your ${state.plan} guided trial summary is ready with ${state.history === "session" ? "session-only" : "30-day"} history preference. No account was created, contact details saved or subscription started. Return to the demo whenever you're ready.`;
});
$("#reset-all").addEventListener("click", () =>
{
    try
    {
        localStorage.removeItem("nomi-demo-preferences");
    }
    catch {}
    state = { plan: "Individual", annual: false, history: "session", permissions: {}, checkDemo: false, checkPrivacy: false };
    $("#permissions").reset();
    $("#annual").checked = false;
    $("#check-demo").checked = false;
    $("#check-privacy").checked = false;
    pricing();
    $("#reset-status").textContent = "Local preferences cleared. Connections are off and Individual is selected.";
});
$("#newsletter").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#newsletter-status").textContent = "You're on the demo list. No email was stored or sent.";
    event.currentTarget.reset();
});
const info =
{
    about: ["A little more forward.", "Nomi is a fictional personal-assistant product designed around attention, consent and source boundaries. The concept helps people plan, compose, recall and coordinate without claiming consciousness, omniscience or autonomous judgment."],
    support: ["Let's make it clearer.", "Start with a curated example, inspect its sample source, then review the action boundary. Permission controls are simulations only. Use Reset local preferences on the privacy page to clear saved plan and checklist choices. No live support or real subscription operates for this concept."],
    accessibility: ["Momentum for more people.", "This concept supports keyboard navigation, visible focus, native dialogs, reduced motion and responsive layouts. All meaningful examples are text; audio, microphone access and animation are not required."],
    legal: ["A clear boundary.", "Nomi and its plans are fictional. All responses are scripted; no live AI model, external service, account integration or payment processing is used. Prices and limits are examples. All interface artwork is original HTML/CSS and the Nomi mark is original SVG. No third-party imagery. Do not enter sensitive information."],
    journal: ["Notes on attention.", "Field note 01: A useful assistant makes the next step visible, not inevitable. Field note 02: A source chip should be a way back to evidence, not a decoration. No operating social accounts exist for this fictional brand."]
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
    document.title = `Nomi — ${name === "home" ? "Ask less of your attention." : name}`;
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
Object.keys(permissionCopy).forEach((key) => $(`[name="${key}"]`).checked = Boolean(state.permissions[key]));
window.addEventListener("hashchange", route);
pricing();
permissions();
renderTemplates();
route();
