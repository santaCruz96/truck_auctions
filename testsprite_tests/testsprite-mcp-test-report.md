# TestSprite AI Testing Report(MCP)

---

## 1️⃣ Document Metadata
- **Project Name:** crm-app-template
- **Date:** 2026-08-03
- **Prepared by:** TestSprite AI Team

---

## 2️⃣ Requirement Validation Summary

### Requirement: Список заявок и фильтры (Auction list & filters)
- **Description:** Главная страница `/` — карточки заявок, фильтры (номер, статус, тип, город, флаги участия, цена), пагинация, сброс фильтров.

#### Test TC002 Open an auction from the list
- **Test Code:** [TC002_Open_an_auction_from_the_list.py](./TC002_Open_an_auction_from_the_list.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/ce5ec769-72c6-4b81-b0cb-c547881433b7
- **Status:** ✅ Passed
- **Analysis / Findings:** Клик по карточке `Заявка №00000001059` открывает детальную страницу (`/auctions/`). Переход работает корректно.
---

#### Test TC003 Filter the auction list by cargo number and auction attributes
- **Test Code:** [TC003_Filter_the_auction_list_by_cargo_number_and_auction_attributes.py](./TC003_Filter_the_auction_list_by_cargo_number_and_auction_attributes.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/fe60440b-7021-4853-b4f8-b1f9cf6490f5
- **Status:** ✅ Passed
- **Analysis / Findings:** Фильтр по номеру заявки + статусу + типу сужает список до совпадающих карточек. Фильтры применяются и отражаются в URL.
---

#### Test TC006 Filter the auction list by participation flags
- **Test Code:** [TC006_Filter_the_auction_list_by_participation_flags.py](./TC006_Filter_the_auction_list_by_participation_flags.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/261c4220-4a3b-4a7e-a7fc-55e7a478bd28
- **Status:** ✅ Passed
- **Analysis / Findings:** Флаги «Только доступные для ставки» (`filter-is-available`) и «Только где я участвовал» (`filter-is-bidder`) корректно отфильтровывают список по участию/доступности.
---

#### Test TC012 Move through paginated auction results
- **Test Code:** [TC012_Move_through_paginated_auction_results.py](./TC012_Move_through_paginated_auction_results.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/d8e17501-2746-4fe9-9d8f-265362b40078
- **Status:** ✅ Passed
- **Analysis / Findings:** Кнопки «Вперёд →» / «← Назад» переключают страницы списка (9 заявок на страницу), на страницах разный набор карточек.
---

#### Test TC015 Clear auction list filters and return to the default list
- **Test Code:** [TC015_Clear_auction_list_filters_and_return_to_the_default_list.py](./TC015_Clear_auction_list_filters_and_return_to_the_default_list.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/841f47f5-6d49-4137-bf65-948b2000fd9a
- **Status:** ✅ Passed
- **Analysis / Findings:** После применения фильтров «Сбросить фильтры» возвращает список к дефолтному виду. Сброс работает корректно.
---

### Requirement: Детальный просмотр заявки (Auction details)
- **Description:** Страница `/auctions/:auctionUuid` с тремя вкладками «Обзор» / «Ставка» / «Ставки».

#### Test TC004 Review auction details and switch between overview, bet, and history tabs
- **Test Code:** [TC004_Review_auction_details_and_switch_between_overview_bet_and_history_tabs.py](./TC004_Review_auction_details_and_switch_between_overview_bet_and_history_tabs.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/11475823-1f3d-482d-ab1f-c8832c7f4702
- **Status:** ✅ Passed
- **Analysis / Findings:** Переключение между вкладками «Изменить ставку», «Ставки», «Обзор» происходит без потери страницы, контент каждой вкладки отображается.
---

#### Test TC009 Open bets history from auction detail
- **Test Code:** [TC009_Open_bets_history_from_auction_detail.py](./TC009_Open_bets_history_from_auction_detail.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/0a56ec42-a8b4-409c-8c71-e8919470d32a
- **Status:** ✅ Passed
- **Analysis / Findings:** Вкладка «Ставки» с детальной страницы открывает историю ставок текущего аукциона — таблица записей отображается.
---

### Requirement: Участие в торгах (Placing a bet)
- **Description:** Вкладка «Ставка» — форма с валидацией цены (положительная, в диапазоне `[min, max]`, кратна шагу), отправка и подтверждение успеха.

#### Test TC001 Submit a valid bet and see the success confirmation
- **Test Code:** [TC001_Submit_a_valid_bet_and_see_the_success_confirmation.py](./TC001_Submit_a_valid_bet_and_see_the_success_confirmation.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/302dc245-8457-46d1-8bff-d8b208e87336
- **Status:** ✅ Passed
- **Analysis / Findings:** Ввод валидной ставки, предпросмотр «Без НДС» и успешная отправка с подтверждением работают корректно.
---

#### Test TC005 Reject a bet that is below the minimum, above the maximum, or off step
- **Test Code:** [TC005_Reject_a_bet_that_is_below_the_minimum_above_the_maximum_or_off_step.py](./TC005_Reject_a_bet_that_is_below_the_minimum_above_the_maximum_or_off_step.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/eb7a732f-4fd0-43a9-9f42-e9ae45e8b471
- **Status:** ✅ Passed
- **Analysis / Findings:** Значения ниже минимума (19 500), выше максимума и не кратные шагу отбрасываются валидацией, форма остаётся доступной для исправления.
---

#### Test TC010 Reject zero, negative, and non-numeric bet values
- **Test Code:** [TC010_Reject_zero_negative_and_non_numeric_bet_values.py](./TC010_Reject_zero_negative_and_non_numeric_bet_values.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/838a666a-f7f6-44e9-826d-615c91044fdf
- **Status:** ✅ Passed
- **Analysis / Findings:** Нулевое и отрицательное значения отбрасываются валидацией с сообщением об ошибке. Не-числовые значения физически не вводятся (поле `type="number"`), что тоже соответствует требованию.
---

#### Test TC013 Start placing a bet from an open auction with no bets
- **Test Code:** [TC013_Start_placing_a_bet_from_an_open_auction_with_no_bets.py](./TC013_Start_placing_a_bet_from_an_open_auction_with_no_bets.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/3a1a2103-3378-46e4-90b2-47c09df521ae
- **Status:** ✅ Passed
- **Analysis / Findings:** С прямой страницы `/auctions/b6a9d2a1-1111-4f85-b20a-de81d18bba7a/bets` аукциона без ставок запускается поток «Сделать ставку» — флоу стартует корректно.
---

### Requirement: История ставок (Bets history)
- **Description:** Страница/вкладка со сводкой (всего ставок, участников) и таблицей ставок с местами и ценами.

#### Test TC007 View bets history from the direct bets page
- **Test Code:** [TC007_View_bets_history_from_the_direct_bets_page.py](./TC007_View_bets_history_from_the_direct_bets_page.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/bd170a80-adc1-4c8f-bfbe-44622c86e76c
- **Status:** ✅ Passed
- **Analysis / Findings:** Ссылка «Смотреть ставки» открывает страницу истории: сводка «Всего ставок: 3» и таблица ставок отображаются.
---

#### Test TC008 View the auction bet history table
- **Test Code:** [TC008_View_the_auction_bet_history_table.py](./TC008_View_the_auction_bet_history_table.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/5175062d-ccfb-4e7b-9baf-789d821b08ee
- **Status:** ✅ Passed
- **Analysis / Findings:** Вкладка «Ставки» на детальной странице показывает таблицу ставок выбранного аукциона.
---

#### Test TC011 See bets table columns and row details
- **Test Code:** [TC011_See_bets_table_columns_and_row_details.py](./TC011_See_bets_table_columns_and_row_details.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/99758add-7962-49cf-a106-ee4e7af6dcd0
- **Status:** ✅ Passed
- **Analysis / Findings:** В таблице отображаются ключевые данные участников (компания, ИНН), места и цены — детали строк доступны для сравнения ставок.
---

#### Test TC014 See the total bets and participant counts
- **Test Code:** [TC014_See_the_total_bets_and_participant_counts.py](./TC014_See_the_total_bets_and_participant_counts.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard/mcp/tests/d16d296d-2972-4057-8b85-0ce32c4f6d9f/c204dcd6-ae4d-4c09-93d1-fba51ae13f72
- **Status:** ✅ Passed
- **Analysis / Findings:** Сводные счётчики ставок и участников на странице истории отображаются корректно.
---


## 3️⃣ Coverage & Matching Metrics

- **100.00%** of tests passed (15/15)

| Requirement | Total Tests | ✅ Passed | ❌ Failed |
|-------------|-------------|-----------|-----------|
| Список заявок и фильтры | 5 | 5 | 0 |
| Детальный просмотр заявки | 2 | 2 | 0 |
| Участие в торгах | 4 | 4 | 0 |
| История ставок | 4 | 4 | 0 |
| **Итого** | **15** | **15** | **0** |
---

## 4️⃣ Key Gaps / Risks

- **100% (15/15) тестов прошли.** В предыдущем прогоне 5 тестов (TC005, TC006, TC008, TC010, TC013) были заблокированы из-за падения Vite dev-сервера в WSL под конкуретной нагрузкой; при стабильном сервере все они проходят — блокировки были инфраструктурными, а не дефектами приложения.
- **Риски:**
  - Приложение работает только с MSW-моками в dev-режиме; production-сборка (`npm run preview`) лишена API и отображает ошибки — реальный бэкенд не проверен.
  - Vite dev-сервер неустойчив при параллельных нагрузках (прошлый крэш) — при повторном тестировании рекомендуется запускать тесты порциями.
  - Не-числовые значения в форме ставки не тестируются как «ввод» — поле `type="number"` блокирует их на уровне браузера (ожидаемое поведение, покрыто нулём/отрицательными значениями).
  - Тесты выполнены против мок-данных (20 аукционов) — проверки пагинации и «пустых состояний» ограничены объёмом сидов.
