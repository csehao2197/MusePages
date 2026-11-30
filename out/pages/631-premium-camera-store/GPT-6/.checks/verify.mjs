import { price, offerings, kits } from "../data.js";

export async function verify(page, assert, viewport)
{
    const click = async (selector) => page.locator(selector).click();
    assert.equal(price({ lens: "north35", storage: "0", care: false }), 4498);
    assert.equal(price({ lens: "fieldzoom", storage: "512", care: true }), 5376);
    assert.equal(kits[1].price, offerings[0].price + offerings[2].price + offerings[3].price);
    if (viewport.width === 1200)
    {
        const context = await page.context().browser().newContext({ javaScriptEnabled: false });
        try
        {
            const noScript = await context.newPage();
            await noScript.goto(page.url(), { waitUntil: "networkidle" });
            assert((await noScript.locator("h1").innerText()).includes("engineered"));
            assert.equal(await noScript.locator(".kit").count(), 3);
            assert.equal(await noScript.locator("details").count(), 6);
            assert.equal(await noScript.locator("main").count(), 1);
            assert((await noScript.locator(".lens-description").innerText()).includes("$1,199"));
        }
        finally
        {
            await context.close();
        }
    }
    assert.equal(await page.locator("h1").count(), 1);
    await click("[data-lens=fieldzoom]");
    assert.equal(await page.locator("[data-lens=fieldzoom]").getAttribute("aria-pressed"), "true");
    assert((await page.locator(".lens-description").innerText()).includes("$1,699"));
    await page.evaluate(() => { location.hash = "#catalog"; });
    await page.locator("[name=search]").waitFor();
    await page.locator("[name=search]").fill("not-a-real-camera");
    assert.equal(await page.locator(".catalog-product").count(), 0);
    await click("[data-clear]");
    assert.equal(await page.locator(".catalog-product").count(), 4);
    await page.locator("[data-compare=an1]").check();
    await page.locator("[data-compare=north35]").check();
    assert.equal(await page.locator("table tbody tr").count(), 4);
    await page.locator("[name=type]").selectOption("Lens");
    assert.equal(await page.locator(".catalog-product").count(), 2);
    await page.evaluate(() => { location.hash = "#detail"; });
    await page.locator("[name=finish]").waitFor();
    await page.locator("[name=finish]").selectOption("Titanium");
    await page.locator("[name=lens]").selectOption("fieldzoom");
    await page.locator("[name=storage]").selectOption("512");
    await page.locator("[name=care]").check();
    assert.equal(await page.locator("[data-config-price]").innerText(), "$5,376");
    await page.locator("[name=shutter]").focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator("[data-shutter-output]").innerText(), "1/250 s");
    await page.locator("[data-raw]").focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator("[data-raw-output]").innerText(), "1%");
    await page.getByRole("button", { name: "Add configured kit" }).click();
    assert(await page.locator("dialog").isVisible());
    await click("[data-quantity][data-delta='1']");
    assert.equal(await page.locator(".bag-total strong").innerText(), "$10,752");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("dialog").isVisible(), false);
    assert(await page.getByRole("button", { name: "Add configured kit" }).evaluate((el) => el === document.activeElement));
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(await page.locator("[data-config-price]").innerText(), "$5,376");
    await click(".header [data-cart]");
    await click("[data-checkout]");
    assert.equal(await page.locator("dialog input[type=email]").count(), 0);
    await page.locator("[name=acknowledge]").check();
    await page.getByRole("button", { name: "Confirm demo reservation" }).click();
    assert((await page.locator("#sheet-body").innerText()).includes("AN-DEMO-001"));
    assert.equal(await page.locator("[data-cart-count]").innerText(), "0");
    await page.keyboard.press("Escape");
    await page.evaluate(() => { location.hash = "#support"; });
    await page.locator("[data-trade]").waitFor();
    await click("[data-trade]");
    await page.getByRole("button", { name: "Calculate demo estimate" }).click();
    assert((await page.locator(".trade-result").innerText()).includes("$900"));
    await page.keyboard.press("Escape");
    await click("[data-dealer]");
    await page.locator("[name=city]").selectOption("Seattle");
    await page.getByRole("button", { name: "Find showrooms" }).click();
    assert((await page.locator(".dealer-result").innerText()).includes("Seattle"));
    await page.keyboard.press("Escape");
    await page.locator("#newsletter").fill("reader@example.test");
    await page.getByRole("button", { name: "Subscribe to demo newsletter" }).click();
    assert((await page.locator(".form-result").innerText()).includes("No address was saved"));
    await page.evaluate(() => { location.hash = "#does-not-exist"; });
    await page.getByRole("heading", { name: "This frame is missing." }).waitFor();
    assert((await page.title()).includes("Page not found"));
    await page.evaluate(() => { location.hash = "#home"; });
    await page.locator(".hero").waitFor();
    if (viewport.width < 768)
    {
        await click("[data-menu]");
        await page.locator(".mobile-links a[href='#catalog']").click();
        await page.locator("[data-filters]").waitFor();
        assert.equal(await page.locator("dialog").isVisible(), false);
        await page.evaluate(() => { location.hash = "#home"; });
        await page.locator(".hero").waitFor();
    }
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    return 32;
}
