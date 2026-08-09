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
        
        # -> Click the 'Смотреть ставки' link on the auction card to open that auction's bets history page.
        # Смотреть ставки link
        elem = page.get_by_role('link', name='Смотреть ставки', exact=True)
        await elem.click(timeout=10000)
        
        # --> Assertions to verify final state
        
        # --> Verify the bets history summary is displayed
        # Assert: Bets summary shows the total bets as 'Всего ставок: 3'.
        await expect(page.locator("xpath=/html/body/div").nth(0)).to_contain_text("\u0412\u0441\u0435\u0433\u043e \u0441\u0442\u0430\u0432\u043e\u043a: 3", timeout=15000), "Bets summary shows the total bets as '\u0412\u0441\u0435\u0433\u043e \u0441\u0442\u0430\u0432\u043e\u043a: 3'."
        # Assert: Bets summary shows the participants count as 'Участников: 3'.
        await expect(page.locator("xpath=/html/body/div").nth(0)).to_contain_text("\u0423\u0447\u0430\u0441\u0442\u043d\u0438\u043a\u043e\u0432: 3", timeout=15000), "Bets summary shows the participants count as '\u0423\u0447\u0430\u0441\u0442\u043d\u0438\u043a\u043e\u0432: 3'."
        
        # --> Verify the bets table is displayed
        await page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/thead/tr").nth(0).scroll_into_view_if_needed()
        # Assert: Bets table header is visible.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/thead/tr").nth(0)).to_be_visible(timeout=15000), "Bets table header is visible."
        await page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[1]").nth(0).scroll_into_view_if_needed()
        # Assert: At least one bet row is visible in the bets table.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[1]").nth(0)).to_be_visible(timeout=15000), "At least one bet row is visible in the bets table."
        
        # --> Verify bet participant details and status information are displayed in the table
        # Assert: First participant name 'ООО Перевозчик' is displayed in the table.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[1]/td[2]").nth(0)).to_contain_text("\u041e\u041e\u041e \u041f\u0435\u0440\u0435\u0432\u043e\u0437\u0447\u0438\u043a", timeout=15000), "First participant name '\u041e\u041e\u041e \u041f\u0435\u0440\u0435\u0432\u043e\u0437\u0447\u0438\u043a' is displayed in the table."
        # Assert: Second participant name 'ТК Холодок' is displayed in the table.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[2]/td[2]").nth(0)).to_contain_text("\u0422\u041a \u0425\u043e\u043b\u043e\u0434\u043e\u043a", timeout=15000), "Second participant name '\u0422\u041a \u0425\u043e\u043b\u043e\u0434\u043e\u043a' is displayed in the table."
        # Assert: Third participant name 'ООО Ледник' is displayed in the table.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[3]/td[2]").nth(0)).to_contain_text("\u041e\u041e\u041e \u041b\u0435\u0434\u043d\u0438\u043a", timeout=15000), "Third participant name '\u041e\u041e\u041e \u041b\u0435\u0434\u043d\u0438\u043a' is displayed in the table."
        # Assert: The winning status 'Победитель' is shown for the first bet.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[1]/td[7]").nth(0)).to_contain_text("\u041f\u043e\u0431\u0435\u0434\u0438\u0442\u0435\u043b\u044c", timeout=15000), "The winning status '\u041f\u043e\u0431\u0435\u0434\u0438\u0442\u0435\u043b\u044c' is shown for the first bet."
        await asyncio.sleep(5)

    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()

asyncio.run(run_test())
    