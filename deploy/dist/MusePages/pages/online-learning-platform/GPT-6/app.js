/** @typedef {{id:string,title:string,subject:string,level:string,format:string,weeks:number,hours:number,start:string,date:string,price:number,prerequisite:string,outcome:string,symbol:string}} Course */
/** @type {Course[]} */
const courses =
[
    { id: "design", title: "Product Design Foundations", subject: "Design", level: "Beginner", format: "Path", weeks: 6, hours: 5, start: "01", date: "12 Jan 2027", price: 480, prerequisite: "Basic computer use", outcome: "An annotated library-reservation prototype and decision-led case study.", symbol: "↗" },
    { id: "ai", title: "Practical AI Prototyping", subject: "Technology", level: "Intermediate", format: "Studio", weeks: 4, hours: 6, start: "02", date: "2 Feb 2027", price: 360, prerequisite: "Basic JavaScript and API concepts", outcome: "A bounded prototype with an evaluation plan and documented failure modes.", symbol: "{ }" },
    { id: "writing", title: "Narrative Strategy", subject: "Writing", level: "Beginner", format: "Workshop", weeks: 3, hours: 3, start: "01", date: "19 Jan 2027", price: 240, prerequisite: "A draft or fictional brief", outcome: "A narrative brief, message hierarchy and revised long-form introduction.", symbol: "Aa" },
    { id: "leadership", title: "Leadership Systems", subject: "Business", level: "Intermediate", format: "Cohort", weeks: 5, hours: 4, start: "02", date: "9 Feb 2027", price: 420, prerequisite: "Experience collaborating on a team", outcome: "A decision log, team operating agreement and feedback routine.", symbol: "↔" }
];
const $ = (selector) => document.querySelector(selector);
function courseCard(course)
{
    return `<article class="course-card"><div class="course-symbol ${course.id}" aria-hidden="true">${course.symbol}</div><p class="eyebrow">${course.subject} / ${course.level} / ${course.format}</p><h3>${course.title}</h3><p>${course.outcome}</p><p>${course.weeks} weeks · ${course.hours} hours/week · ${course.date}<br>$${course.price} USD · ${course.prerequisite}</p><a href="#${course.id === "design" ? "course" : "enroll"}" ${course.id !== "design" ? `data-course="${course.id}"` : ""}>${course.id === "design" ? "Explore the full course" : "Explore a cohort selection"} →</a></article>`;
}
$("#home-courses").innerHTML = courses.slice(0, 3).map(courseCard).join("");
function renderCatalog()
{
    const data = Object.fromEntries(new FormData($("#filters")));
    const matches = courses.filter((course) => (!data.search || `${course.title} ${course.subject} ${course.outcome}`.toLowerCase().includes(data.search.trim().toLowerCase())) && ["subject", "level", "format", "start"].every((key) => !data[key] || course[key] === data[key]) && course.weeks <= +data.weeks);
    $("#catalog-status").textContent = `${matches.length} courses match.`;
    $("#catalog-courses").innerHTML = matches.length ? matches.map(courseCard).join("") : "<p>No courses match all criteria. Try fewer filters or Reset filters. No recommended substitutes are silently added.</p>";
    $("#comparison").innerHTML = matches.map((course) => `<tr><th>${course.title}</th><td>${course.weeks} weeks</td><td>${course.hours} hours</td><td>${course.prerequisite}</td><td>$${course.price}</td></tr>`).join("");
}
$("#filters").addEventListener("input", renderCatalog);
$("#filters").addEventListener("submit", (event) => event.preventDefault());
$("#filters").addEventListener("reset", () => setTimeout(renderCatalog));
const syllabus =
[
    ["Ask a better question", "Frame the Common Shelf brief, draft a research plan and identify consent boundaries."],
    ["Understand the journey", "Map the borrowing experience, distinguish observations from assumptions and select a focused problem."],
    ["Make the next step visible", "Sketch reservations, unavailable-book states and a clear path back to browsing. First milestone critique."],
    ["Prototype the edge cases", "Connect the flow, write useful empty states and document what the prototype cannot do."],
    ["Test and revise", "Use a bounded feedback plan, record limitations and revise the most consequential misunderstanding."],
    ["Tell the story of the work", "Assemble an annotated case study with decisions, evidence gaps and next questions. Final critique."]
];
$("#syllabus").innerHTML = syllabus.map(([title, copy], index) => `<details><summary>Week ${index + 1} / ${title}</summary><p>${copy}</p></details>`).join("");
$("#path-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    const course = courses.find((item) => item.id === data.goal);
    const enoughTime = +data.hours >= course.hours;
    const enoughExperience = course.level === "Beginner" || data.experience === "some";
    $("#path-result").hidden = false;
    $("#path-result").innerHTML = enoughTime && enoughExperience ? `<h2>${course.title}</h2><p>Why: this matches your ${course.subject.toLowerCase()} goal, fits your ${data.hours}-hour weekly window (${course.hours} expected) and aligns with your stated experience. Prerequisite: ${course.prerequisite}.</p><p>${course.outcome} ${course.weeks} weeks, $${course.price} USD. No career outcome is guaranteed.</p><a href="#${course.id === "design" ? "course" : "enroll"}" data-course="${course.id}">Inspect the next step →</a>` : `<h2>Make room before committing.</h2><p>${course.title} expects ${course.hours} hours/week and ${course.prerequisite.toLowerCase()}. ${!enoughTime ? `Your ${data.hours}-hour window is below the expected effort.` : ""} ${!enoughExperience ? "This intermediate course assumes relevant practical experience; begin with fundamentals before enrolling." : ""}</p><p>Start with the free design lesson to explore project-based practice. It does not replace the ${course.subject.toLowerCase()} prerequisites.</p><a href="#lesson">Try the free lesson, without enrollment →</a>`;
    $("#path-result").scrollIntoView({ block: "start" });
});
$("#path-form").addEventListener("reset", () => $("#path-result").hidden = true);
const chapters =
[
    { title: "Name the situation", start: 0, text: "A missing result and an unavailable book are different situations. Begin by naming what happened in language the reader can use." },
    { title: "Offer a useful next step", start: 30, text: "An empty state should not be a dead end. Offer a specific next action: broaden a search, return to browsing or join a clearly explained waitlist." },
    { title: "Make the uncertainty visible", start: 60, text: "A waitlist is not a guaranteed reservation date. Explain what you know, what you do not know and how the reader can change their choice." }
];
let elapsed = 0;
let playing = false;
let notes = [];
function renderLesson()
{
    const index = Math.min(2, Math.floor(elapsed / 30));
    $("#caption").textContent = chapters[index].text;
    $("#caption").hidden = !$("#captions").checked;
    $("#lesson-state").textContent = `${playing ? "Playing" : "Paused"} · ${Math.floor(elapsed / 60)}:${String(Math.floor(elapsed % 60)).padStart(2, "0")} / 1:30 · Silent written mock`;
    $("#lesson-play").textContent = playing ? "Pause written lesson" : "Play written lesson";
    $("#lesson-seek").value = String(Math.floor(elapsed));
    document.querySelectorAll("[data-chapter]").forEach((button) => button.setAttribute("aria-pressed", String(+button.dataset.chapter === index)));
}
$("#chapters").innerHTML = chapters.map((chapter, index) => `<button data-chapter="${index}" aria-pressed="${index === 0}">${Math.floor(chapter.start / 60)}:${String(chapter.start % 60).padStart(2, "0")} / ${chapter.title}</button>`).join("");
$("#transcript").innerHTML = chapters.map((chapter) => `<h3>${chapter.title}</h3><p>${chapter.text}</p>`).join("");
$("#chapters").addEventListener("click", (event) =>
{
    const button = event.target.closest("[data-chapter]");
    if (button)
    {
        elapsed = chapters[+button.dataset.chapter].start;
        renderLesson();
    }
});
setInterval(() =>
{
    if (playing && location.hash === "#lesson")
    {
        elapsed = Math.min(90, elapsed + +$("#lesson-speed").value);
        if (elapsed === 90)
        {
            playing = false;
        }
        renderLesson();
    }
}, 1000);
$("#lesson-play").addEventListener("click", () =>
{
    if (elapsed >= 90)
    {
        elapsed = 0;
    }
    playing = !playing;
    renderLesson();
});
$("#lesson-reset").addEventListener("click", () =>
{
    elapsed = 0;
    playing = false;
    renderLesson();
});
$("#lesson-seek").addEventListener("input", (event) =>
{
    elapsed = +event.target.value;
    renderLesson();
});
$("#captions").addEventListener("change", renderLesson);
function renderNotes()
{
    $("#notes").replaceChildren();
    for (const note of notes)
    {
        const element = document.createElement("li");
        element.textContent = `${note.chapter}: ${note.text}`;
        $("#notes").append(element);
    }
}
$("#note-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    notes.push({ chapter: chapters[Math.min(2, Math.floor(elapsed / 30))].title, text: event.target.elements.note.value });
    renderNotes();
});
$("#clear-notes").addEventListener("click", () =>
{
    notes = [];
    renderNotes();
});
$("#complete").addEventListener("change", () => $("#progress-state").textContent = `${$("#complete").checked ? 1 : 0} of 3 sample lessons complete. Completion is a local checkbox, not an assessment or certificate.`);
$("#download-brief").addEventListener("click", () =>
{
    const content = "LANTERN ACADEMY — COMMON SHELF SAMPLE BRIEF\n\nFictional educational exercise. Create a library reservation flow that distinguishes no search matches from a book being unavailable.\n\nDeliver: a problem statement, three linked screens, one empty state, one unavailable state and a short explanation of your choices.\n\nUse fictional book and user data only. Do not collect real identities, borrower histories or confidential information.\n\nCritique: What happened? What can the reader do next? What remains uncertain?\n\nOriginal content by this demonstration. No enrollment, accreditation or career outcome implied.";
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "lantern-common-shelf-sample-brief.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});
const cohortDates =
{
    design: [{ id: "design-jan", label: "12 Jan–23 Feb 2027 · Tuesdays 18:00 UTC" }, { id: "design-mar", label: "9 Mar–20 Apr 2027 · Tuesdays 18:00 UTC" }],
    ai: [{ id: "ai-feb", label: "2 Feb–2 Mar 2027 · Tuesdays 17:00 UTC" }],
    writing: [{ id: "writing-jan", label: "19 Jan–9 Feb 2027 · Tuesdays 16:00 UTC" }],
    leadership: [{ id: "leadership-feb", label: "9 Feb–16 Mar 2027 · Tuesdays 18:00 UTC" }]
};
$("#enroll-course").innerHTML = courses.map((course) => `<option value="${course.id}">${course.title}</option>`).join("");
function updateCohorts()
{
    $("#enroll-cohort").innerHTML = cohortDates[$("#enroll-course").value].map((cohort) => `<option value="${cohort.id}">${cohort.label}</option>`).join("");
    updateSummary();
}
function enrollmentSummary()
{
    const data = Object.fromEntries(new FormData($("#enroll-form")));
    const course = courses.find((item) => item.id === data.course);
    const cohort = cohortDates[course.id].find((item) => item.id === data.cohort);
    return `${course.title}. ${cohort.label}. ${course.hours} hours/week for ${course.weeks} weeks. Prerequisite: ${course.prerequisite}. ${data.plan === "split" ? `2 × $${course.price / 2}, first at enrollment and second at course start` : `$${course.price} once`}. Total $${course.price} USD, taxes excluded. No real charge.`;
}
function updateSummary()
{
    $("#enroll-summary").textContent = enrollmentSummary();
    $("#enroll-error").textContent = "";
    $("#enroll-success").hidden = true;
}
$("#enroll-course").addEventListener("change", updateCohorts);
$("#enroll-form").addEventListener("change", updateSummary);
$("#enroll-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const course = $("#enroll-course").value;
    if (!cohortDates[course].some((cohort) => cohort.id === $("#enroll-cohort").value))
    {
        $("#enroll-error").textContent = "Choose a cohort belonging to the selected course.";
        return;
    }
    if (event.target.elements.payment.value === "declined")
    {
        $("#enroll-error").textContent = "Mock payment declined. No charge was attempted. Keep your choices and switch the mock result to Demo approved to continue.";
        return;
    }
    $("#review-summary").textContent = enrollmentSummary();
    $("#review-dialog").showModal();
});
$("#close-review").addEventListener("click", () => $("#review-dialog").close());
$("#confirm-enrollment").addEventListener("click", () =>
{
    $("#review-dialog").close();
    $("#success-copy").textContent = `Local reference LA-DEMO-026. ${enrollmentSummary()} Nothing was charged, transmitted or reserved. In a real cohort, you would receive access instructions and an accessibility contact before the start.`;
    $("#enroll-success").hidden = false;
    $("#enroll-success").scrollIntoView({ block: "center" });
});
$("#edit-enrollment").addEventListener("click", () =>
{
    $("#enroll-success").hidden = true;
    $("#enroll-course").focus();
});
document.addEventListener("click", (event) =>
{
    const choice = event.target.closest("[data-course]");
    if (choice)
    {
        $("#enroll-course").value = choice.dataset.course;
        updateCohorts();
    }
});
$("#teams-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    $("#team-result").textContent = data.focus === "Discuss a custom learning brief" ? `${data.seats} sample seats. Custom scope requires a separate proposal; no fixed quote or inquiry is created.` : `${data.seats} × $420 = $${(+data.seats * 420).toLocaleString()} USD, taxes excluded. Six-week design cohort plus one kickoff. Local estimate only; no inquiry or contract.`;
});
const faqs =
[
    ["What experience do I need?", "Product Design Foundations requires basic computer use, not a design portfolio. Other courses have explicit prerequisites in the catalog; an AI studio assumes JavaScript and API familiarity."],
    ["How much time should I allow?", "Foundations expects about five hours weekly across six weeks, including a one-hour group critique. Actual effort varies; the path finder warns when your window is below the expected time."],
    ["What if I cannot attend live?", "The fictional support model includes written critique notes and an equivalent asynchronous prompt. Live times are listed in UTC; no real session recording is supplied here."],
    ["What does instructor support include?", "Three milestone critiques plus weekly group critique in Foundations, with a sample two-business-day response target. Not unlimited one-to-one consulting."],
    ["What is the refund policy?", "Illustrative full refund until seven days before start; 50% through the first week; none afterward, subject to statutory rights. This prototype charges nothing."],
    ["Is the certificate accredited?", "No. It records fictional participation and final-project completion only. It is not a degree, licence, accreditation or employment guarantee."],
    ["Will this get me a job?", "No job, salary or promotion is guaranteed. The representative outcome is a documented project and a clearer account of your decisions, dependent on your practice."]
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
    if (name !== "lesson")
    {
        playing = false;
        renderLesson();
    }
    document.title = `Lantern Academy — ${{ home: "Learn deeply. Make visibly.", catalog: "Course catalog", course: "Product Design Foundations", paths: "Learning path finder", lesson: "Classroom preview", people: "Instructors & outcomes", teams: "Teams learning", enroll: "Cohort enrollment preview", policies: "Policies" }[name] || "Page not found"}`;
    window.scrollTo(0, 0);
    $(`[data-route="${name}"] h1`)?.focus({ preventScroll: true });
}
window.addEventListener("hashchange", route);
renderCatalog();
renderLesson();
updateCohorts();
route();
