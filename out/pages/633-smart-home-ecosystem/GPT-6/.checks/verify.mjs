export async function verify(page, assert)
{
    await page.locator("#time").fill("2");
    await page.locator("#time").dispatchEvent("input");
    assert.match(await page.locator("#ambience").innerText(), /67°F.*closed/);
    await page.locator("#cost").fill("200");
    await page.locator("#months").fill("12");
    await page.locator("#energy button").click();
    assert.match(await page.locator("#energy-result").innerText(), /\$192/);
    await page.evaluate(() => location.hash = "products");
    await page.locator("#search").fill("not-a-device");
    assert.match(await page.locator("#count").innerText(), /No matches/);
    await page.locator("#clear").click();
    assert.equal(await page.locator(".device").count(), 5);
    await page.evaluate(() => location.hash = "planner");
    await page.locator("#plan > button").click();
    assert.match(await page.locator("#plan-message").innerText(), /at least one/);
    await page.locator('[name="device"][value="halo"]').check();
    await page.locator('[name="device"][value="roomtone"]').check();
    await page.locator("#plan > button").click();
    assert.equal(await page.locator("#plan-total").innerText(), "$467");
    await page.locator("#review").click();
    assert.match(await page.locator("#cart-lines").innerText(), /Halo, Roomtone/);
    await page.keyboard.press("Escape");
    await page.evaluate(() => location.hash = "privacy");
    await page.locator('[data-data="remote"]').click();
    assert.match(await page.locator("#data-location").innerText(), /OPTIONAL/);
    await page.evaluate(() => location.hash = "setup");
    for (let i = 0; i < 3; i++)
    {
        await page.locator("#setup-next").click();
    }
    assert.match(await page.locator("#setup-status").innerText(), /Setup complete/);
    await page.locator("#setup-reset").click();
    assert.match(await page.locator("#setup-status").innerText(), /Step 1/);
    await page.locator('[name="type"]').selectOption("HVAC professional");
    await page.locator('[name="name"]').fill("Alex Example");
    await page.locator('[name="email"]').fill("alex@example.com");
    await page.locator("#consultation button").click();
    assert.match(await page.locator("#consult-status").innerText(), /No appointment/);
    await page.evaluate(() => location.hash = "home");
    return 11;
}
