import asyncio
import re
from playwright import async_api
from playwright.async_api import expect

async def run_test():
    pw = None
    browser = None
    context = None

    try:
        # Start a Playwright session in asynchronous mode
        pw = await async_api.async_playwright().start()

        # Launch a Chromium browser in headless mode with custom arguments
        browser = await pw.chromium.launch(
            headless=True,
            args=[
                "--window-size=1280,720",
                "--disable-dev-shm-usage",
                "--ipc=host",
                "--single-process"
            ],
        )

        # Create a new browser context (like an incognito window)
        context = await browser.new_context()
        # Wider default timeout to match the agent's DOM-stability budget;
        # auto-waiting Playwright APIs (expect, locator.wait_for) inherit this.
        context.set_default_timeout(15000)

        # Open a new page in the browser context
        page = await context.new_page()

        # Interact with the page elements to simulate user flow
        # -> navigate
        await page.goto("http://localhost:3000")
        try:
            await page.wait_for_load_state("domcontentloaded", timeout=5000)
        except Exception:
            pass
        
        # -> Fill the 'НОМЕР ЗАЯВКИ' (cargo number) field with '00000001059'.
        # Например, 00000001059 text field
        elem = page.locator('[id="filter-cargo-num"]')
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("00000001059")
        
        # -> Click the 'Торги идут' status button to include that auction status in the filters.
        # Торги идут button
        elem = page.get_by_role('button', name='Торги идут', exact=True)
        await elem.click(timeout=10000)
        
        # -> Click the 'На понижение' auction type button to include that type in filters and observe the filtered results.
        # На понижение button
        elem = page.get_by_role('button', name='На понижение', exact=True)
        await elem.click(timeout=10000)
        
        # -> Type 'Пермь' into the 'Город погрузки' (Load city) field and wait for the suggestion dropdown to appear.
        # Из мок-словаря городов text field
        elem = page.locator('[id="filter-load-city"]')
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("\u041f\u0435\u0440\u043c\u044c")
        
        # -> Click the 'Город погрузки' (Load city) input to open the suggestion dropdown so the 'Пермь' suggestion can be selected.
        # Из мок-словаря городов text field
        elem = page.locator('[id="filter-load-city"]')
        await elem.click(timeout=10000)
        
        # -> Enter 'Москва' into the 'ГОРОД ВЫГРУЗКИ' (Unload city) field and press Enter to confirm the selection.
        # Из мок-словаря городов text field
        elem = page.locator('[id="filter-unload-city"]')
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("\u041c\u043e\u0441\u043a\u0432\u0430")
        
        # -> Set 'Погрузка от' to 2026-08-02 and 'Погрузка до' to 2026-08-02, set price range 'ЦЕНА ОТ' to 10000 and 'ЦЕНА ДО' to 30000, then check that the auction list still shows the matching auction (price 29 000 ₽).
        # date field
        elem = page.locator('[id="filter-load-from"]')
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("2026-08-02")
        
        # -> Set 'Погрузка от' to 2026-08-02 and 'Погрузка до' to 2026-08-02, set price range 'ЦЕНА ОТ' to 10000 and 'ЦЕНА ДО' to 30000, then check that the auction list still shows the matching auction (price 29 000 ₽).
        # date field
        elem = page.locator('[id="filter-load-to"]')
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("2026-08-02")
        
        # -> Set 'Погрузка от' to 2026-08-02 and 'Погрузка до' to 2026-08-02, set price range 'ЦЕНА ОТ' to 10000 and 'ЦЕНА ДО' to 30000, then check that the auction list still shows the matching auction (price 29 000 ₽).
        # 10000 number field
        elem = page.locator('[id="filter-price-from"]')
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("10000")
        
        # -> Set 'Погрузка от' to 2026-08-02 and 'Погрузка до' to 2026-08-02, set price range 'ЦЕНА ОТ' to 10000 and 'ЦЕНА ДО' to 30000, then check that the auction list still shows the matching auction (price 29 000 ₽).
        # 120000 number field
        elem = page.locator('[id="filter-price-to"]')
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("30000")
        
        # --> Assertions to verify final state
        
        # --> Verify the filtered auction cards are displayed
        await page.locator("xpath=/html/body/div/main/section/div[3]/article/div[1]/div/a").nth(0).scroll_into_view_if_needed()
        # Assert: Filtered auction card 'Заявка № 00000001059' is visible.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/article/div[1]/div/a").nth(0)).to_be_visible(timeout=15000), "Filtered auction card '\u0417\u0430\u044f\u0432\u043a\u0430 \u2116 00000001059' is visible."
        # Assert: Exactly 1 filtered auction card is displayed.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/article/div[1]/div/a")).to_have_count(1, timeout=15000), "Exactly 1 filtered auction card is displayed."
        await asyncio.sleep(5)

    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()

asyncio.run(run_test())
    