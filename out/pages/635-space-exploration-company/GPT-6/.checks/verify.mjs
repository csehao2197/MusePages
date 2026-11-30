export async function verify(page, assert)
{
    await page.locator('[data-part="reuse"]').click();
    assert.match(await page.locator("#part-copy").innerText(), /No landing/);
    await page.locator("#orbit-step").click();
    assert.match(await page.locator("#orbit-status").innerText(), /45°/);
    await page.locator("#orbit-play").click();
    assert.match(await page.locator("#orbit-status").innerText(), /static step/);
    await page.evaluate(() => location.hash = "missions");
    await page.locator("#mission-filter").selectOption("concept");
    assert.equal(await page.locator(".mission-row").count(), 2);
    await page.locator("#reset-missions").click();
    assert.equal(await page.locator(".mission-row").count(), 4);
    await page.evaluate(() => location.hash = "inquiry");
    await page.locator("#service").selectOption("lunar");
    await page.locator('[name="requirement"]').fill("351");
    await page.locator('[name="organization"]').fill("Example Lab");
    await page.locator('[name="email"]').fill("partner@example.com");
    await page.locator('#inquiry-form input[type="checkbox"]').check();
    await page.locator("#inquiry-form > button").click();
    assert.equal(await page.locator("#review").evaluate((dialog) => dialog.open), false);
    await page.locator('[name="requirement"]').fill("250");
    await page.locator("#inquiry-form > button").click();
    assert.match(await page.locator("#review-copy").innerText(), /250 kg/);
    await page.keyboard.press("Escape");
    await page.locator("#service").selectOption("data");
    assert.equal(await page.locator('[name="requirement"]').inputValue(), "Coastal change");
    await page.evaluate(() => location.hash = "careers");
    await page.locator("#job-filter").selectOption("Research");
    assert.equal(await page.locator(".job").count(), 1);
    await page.evaluate(() => location.hash = "company");
    const download = page.waitForEvent("download");
    await page.locator("#press").click();
    assert.equal((await download).suggestedFilename(), "peregrine-concept-brief.txt");
    await page.evaluate(() => location.hash = "home");
    return 10;
}
