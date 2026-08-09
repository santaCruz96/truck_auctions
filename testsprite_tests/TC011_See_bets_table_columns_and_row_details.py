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
        
        # -> Click the 'Смотреть ставки' link on the auction card titled 'ЗАЯВКА №00000001065' to open the bets page.
        # Смотреть ставки link
        elem = page.get_by_role('link', name='Смотреть ставки', exact=True)
        await elem.click(timeout=10000)
        
        # --> Assertions to verify final state
        
        # --> Verify participant identifiers are displayed in the bets table
        # Assert: Participant company name and INN for the second row are displayed in the bets table.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[2]/td[2]").nth(0)).to_have_text("\u0422\u041a \u0425\u043e\u043b\u043e\u0434\u043e\u043a\n\u0418\u041d\u041d \n7701112223", timeout=15000), "Participant company name and INN for the second row are displayed in the bets table."
        # Assert: Participant company name and INN for the third row are displayed in the bets table.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[3]/td[2]").nth(0)).to_have_text("\u041e\u041e\u041e \u041b\u0435\u0434\u043d\u0438\u043a\n\u0418\u041d\u041d \n7701112223", timeout=15000), "Participant company name and INN for the third row are displayed in the bets table."
        
        # --> Verify contact details and price information are displayed in the bets table
        # Assert: Contact name 'Иванов Иван' is visible for the first bidder in the bets table.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[1]/td[3]").nth(0)).to_contain_text("\u0418\u0432\u0430\u043d\u043e\u0432 \u0418\u0432\u0430\u043d", timeout=15000), "Contact name '\u0418\u0432\u0430\u043d\u043e\u0432 \u0418\u0432\u0430\u043d' is visible for the first bidder in the bets table."
        # Assert: Contact phone '+79001234567' is visible for the first bidder in the bets table.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[1]/td[3]").nth(0)).to_contain_text("+79001234567", timeout=15000), "Contact phone '+79001234567' is visible for the first bidder in the bets table."
        # Assert: Price with VAT '28 000 ₽' is shown for the first bidder in the bets table.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[1]/td[4]").nth(0)).to_have_text("28\u00a0000\u00a0\u20bd", timeout=15000), "Price with VAT '28\u00a0000 \u20bd' is shown for the first bidder in the bets table."
        # Assert: Price without VAT '23 333 ₽' is shown for the first bidder in the bets table.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[1]/td[5]").nth(0)).to_have_text("23\u00a0333\u00a0\u20bd", timeout=15000), "Price without VAT '23\u00a0333 \u20bd' is shown for the first bidder in the bets table."
        
        # --> Verify date and status indicators are displayed in the bets table
        # Assert: First-row date/time is displayed as "01.08.2026, 23:24".
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[1]/td[6]").nth(0)).to_have_text("01.08.2026, 23:24", timeout=15000), "First-row date/time is displayed as \"01.08.2026, 23:24\"."
        # Assert: Second-row date/time is displayed as "01.08.2026, 19:24".
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[2]/td[6]").nth(0)).to_have_text("01.08.2026, 19:24", timeout=15000), "Second-row date/time is displayed as \"01.08.2026, 19:24\"."
        # Assert: Third-row date/time is displayed as "01.08.2026, 15:24".
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[3]/td[6]").nth(0)).to_have_text("01.08.2026, 15:24", timeout=15000), "Third-row date/time is displayed as \"01.08.2026, 15:24\"."
        # Assert: The winning row shows the status label "Победитель".
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[1]/td[7]").nth(0)).to_contain_text("\u041f\u043e\u0431\u0435\u0434\u0438\u0442\u0435\u043b\u044c", timeout=15000), "The winning row shows the status label \"\u041f\u043e\u0431\u0435\u0434\u0438\u0442\u0435\u043b\u044c\"."
        # Assert: The personal badge "Вы" is visible on the winning row.
        await expect(page.locator("xpath=/html/body/div/main/section/div[3]/div[2]/div/table/tbody/tr[1]/td[7]/div/span[2]").nth(0)).to_have_text("\u0412\u044b", timeout=15000), "The personal badge \"\u0412\u044b\" is visible on the winning row."
        await asyncio.sleep(5)

    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()

asyncio.run(run_test())
    