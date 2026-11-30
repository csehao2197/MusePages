export async function verify(page, assert)
{
    await page.locator("#search-form .button").click();
    assert.match(await page.locator("#search-status").innerText(), /Enter Seattle/);
    await page.locator("#location").fill("Atlantis");
    await page.locator("#search-form .button").click();
    await page.waitForFunction(() => document.querySelector("#search-status").textContent.includes("No match"));
    await page.locator("#geolocation").click();
    assert.match(await page.locator("#search-status").innerText(), /Permission-denied/);
    await page.locator("#location").fill("Denver");
    await page.locator("#search-form .button").click();
    await page.locator("[data-place='Denver']").click();
    assert.match(await page.locator("#place-label").innerText(), /DENVER/);
    await page.locator("#save-place").click();
    await page.locator("#units").click();
    assert.equal(await page.locator("#temperature").innerText(), "7°C");
    await page.evaluate(() => location.hash = "places");
    await page.locator("#event").selectOption("wind");
    await page.locator("#threshold").fill("25");
    await page.locator("#alert-form .button").click();
    assert.match(await page.locator("#alert-list").innerText(), /Denver.*wind 25 mph/);
    await page.reload({ waitUntil: "networkidle" });
    assert.match(await page.locator("#alert-list").innerText(), /wind 25 mph/);
    await page.evaluate(() => location.hash = "map");
    await page.locator("#layer").selectOption("wind");
    await page.locator("#next-frame").click();
    assert.match(await page.locator("#frame-description").innerText(), /12:10.*WIND/);
    await page.locator("#reset-frame").click();
    assert.match(await page.locator("#frame-description").innerText(), /12:00/);
    await page.evaluate(() => location.hash = "places");
    await page.locator("#reset-settings").click();
    assert.match(await page.locator("#alert-list").innerText(), /No alert rules/);
    await page.evaluate(() => location.hash = "home");
    return 10;
}
