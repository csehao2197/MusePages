import { mapping } from "./fluent-map.js";

function applyMaterials()
{
    document.body.dataset.fluentMaterial = "mica";
    for (const role of ["solid", "acrylic"])
    {
        for (const selector of mapping[role])
        {
            document.querySelectorAll(selector).forEach((element) =>
            {
                element.dataset.fluentMaterial = role;
            });
        }
    }
    document.querySelectorAll(mapping.icons).forEach((element) =>
    {
        if (element.querySelector(".fluent-icon")) return;
        const icon = document.createElement("span");
        icon.className = "fluent-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.style.setProperty("--fluent-icon-source", 'url("lucide-menu.svg")');
        element.prepend(icon);
    });
}

function enableReveal()
{
    const motion = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const contrast = matchMedia("(prefers-contrast: more)");
    const forced = matchMedia("(forced-colors: active)");
    let target;
    let point;
    let frame;
    function clear()
    {
        if (frame) cancelAnimationFrame(frame);
        frame = null;
        if (target)
        {
            target.removeAttribute("data-reveal-active");
            target.style.removeProperty("--reveal-x");
            target.style.removeProperty("--reveal-y");
        }
        target = null;
    }
    for (const preference of [motion, contrast, forced]) preference.addEventListener("change", clear);
    new MutationObserver(clear).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("pointermove", (event) =>
    {
        if (!motion.matches || contrast.matches || forced.matches || document.body.classList.contains("high-contrast") || !["mouse", "pen"].includes(event.pointerType))
        {
            clear();
            return;
        }
        const next = event.target.closest("button, a.button");
        if (!next || next.matches(":disabled, [aria-disabled='true']"))
        {
            clear();
            return;
        }
        if (target !== next) clear();
        target = next;
        point = { x: event.clientX, y: event.clientY };
        if (frame) return;
        frame = requestAnimationFrame(() =>
        {
            frame = null;
            if (!target?.isConnected)
            {
                clear();
                return;
            }
            const rect = target.getBoundingClientRect();
            target.style.setProperty("--reveal-x", `${point.x - rect.left}px`);
            target.style.setProperty("--reveal-y", `${point.y - rect.top}px`);
            target.setAttribute("data-reveal-active", "");
        });
    });
    document.addEventListener("pointerout", (event) =>
    {
        if (target && !target.contains(event.relatedTarget)) clear();
    });
    document.addEventListener("pointercancel", clear);
    window.addEventListener("blur", clear);
    window.addEventListener("hashchange", clear);
}

applyMaterials();
new MutationObserver(applyMaterials).observe(document.body, { childList: true, subtree: true });
enableReveal();
