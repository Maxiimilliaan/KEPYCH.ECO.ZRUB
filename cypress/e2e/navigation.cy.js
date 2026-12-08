describe('KEPYCH ECO ZRUB E2E Navigation & Core Flow', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/');
  });

  it('loads homepage and displays brand headline', () => {
    cy.contains('KEPYCH ECO ZRUB').should('be.visible');
    cy.contains('Ексклюзивні зруби, альтанки та будинки').should('be.visible');
  });

  it('smoothly scrolls to sections on anchor click', () => {
    cy.get('a[href="#catalog"]').first().click();
    cy.get('#catalog').should('be.visible');
    cy.get('a[href="#quiz"]').first().click();
    cy.get('#quiz').should('be.visible');
  });

  it('protects client portal via auth modal and opens/closes portal after sign-in', () => {
    cy.contains('Кабінет замовника (LIVE)').click();
    cy.contains('Авторизація').should('be.visible');
    cy.contains('Увійти в кабінет замовника').click();
    cy.contains('Замовлення #ZR-8842').should('be.visible');
    cy.contains('Live Cam #02 (1080p)').should('be.visible');
    cy.contains('Закрити панель').click();
    cy.contains('Замовлення #ZR-8842').should('not.exist');
  });
});
