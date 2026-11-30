export function enableReveal()
{
    const preference = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const controls = ".button, .segmented button, .quantity button, .menu-button, .close";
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
    preference.addEventListener("change", clear);
    document.addEventListener("pointermove", (event) =>
    {
        if (!preference.matches || !["mouse", "pen"].includes(event.pointerType))
        {
            clear();
            return;
        }
        const next = event.target.closest(controls);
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
}
