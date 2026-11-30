"use strict";
const $ = (selector) => document.querySelector(selector);
const money = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
/** @type {{name:string,fee:number,rate:string,role:string,access:string}[]} */
const accounts =
[
    { name: "Everyday", fee: 0, rate: "0.00% illustrative APY", role: "Checking with planned bills and clear spending context.", access: "Proposed adults 18+, supported US jurisdictions; no overdraft." },
    { name: "Reserve", fee: 0, rate: "3.80% illustrative variable APY", role: "Savings goals kept separate from everyday spending.", access: "Same proposed eligibility; transfers subject to final terms." },
    { name: "Together", fee: 4, rate: "Not an interest-bearing account", role: "Shared planning add-on for up to four invited adults.", access: "Requires Everyday concept; private sources remain separate." },
    { name: "Studio", fee: 9, rate: "Not an interest-bearing account", role: "Freelancer invoice records and provisional tax set-asides.", access: "Requires Everyday concept; no tax or accounting advice." }
];
$("#accounts").innerHTML = accounts.map((account) => `<article class="account"><p class="eyebrow">FICTIONAL OFFER</p><h2>${account.name}</h2><p>${account.role}</p><p><strong>${money(account.fee)}/month</strong><br>${account.rate}</p><p>${account.access}</p><a href="#opening" class="button" data-account="${account.name}">Preview ${account.name} →</a></article>`).join("");
$("#comparison").innerHTML = accounts.map((account) => `<tr><th>${account.name}</th><td>${money(account.fee)}</td><td>${account.rate}</td><td>${account.access}</td></tr>`).join("");
const transactionDefaults = [["Corner market", 84, "Essentials"], ["Studio supplies", 125, "Work"], ["Harbour café", 18, "Everyday"]];
let transactions = transactionDefaults.map((item) => [...item]);
function categories()
{
    const totals = {};
    for (const [, amount, category] of transactions)
    {
        totals[category] = (totals[category] || 0) + amount;
    }
    $("#category-totals").textContent = Object.entries(totals).map(([category, total]) => `${category}: ${money(total)}`).join(" · ") + " · Total sample outflow: $227";
}
function renderTransactions()
{
    $("#transactions").innerHTML = transactions.map(([name, amount, category], index) => `<div class="transaction"><p>${name} · ${money(amount)} · fictional</p><label>Category for ${name}<select data-transaction="${index}">${["Essentials", "Work", "Everyday"].map((item) => `<option ${item === category ? "selected" : ""}>${item}</option>`).join("")}</select></label></div>`).join("");
    categories();
}
$("#transactions").addEventListener("change", (event) =>
{
    transactions[Number(event.target.dataset.transaction)][2] = event.target.value;
    categories();
});
$("#reset-transactions").addEventListener("click", () =>
{
    transactions = transactionDefaults.map((item) => [...item]);
    renderTransactions();
});
$("#goal").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const target = Number($("#target").value);
    const current = Number($("#current").value);
    const contribution = Number($("#monthly").value);
    const months = Math.max(0, Math.ceil((target - current) / contribution));
    const date = new Date();
    date.setMonth(date.getMonth() + months);
    $("#goal-result").textContent = months ? `${months} months at ${money(contribution)}/month; illustrative target ${date.toLocaleDateString("en-US", { month: "long", year: "numeric" })}, excluding interest.` : "Your example amount already meets this goal. No additional contribution assumed.";
    $("#goal-progress").max = target;
    $("#goal-progress").value = Math.min(target, current);
});
$("#tax-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const invoice = Number($("#invoice").value);
    const reserve = invoice * Number($("#tax-rate").value) / 100;
    $("#tax-result").textContent = `${money(reserve)} set aside; ${money(invoice - reserve)} before other costs. Your chosen percentage is not tax advice.`;
});
function openingSummary()
{
    const account = accounts.find((item) => item.name === $("#account-choice").value);
    $("#opening-summary").textContent = `${account.name} · ${money(account.fee)}/month · ${account.rate}. ${account.access} Fictional only; no real deposit insurance.`;
}
$("#account-choice").addEventListener("change", openingSummary);
document.addEventListener("click", (event) =>
{
    const link = event.target.closest("[data-account]");
    if (link)
    {
        $("#account-choice").value = link.dataset.account;
        openingSummary();
    }
});
$("#next").addEventListener("click", () =>
{
    if (!$("#understand").checked)
    {
        $("#opening-status").textContent = "Confirm that this is a fictional preview before continuing.";
        return;
    }
    $("#opening-step-one").hidden = true;
    $("#opening-step-two").hidden = false;
    $("#opening-status").textContent = "Use Alex Example and an @example.com email only. No real identity details.";
    $('[name="name"]').focus();
});
$("#back").addEventListener("click", () =>
{
    $("#opening-step-one").hidden = false;
    $("#opening-step-two").hidden = true;
    $("#next").focus();
});
$("#opening-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    $("#opening-status").textContent = data.get("eligibility").startsWith("Not eligible") ? "This sample is outside the proposed eligibility. No account is created. Return to the account choice or read help; do not enter real identity details." : `${data.get("account")} local preview complete for Alex Example. No account, identity check, deposit protection, transfer or financial service was created. You can return to edit the choice.`;
});
const help = [["Is Lattice a real bank?", "No. This is a fictional website concept, not a chartered bank or operating financial institution."], ["Are deposits insured?", "There are no deposits and no deposit insurance here. Any future insurance positioning is placeholder copy requiring a real institution, eligibility conditions and approved disclosures."], ["What are the fees?", "Illustrative monthly fees: Everyday $0, Reserve $0, Together $4, Studio $9. Exceptional and third-party fees would require final disclosure; no real offer is made."], ["Is the Reserve rate guaranteed?", "No. The example 3.80% APY is illustrative, variable and dated 17 November 2026. It is not available or guaranteed."], ["What security information is requested?", "No passwords, codes, government IDs, addresses or real financial details. The opening preview accepts only a fixed fictional name and example-domain email."], ["Can I overdraw Everyday?", "The proposed concept has no overdraft facility; an unsupported transaction may be declined. No real transactions run here."], ["Is the goal or tax calculator advice?", "No. Arithmetic follows your assumptions and excludes personal circumstances, fees, tax and investment outcomes. Consult a qualified adviser when needed."]];
function searchHelp()
{
    const filtered = help.filter((entry) => entry.join(" ").toLowerCase().includes($("#help-search").value.toLowerCase().trim()));
    $("#help-count").textContent = `${filtered.length} answers${filtered.length ? "" : " · No matches. Try fees, security, insurance or rate."}`;
    $("#help-results").innerHTML = filtered.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join("");
}
$("#help-search").addEventListener("input", searchHelp);
$("#newsletter").addEventListener("submit", (event) =>
{
    event.preventDefault();
    $("#newsletter-status").textContent = "Demo list confirmed locally. No email was stored or sent.";
    event.currentTarget.reset();
});
const info =
{
    about: ["Money, made legible.", "Lattice is a fictional banking concept designed around visible assumptions, understandable costs and human support. The brand is not a licensed or regulated financial institution."],
    privacy: ["Nothing to hand over.", "No analytics, trackers, storage, permissions, remote assets or financial integrations. Forms remain in page memory and are never transmitted. The preview accepts only Alex Example and an example-domain email. Do not enter sensitive personal or financial information."],
    accessibility: ["Clarity for more people.", "Labeled inputs, native form validation, visible focus, text arithmetic, responsive tables and reduced-motion support are provided. No graphical chart is the sole source of financial information."],
    legal: ["A fictional financial experience.", "Lattice Bank is not a bank or financial institution. No accounts, deposits, insurance, payments, loans or advice are offered. All rates, fees, eligibility and product terms are illustrative examples. Original HTML/CSS interface artwork and SVG mark; no third-party imagery. Real insurance statements require institution-specific approved disclosures."],
    journal: ["Notes on clarity.", "Note 01: A balance should not hide tomorrow's commitments. Note 02: A rate is incomplete without its conditions and date. No operating social accounts exist for this fictional brand."]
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
    document.title = `Lattice Bank — ${name === "home" ? "Money, made legible." : name}`;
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
renderTransactions();
openingSummary();
searchHelp();
route();
