export async function verify(page, assert)
{
    await page.locator("#reuse-slider").fill("80");
    await page.locator("#reuse-slider").dispatchEvent("input");
    assert.match(await page.locator("#reuse-caption").innerText(), /80%/);
    await page.evaluate(() => location.hash = "projects");
    await page.locator("#type").selectOption("Housing");
    assert.match(page.url(), /type=Housing/);
    assert.equal(await page.locator("#project-list .project-card").count(), 1);
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(await page.locator("#type").inputValue(), "Housing");
    await page.locator("#place").selectOption("Manchester");
    assert.match(await page.locator("#project-count").innerText(), /No matching/);
    await page.locator("#clear").click();
    assert.equal(await page.locator("#project-list .project-card").count(), 3);
    await page.evaluate(() => location.hash = "case");
    await page.locator('[data-plan="section"]').click();
    assert.match(await page.locator("#drawing-caption").innerText(), /Long section/);
    await page.evaluate(() => location.hash = "practice");
    await page.locator("#people-filter").selectOption("Urban research");
    assert.equal(await page.locator(".person").count(), 1);
    await page.evaluate(() => location.hash = "journal");
    await page.locator("#journal-search").fill("no-such-essay");
    assert.match(await page.locator("#journal-count").innerText(), /No matches/);
    await page.evaluate(() => location.hash = "contact");
    await page.locator('[name="type"]').selectOption("Adaptive reuse");
    await page.locator('[name="organization"]').fill("Example Civic Trust");
    await page.locator('[name="name"]').fill("Alex Example");
    await page.locator('[name="email"]').fill("alex@example.com");
    await page.locator('#inquiry input[type="checkbox"]').check();
    await page.locator("#inquiry .button").click();
    assert.match(await page.locator("#inquiry-status").innerText(), /Adaptive reuse.*No inquiry was sent/);
    await page.evaluate(() => location.hash = "home");
    return 10;
}
