import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs/promises";

const mapping = new Function("return (" + (await fs.readFile(new URL("../fluent-map.js", import.meta.url), "utf8"))
    .replace("export const mapping =", "").trim().replace(/;$/, "") + ");")();

const checks = path.dirname(fileURLToPath(import.meta.url));
export async function verifyFluent(page, assert, viewport)
{
    let count = 0;
    const equal = (actual, expected) => { assert.equal(actual, expected); count++; };
    const truth = (value) => { assert(value); count++; };
    const style = (selector, property) => page.locator(selector).first().evaluate((element, property) =>
        getComputedStyle(element).getPropertyValue(property), property);
    const navigate = async (hash) =>
    {
        await page.evaluate((hash) => { location.hash = hash; }, hash);
        await page.waitForTimeout(60);
    };
    await navigate(mapping.home);
    const primary = page.locator(mapping.primary).first();
    await primary.waitFor({ state: "visible" });
    truth(await page.locator('[data-fluent-material="acrylic"]').count() > 0);
    truth(await page.locator('[data-fluent-material="acrylic"]').evaluateAll((elements, permitted) =>
        elements.every((element) => permitted.some((selector) => element.matches(selector))), mapping.acrylic));
    const homeOverlay = page.locator('[data-fluent-material="acrylic"]:visible').first();
    truth((await homeOverlay.evaluate((element) => getComputedStyle(element).backdropFilter)).includes("blur"));
    await primary.hover();
    equal(await page.locator("[data-reveal-active]").count(), 0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.mouse.move(0, 0);
    await primary.hover();
    await page.waitForFunction(() => document.querySelector("[data-reveal-active]"));
    const control = page.locator("[data-reveal-active]");
    equal(await control.count(), 1);
    truth(await control.evaluate((element) =>
    {
        const rect = element.getBoundingClientRect();
        const x = parseFloat(element.style.getPropertyValue("--reveal-x"));
        const y = parseFloat(element.style.getPropertyValue("--reveal-y"));
        return x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;
    }));
    truth((await control.evaluate((element) => getComputedStyle(element).backgroundImage)).includes("radial-gradient"));
    await page.mouse.move(1, 1);
    await page.waitForFunction(() => !document.querySelector("[data-reveal-active]"));
    equal(await page.locator("[data-reveal-active]").count(), 0);
    await primary.hover();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(() => !document.querySelector("[data-reveal-active]"));
    equal(await style(mapping.primary, "background-image"), "none");
    await page.keyboard.press("Tab");
    await primary.evaluate((element) => element.focus());
    truth((await style(mapping.primary, "outline-style")) !== "none");
    if (mapping.selected && await page.locator(mapping.selected).count())
    {
        truth((await style(mapping.selected, "box-shadow")) !== "none");
    }
    await navigate(mapping.overlayRoute);
    await page.locator(mapping.overlay).first().waitFor({ state: "visible" });
    await page.locator(mapping.overlay).first().scrollIntoViewIfNeeded();
    truth((await style(mapping.overlay, "backdrop-filter")).includes("blur"));
    if (viewport.width === 1200)
    {
        await page.screenshot({ path: path.join(checks, "fluent-overlay.png") });
    }
    const dialog = page.locator(mapping.dialog).first();
    if (mapping.dialogMaterial === "acrylic")
    {
        await navigate(mapping.solidRoute);
        await page.locator(mapping.solidSample).scrollIntoViewIfNeeded();
        equal(await style(mapping.solidSample, "backdrop-filter"), "none");
        truth((await style(mapping.solidSample, "background-color")).startsWith("rgb("));
        if (viewport.width === 1200)
            await page.screenshot({ path: path.join(checks, "fluent-solid.png") });
        await navigate(mapping.overlayRoute);
    }
    await dialog.evaluate((element) => { if (!element.open) element.showModal(); });
    if (mapping.dialogMaterial === "acrylic")
        truth((await style(mapping.dialog, "backdrop-filter")).includes("blur"));
    else
    {
        equal(await style(mapping.dialog, "backdrop-filter"), "none");
        truth(await dialog.evaluate((element) =>
        {
            const color = getComputedStyle(element).backgroundColor;
            return color.startsWith("rgb(") || color.endsWith(", 1)");
        }));
    }
    equal(await style(mapping.dialog, "animation-name"), "none");
    if (viewport.width === 1200)
    {
        await page.screenshot({ path: path.join(checks, mapping.dialogMaterial === "acrylic" ? "fluent-drawer.png" : "fluent-solid.png") });
    }
    await page.keyboard.press("Escape");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await dialog.evaluate((element) => element.showModal());
    truth((await style(mapping.dialog, "animation-name")) !== "none");
    await page.keyboard.press("Escape");
    await page.emulateMedia({ reducedMotion: "reduce", contrast: "more" });
    equal(await style(mapping.overlay, "backdrop-filter"), "none");
    truth(await page.locator(mapping.overlay).first().evaluate((element) => getComputedStyle(element).backgroundColor.startsWith("rgb(")));
    await page.emulateMedia({ contrast: "no-preference", forcedColors: "active" });
    equal(await style(mapping.overlay, "backdrop-filter"), "none");
    await page.emulateMedia({ forcedColors: "none", media: "print" });
    equal(await style(mapping.overlay, "backdrop-filter"), "none");
    await page.emulateMedia({ media: "screen", reducedMotion: "reduce" });
    if (viewport.width === 1200)
    {
        const context = await page.context().browser().newContext({ viewport, hasTouch: true, isMobile: true });
        try
        {
            const touch = await context.newPage();
            await touch.goto(page.url().split("#")[0] + mapping.home, { waitUntil: "networkidle" });
            await touch.locator(mapping.primary).first().dispatchEvent("pointermove",
                { pointerType: "touch", clientX: 60, clientY: 400 });
            equal(await touch.locator("[data-reveal-active]").count(), 0);
        }
        finally
        {
            await context.close();
        }
    }
    await navigate(mapping.home);
    truth(await page.locator("#season-copy").evaluate((element) =>
    {
        const luminance = (color) =>
        {
            const channels = color.match(/[\d.]+/g).slice(0, 3).map(Number).map((value) =>
            {
                const channel = value / 255;
                return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
            });
            return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
        };
        const foreground = luminance(getComputedStyle(element).color);
        const background = luminance(getComputedStyle(element.closest(".season-control")).backgroundColor);
        return (Math.max(foreground, background) + .05) / (Math.min(foreground, background) + .05) >= 4.5;
    }));
    await navigate("#room");
    truth((await page.locator(".room-facts").textContent()).includes("32 sq m"));
    truth(await style(".room-facts", "backdrop-filter") !== "none");
    equal(await style('[data-route="room"] .panel', "backdrop-filter"), "none");
    equal(await style("#reservation-form", "backdrop-filter"), "none");
    equal(await style("#experience-dialog", "backdrop-filter"), "none");
    await page.locator(".room-facts").scrollIntoViewIfNeeded();
    if (viewport.width === 1200)
        await page.screenshot({ path: path.join(checks, "fluent-room.png") });
    await navigate(mapping.home);
    return count;
}
