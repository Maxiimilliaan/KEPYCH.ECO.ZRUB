describe('E2E: Catalog Search, Sorting, Persistent Favorites & ProductModal Order Flow', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/');
  });

  it('filters by category, searches by product code/material, sorts by price, and resets empty state', () => {
    cy.get('#catalog').scrollIntoView();
    cy.contains('Альтанка з дикого смерекового зрубу').should('be.visible');

    // Category filter -> Houses
    cy.contains('button', 'Будинки & Бані').click();
    cy.get('#catalog').contains('Дачний котедж зі зрубу «Яремче»').should('be.visible');
    cy.get('#catalog').contains('Садова гойдалка з масиву дуба').should('not.exist');

    // Reset to All and search by SKU code EZ-H01
    cy.contains('button', 'Всі вироби').click();
    cy.get('input[placeholder*="Пошук за назвою"]').type('EZ-H01');
    cy.contains('Дачний котедж зі зрубу «Яремче»').should('be.visible');

    // Empty search -> click reset filters
    cy.get('input[placeholder*="Пошук за назвою"]').clear().type('НеіснуючийВиріб999');
    cy.contains('За вашим запитом нічого не знайдено').should('be.visible');
    cy.contains('button', 'Скинути фільтри').click();
    cy.contains('Альтанка з дикого смерекового зрубу').should('be.visible');

    // Sort descending (most expensive first: 185 000 грн)
    cy.get('select[aria-label="Сортування каталогу"]').select('price-desc');
    cy.get('#catalog h3').first().should('contain.text', 'Яремче');
  });

  it('persists favorites across page reload and orders directly from ProductModal', () => {
    cy.loginByApi();
    cy.visit('/');
    cy.get('#catalog').scrollIntoView();

    // Add first product to favorites and verify persistence across full page reload
    cy.get('button[aria-label="Додати в обране"]').first().click();
    cy.contains('Обрані (1)').should('be.visible');
    cy.reload();
    cy.contains('Обрані (1)').should('be.visible');

    // Open ProductModal, inspect specs, screenshot, then submit order via Express API
    cy.intercept('POST', '/api/v1/orders').as('orderFromModal');
    cy.get('#catalog').scrollIntoView();
    cy.contains('button', 'Детальніше').first().click();
    cy.contains('Технологія кутів:').should('be.visible');
    cy.contains('Канадська чаша з шипом').should('be.visible');
    cy.wait(250);
    cy.screenshot('01_e2e_catalog_product_modal', { capture: 'viewport' });

    cy.contains('button', 'Замовити розрахунок').click();
    cy.wait('@orderFromModal').its('response.statusCode').should('eq', 201);
    cy.contains(/Замовлення #ZR-/).should('be.visible');
  });
});
