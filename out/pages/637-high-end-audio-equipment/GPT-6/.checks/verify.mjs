export async function verify(page, assert)
{
    await page.locator("#profile").selectOption("intimate");
    assert.match(await page.locator("#profile-copy").innerText(), /No audio/);
    await page.evaluate(() => location.hash = "m1");
    await page.locator("#finish").selectOption("walnut");
    assert.equal(await page.locator("#detail-price").innerText(), "$1,390");
    await page.evaluate(() => location.hash = "builder");
    assert.match(await page.locator("#compatibility").innerText(), /needs a headphone output/);
    await page.locator("#amp").check();
    assert.equal(await page.locator("#system-total").innerText(), "$1,980");
    await page.locator("#system").selectOption("column");
    assert.match(await page.locator("#compatibility").innerText(), /cannot power speakers/);
    await page.locator("#amp").uncheck();
    await page.locator("#builder-finish").selectOption("walnut");
    await page.locator("#source").selectOption("sourceone");
    assert.equal(await page.locator("#system-total").innerText(), "$4,890");
    await page.locator("#builder > .button").click();
    assert.match(await page.locator("#cart-lines").innerText(), /Column 7.*Walnut/s);
    await page.locator("#checkout-link").click();
    await page.locator('[name="name"]').fill("Alex Example");
    await page.locator('[name="email"]').fill("alex@example.com");
    await page.locator('#checkout input[type="checkbox"]').check();
    await page.locator("#checkout .button").click();
    assert.match(await page.locator("#checkout-status").innerText(), /No order, charge/);
    await page.evaluate(() => location.hash = "measurements");
    await page.locator("#frequency").selectOption("2000");
    assert.match(await page.locator("#frequency-detail").innerText(), /\+1.5 dB/);
    await page.evaluate(() => location.hash = "support");
    await page.locator("#support-search").fill("no-such-manual");
    assert.match(await page.locator("#support-count").innerText(), /No matches/);
    await page.locator("#dealer-region").selectOption("Europe");
    assert.match(await page.locator("#dealers").innerText(), /Copenhagen/);
    await page.locator("#cart-open").click();
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("#cart").evaluate((dialog) => dialog.open), false);
    await page.evaluate(() => location.hash = "home");
    return 12;
}
