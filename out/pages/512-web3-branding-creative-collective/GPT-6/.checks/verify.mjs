export async function verify(page, assert, viewport)
{
    assert.equal(await page.locator("h1").innerText(), "creative\nstudio");
    const video = page.locator("video");
    assert(await video.evaluate((v) => v.autoplay && v.muted && v.loop && v.playsInline));
    await page.waitForFunction(() => document.querySelector("video").readyState >= 2);
    assert.equal(await page.locator(".stat").count(), 2);
    assert.equal(await page.locator(".value").allTextContents().then((a) => a.join(",")), "80%,92%");
    assert.equal(await page.locator(".nav svg").count(), 3);
    assert.equal(await page.locator(".links").isVisible(), viewport.width >= 640);
    await page.getByRole("button", { name: "Reservations", exact: true }).hover();
    await page.waitForFunction(() => getComputedStyle(document.querySelector(".reserve")).backgroundColor === "rgb(255, 255, 255)");
    assert.equal(await page.locator(".reserve").evaluate((e) => getComputedStyle(e).backgroundColor), "rgb(255, 255, 255)");
    await page.getByRole("button", { name: "begin now", exact: true }).scrollIntoViewIfNeeded();
    assert(await page.locator(".begin").isVisible());
    assert.equal(await page.locator("script").count(), 0);
    return 10;
}
