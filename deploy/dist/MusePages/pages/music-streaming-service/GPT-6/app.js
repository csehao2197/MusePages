/** @typedef {{id:string,title:string,artist:string,image:string,mood:string,place:string,era:string,texture:string,year:number}} Album */
/** @type {Album[]} */
const albums =
[
    { id: "tide", title: "Tidal Rooms", artist: "Mara Sol", image: "tide.svg", mood: "Reflective", place: "Coast", era: "2020s", texture: "Hybrid", year: 2026 },
    { id: "blue", title: "Blue Hour Lines", artist: "Niko Vale", image: "blue.svg", mood: "Restless", place: "City", era: "2020s", texture: "Electronic", year: 2025 },
    { id: "grain", title: "Grain & Breath", artist: "Aster Choir", image: "grain.svg", mood: "Warm", place: "Studio", era: "2010s", texture: "Acoustic", year: 2018 },
    { id: "field", title: "Open Field", artist: "Low Meadow", image: "field.svg", mood: "Reflective", place: "Coast", era: "2020s", texture: "Acoustic", year: 2024 }
];
/** @typedef {{id:string,title:string,album:string,duration:number,context:string}} Track */
/** @type {Track[]} */
const tracks =
[
    { id: "window", title: "Window Seat", album: "tide", duration: 252, context: "Movement I / a pulse imagined from a passing train." },
    { id: "current", title: "Still Current", album: "tide", duration: 228, context: "Movement II / space opens around a close piano melody." },
    { id: "lamp", title: "Last Lamp", album: "tide", duration: 285, context: "Movement III / the instruments recede, leaving the room." },
    { id: "blue-one", title: "Blue Hour Lines", album: "blue", duration: 240, context: "Album sampler / fictional electronic city study." },
    { id: "grain-one", title: "Grain & Breath", album: "grain", duration: 210, context: "Album sampler / fictional unaccompanied vocal study." },
    { id: "field-one", title: "Open Field", album: "field", duration: 270, context: "Album sampler / fictional acoustic coastal study." }
];
const plans =
[
    { id: "individual", title: "Individual Lossless", price: 11, profiles: 1, description: "A whole world of records, and a library of your own." },
    { id: "duo", title: "Duo", price: 16, profiles: 2, description: "Two independent libraries for two people at one address." },
    { id: "household", title: "Household", price: 21, profiles: 6, description: "Up to six separate profiles for one household." }
];
const $ = (selector) => document.querySelector(selector);
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
let preferences = { saved: [], playlist: [], quality: "high", reduced: false };
try
{
    const stored = JSON.parse(localStorage.getItem("echoform-preferences") || "{}");
    preferences.saved = Array.isArray(stored.saved) ? stored.saved.filter((id) => albums.some((album) => album.id === id)) : [];
    preferences.playlist = Array.isArray(stored.playlist) ? stored.playlist.filter((id) => albums.some((album) => album.id === id)) : [];
    preferences.quality = ["efficient", "high", "lossless"].includes(stored.quality) ? stored.quality : "high";
    preferences.reduced = Boolean(stored.reduced);
}
catch {}
function persist()
{
    try
    {
        localStorage.setItem("echoform-preferences", JSON.stringify(preferences));
    }
    catch
    {
        $("#storage-status").textContent = "Local storage unavailable. Preferences remain active for this visit.";
    }
}
let queue = ["window", "current", "lamp"];
let currentId = "window";
let position = 0;
let playing = false;
let volume = 70;
const current = () => tracks.find((track) => track.id === currentId);
function albumCard(album, reason = "")
{
    return `<article class="album-card"><img src="${album.image}" width="600" height="600" alt="Original abstract artwork for ${album.title}" loading="lazy"><h3>${album.title}</h3><p>${album.artist} · ${album.year}</p><p>${reason || `${album.texture} / ${album.place}`}</p>${album.id === "tide" ? '<a href="#album">Read the album notes →</a>' : `<p>Fictional album sampler · ${album.mood}</p>`}<button class="play-album" data-id="${album.id}">▷ Play silent sampler</button><button class="save-album" data-id="${album.id}" aria-pressed="${preferences.saved.includes(album.id)}">${preferences.saved.includes(album.id) ? "Saved ✓ · Remove" : "Save album"}</button><button class="playlist-add" data-id="${album.id}" aria-pressed="${preferences.playlist.includes(album.id)}">${preferences.playlist.includes(album.id) ? "In Late light ✓ · Remove" : "Add to Late light"}</button></article>`;
}
function renderLibrary()
{
    $("#library-count").textContent = String(preferences.saved.length);
    $("#saved-albums").innerHTML = preferences.saved.length ? albums.filter((album) => preferences.saved.includes(album.id)).map((album) => albumCard(album)).join("") : "<p>Your shelves are open. Save an album from Discover to return to it here.</p>";
    $("#playlist-albums").innerHTML = preferences.playlist.length ? albums.filter((album) => preferences.playlist.includes(album.id)).map((album) => albumCard(album)).join("") : "<p>Late light is empty. Choose Add to Late light on any album.</p>";
    document.querySelectorAll(".save-album").forEach((button) =>
    {
        const selected = preferences.saved.includes(button.dataset.id);
        button.textContent = selected ? "Saved ✓ · Remove" : "Save album";
        button.setAttribute("aria-pressed", String(selected));
    });
    document.querySelectorAll(".playlist-add").forEach((button) =>
    {
        const selected = preferences.playlist.includes(button.dataset.id);
        button.textContent = selected ? "In Late light ✓ · Remove" : "Add to Late light";
        button.setAttribute("aria-pressed", String(selected));
    });
}
function renderBrowse()
{
    const filters = Object.fromEntries(new FormData($("#mixer")));
    const search = filters.search.trim().toLowerCase();
    const matches = albums.filter((album) => (!search || `${album.title} ${album.artist} ${tracks.filter((track) => track.album === album.id).map((track) => track.title).join(" ")}`.toLowerCase().includes(search)) && ["mood", "place", "era", "texture"].every((key) => !filters[key] || filters[key] === album[key]));
    $("#mixer-status").textContent = `${matches.length} ${matches.length === 1 ? "album" : "albums"} match your direction.`;
    $("#browse-albums").innerHTML = matches.length ? matches.map((album) => albumCard(album, `Why it fits: ${["mood", "place", "era", "texture"].filter((key) => filters[key]).map((key) => `${key}: ${album[key]}`).join(" · ") || "an editorial starting point"}.`)).join("") : "<p>No albums match this combination. Try fewer directions or Reset mixer. We do not invent results to keep you scrolling.</p>";
    renderLibrary();
}
function renderQueue()
{
    $("#queue-count").textContent = String(queue.length);
    $("#queue-items").innerHTML = queue.length ? queue.map((id) =>
    {
        const track = tracks.find((item) => item.id === id);
        return `<div class="queue-row"><button data-track="${id}" ${id === currentId ? 'aria-current="true"' : ""}>${id === currentId ? "Current: " : ""}${track.title} · ${clock(track.duration)}</button><button class="queue-remove" data-remove="${id}" aria-label="Remove ${track.title} from queue">Remove</button></div>`;
    }).join("") : "<p>The queue is empty. Restore The Evening Edit to begin again.</p>";
}
function renderPlayer()
{
    const track = current();
    const album = albums.find((item) => item.id === track.album);
    $("#now-art").src = album.image;
    $("#now-art").alt = `Original ${album.title} artwork`;
    $("#now-title").textContent = track.title;
    $("#now-artist").textContent = `${album.artist} / ${album.title}`;
    $("#now-context").textContent = track.context;
    $(".now").style.setProperty("--accent", { tide: "#ffb29c", blue: "#abbfff", grain: "#e5d29a", field: "#b4d7b3" }[album.id]);
    const materialTint = { tide: "#34232d", blue: "#252b3e", grain: "#343028", field: "#26352e" }[album.id];
    document.body.style.setProperty("--fluent-acrylic", materialTint + "df");
    document.body.style.setProperty("--fluent-opaque", materialTint);
    $("#seek").max = String(track.duration);
    $("#seek").value = String(position);
    $("#elapsed").textContent = clock(position);
    $("#duration").textContent = clock(track.duration);
    $("#play").textContent = playing ? "Ⅱ Pause" : "▷ Play";
    $("#play").setAttribute("aria-label", playing ? "Pause silent demo" : "Play silent demo");
    $("#transport-state").textContent = `${playing ? "Playing" : "Paused"} · Silent demo · ${queue.length ? `${queue.indexOf(currentId) + 1} of ${queue.length}` : "Queue empty"}`;
    $("#previous").disabled = queue.indexOf(currentId) <= 0;
    $("#next").disabled = queue.indexOf(currentId) < 0 || queue.indexOf(currentId) >= queue.length - 1;
    $("#play").disabled = !queue.length;
    renderQueue();
}
function loadTrack(id, play = true)
{
    currentId = id;
    position = 0;
    playing = play;
    renderPlayer();
}
function step(direction)
{
    const next = queue[queue.indexOf(currentId) + direction];
    if (next)
    {
        loadTrack(next, playing);
    }
}
function startSession(play = true)
{
    queue = ["window", "current", "lamp"];
    loadTrack("window", play);
}
setInterval(() =>
{
    if (!playing)
    {
        return;
    }
    position = Math.min(position + 1, current().duration);
    if (position === current().duration)
    {
        const nextId = queue[queue.indexOf(currentId) + 1];
        if (nextId)
        {
            loadTrack(nextId);
            return;
        }
        playing = false;
    }
    renderPlayer();
}, 1000);
document.addEventListener("click", (event) =>
{
    const save = event.target.closest(".save-album");
    const playlist = event.target.closest(".playlist-add");
    if (save || playlist)
    {
        const button = save || playlist;
        const key = save ? "saved" : "playlist";
        preferences[key] = preferences[key].includes(button.dataset.id) ? preferences[key].filter((id) => id !== button.dataset.id) : [...preferences[key], button.dataset.id];
        persist();
        renderLibrary();
    }
    if (event.target.closest(".play-session"))
    {
        startSession();
        location.hash = "now";
    }
    const album = event.target.closest(".play-album");
    if (album)
    {
        queue = tracks.filter((track) => track.album === album.dataset.id).map((track) => track.id);
        loadTrack(queue[0]);
        location.hash = "now";
    }
    const trackButton = event.target.closest("[data-track]");
    if (trackButton)
    {
        if (!queue.includes(trackButton.dataset.track))
        {
            queue.push(trackButton.dataset.track);
        }
        loadTrack(trackButton.dataset.track);
    }
    const remove = event.target.closest("[data-remove]");
    if (remove)
    {
        const removedIndex = queue.indexOf(remove.dataset.remove);
        queue = queue.filter((id) => id !== remove.dataset.remove);
        if (currentId === remove.dataset.remove)
        {
            if (queue.length)
            {
                loadTrack(queue[Math.min(removedIndex, queue.length - 1)], false);
            }
            else
            {
                position = 0;
                playing = false;
            }
        }
        renderPlayer();
        $("#queue-reset").focus();
    }
    if (event.target.closest(".close"))
    {
        event.target.closest("dialog").close();
    }
    const plan = event.target.closest("[data-plan]");
    if (plan)
    {
        $("#trial-plan").value = plan.dataset.plan;
        location.hash = "trial";
    }
});
$("#play").addEventListener("click", () =>
{
    if (position >= current().duration)
    {
        position = 0;
    }
    playing = !playing;
    renderPlayer();
});
$("#previous").addEventListener("click", () => step(-1));
$("#next").addEventListener("click", () => step(1));
$("#seek").addEventListener("input", (event) =>
{
    position = +event.target.value;
    renderPlayer();
});
$("#volume").addEventListener("input", (event) =>
{
    volume = +event.target.value;
    $("#volume-value").textContent = `${volume}%`;
});
$("#queue-open").addEventListener("click", () => $("#queue-dialog").showModal());
$("#queue-reset").addEventListener("click", () => startSession(false));
document.addEventListener("keydown", (event) =>
{
    if (location.hash !== "#now" || event.target.closest("input, select, textarea, button, a, dialog") || event.ctrlKey || event.metaKey || event.altKey)
    {
        return;
    }
    if (event.code === "Space")
    {
        event.preventDefault();
        $("#play").click();
    }
    if (event.key === "ArrowRight" || event.key === "ArrowLeft")
    {
        event.preventDefault();
        position = Math.max(0, Math.min(current().duration, position + (event.key === "ArrowRight" ? 10 : -10)));
        renderPlayer();
    }
    if (event.key.toLowerCase() === "n")
    {
        step(1);
    }
    if (event.key.toLowerCase() === "p")
    {
        step(-1);
    }
});
$("#mixer").addEventListener("input", renderBrowse);
$("#mixer").addEventListener("submit", (event) => event.preventDefault());
$("#mixer").addEventListener("reset", () => setTimeout(renderBrowse));
function renderQuality()
{
    const effective = preferences.reduced ? "efficient" : preferences.quality;
    document.body.dataset.reducedData = String(preferences.reduced);
    $("#quality-form").elements.quality.value = preferences.quality;
    $("#quality-form").elements.reduced.checked = preferences.reduced;
    $("#quality-state").textContent = `Effective preference: ${effective}. Estimated ${({ efficient: 60, high: 150, lossless: 700 })[effective]} MB/hour. ${preferences.reduced ? "Reduced-data override is on." : "Reduced-data override is off."} Silent demo uses no audio data.`;
}
$("#quality-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    preferences.quality = event.target.elements.quality.value;
    preferences.reduced = event.target.elements.reduced.checked;
    persist();
    renderQuality();
});
$("#reset-preferences").addEventListener("click", () =>
{
    preferences = { saved: [], playlist: [], quality: "high", reduced: false };
    persist();
    renderLibrary();
    renderQuality();
    $("#storage-status").textContent = "Library, playlist and listening preferences reset.";
});
$("#trial-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const plan = plans.find((item) => item.id === $("#trial-plan").value);
    $("#trial-summary").textContent = `${plan.title}: fictional 30-day trial, then $${plan.price}/month for ${plan.profiles} profile${plan.profiles > 1 ? "s" : ""}. Cancel before renewal, no fee. First mood: ${event.target.elements.mood.value}.`;
    $("#trial-dialog").showModal();
});
$("#confirm-trial").addEventListener("click", () =>
{
    $("#trial-dialog").close();
    startSession(false);
    $("#trial-success").hidden = false;
    $("#trial-success").scrollIntoView({ block: "center" });
});
$("#edit-trial").addEventListener("click", () =>
{
    $("#trial-success").hidden = true;
    $("#trial-plan").focus();
});
$("#artist-form").addEventListener("submit", (event) =>
{
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.target));
    $("#artist-result").textContent = `${values.artist}. Brief focus: ${values.focus}. Include a source description, verified collaborator credits and a 150-word process note. Local preview only; no pitch submitted or editorial placement promised.`;
});
$("#home-albums").innerHTML = albums.map((album) => albumCard(album)).join("");
$("#track-list").innerHTML = tracks.filter((track) => track.album === "tide").map((track, index) => `<div class="track"><span>0${index + 1}</span><div><strong>${track.title}</strong><p>${track.context}</p></div><button data-track="${track.id}" aria-label="Play ${track.title} silent demo">${clock(track.duration)} ▷</button></div>`).join("");
$("#plans").innerHTML = plans.map((plan) => `<article class="panel"><p class="eyebrow">${plan.profiles} ${plan.profiles === 1 ? "PROFILE" : "PROFILES"}</p><h3>${plan.title}</h3><p>${plan.description}</p><p class="price">$${plan.price}<span> / month, USD</span></p><p>${plan.profiles} concurrent stream${plan.profiles > 1 ? "s" : ""}. Lossless included. 30-day fictional trial, then monthly renewal. Cancel any time before renewal.</p><button data-plan="${plan.id}">Preview ${plan.title} ↗</button></article>`).join("");
const faqs =
[
    ["Will this site play real music?", "No. Every track, artist and artwork is fictional. Play, timing, seek, queue and volume are functional silent simulations."],
    ["What happens after the trial?", "Nothing in this demo. The illustrative offer would renew monthly at the selected price after 30 days unless canceled before renewal. No account or payment is collected."],
    ["Does Bluetooth support lossless?", "Not necessarily. Many Bluetooth links re-encode audio. Source, software, device and output chain must all support the chosen format."],
    ["What does reduced-data mode change?", "It overrides the saved quality preference to Efficient. Turning it off restores your chosen quality. These settings never download audio in the prototype."],
    ["How do Duo and Household differ?", "Duo provides two profiles and two concurrent streams. Household provides up to six of each at one household address. Neither changes the fictional catalog."],
    ["Are artist payments guaranteed?", "No financial or payout claims are made. Artist tools are a concept, not a distribution, licensing or revenue agreement."],
    ["How is my library stored?", "Only album IDs and listening preferences remain in local storage. Reset them in Your library. There is no account synchronization."]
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
    document.title = `Echoform — ${{ home: "Listen past the algorithm", browse: "Discovery mixer", album: "Tidal Rooms · Mara Sol", session: "The Evening Edit", now: "Now playing · silent demo", plans: "Plans & audio quality", library: "Your library", trial: "Trial preview", artists: "For artists", policies: "Policies" }[name] || "Page not found"}`;
    window.scrollTo(0, 0);
    $(`[data-route="${name}"] h1`)?.focus({ preventScroll: true });
}
window.addEventListener("hashchange", route);
renderBrowse();
renderPlayer();
renderQuality();
route();
