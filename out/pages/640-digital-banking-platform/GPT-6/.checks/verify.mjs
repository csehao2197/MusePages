export async function verify(page, assert)
{
    await page.evaluate(() => location.hash = "everyday");
    await page.locator('[data-transaction="0"]').selectOption("Work");
    assert.match(await page.locator("#category-totals").innerText(), /Work: \$209/);
    await page.locator("#reset-transactions").click();
    assert.match(await page.locator("#category-totals").innerText(), /Essentials: \$84/);
    await page.evaluate(() => location.hash = "goals");
    await page.locator("#monthly").fill("800");
    await page.locator("#goal .button").click();
    assert.match(await page.locator("#goal-result").innerText(), /6 months/);
    await page.locator("#current").fill("7000");
    await page.locator("#goal .button").click();
    assert.match(await page.locator("#goal-result").innerText(), /already meets/);
    await page.evaluate(() => location.hash = "studio");
    await page.locator("#tax-rate").fill("30");
    await page.locator("#tax-form .button").click();
    assert.match(await page.locator("#tax-result").innerText(), /\$1,200.*\$2,800/);
    await page.evaluate(() => location.hash = "opening");
    await page.locator("#next").click();
    assert.match(await page.locator("#opening-status").innerText(), /Confirm/);
    await page.locator("#account-choice").selectOption("Reserve");
    await page.locator("#understand").check();
    await page.locator("#next").click();
    await page.locator('[name="email"]').fill("alex@not-example.test");
    await page.locator("#opening-step-two .button").click();
    assert.equal(await page.locator('[name="email"]').evaluate((input) => input.validity.patternMismatch), true);
    await page.locator('[name="email"]').fill("alex@example.com");
    await page.locator("#opening-step-two .button").click();
    assert.match(await page.locator("#opening-status").innerText(), /Reserve local preview complete.*No account/);
    await page.evaluate(() => location.hash = "help");
    await page.locator("#help-search").fill("not-a-real-help-topic");
    assert.match(await page.locator("#help-count").innerText(), /No matches/);
    await page.evaluate(() => location.hash = "home");
    return 9;
}
