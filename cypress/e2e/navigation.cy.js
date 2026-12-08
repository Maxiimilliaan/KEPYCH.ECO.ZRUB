describe('KEPYCH ECO ZRUB E2E Navigation, Responsive Mobile Drawer & Core Flow', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/');
  });

  it('loads homepage and displays brand headline', () => {
    cy.contains('KEPYCH ECO ZRUB').should('be.visible');
    cy.contains('Ексклюзивні зруби, альтанки та будинки').should('be.visible');
  });

  it('smoothly scrolls to sections on anchor click and switches languages', () => {
    cy.get('a[href="#catalog"]').first().click();
    cy.get('#catalog').should('be.visible');
    cy.get('a[href="#quiz"]').first().click();
    cy.get('#quiz').should('be.visible');

    // Language switcher capsule
    cy.get('button[aria-label="Вибір мови"]').click();
    cy.contains('button', 'EN').click();
    cy.get('button[aria-label="Вибір мови"]').should('contain.text', 'EN');
  });

  it('opens mobile navigation drawer on smartphone viewport (390x844)', () => {
    cy.viewport(390, 844);
    cy.get('button[aria-label="Меню"]').click();
    cy.contains('🏡 Каталог').should('be.visible');
    cy.contains('⚡ Калькулятор').should('be.visible');
    cy.wait(250);
    cy.screenshot('04_e2e_mobile_drawer_responsive', { capture: 'viewport' });
    cy.contains('🏡 Каталог').click();
    cy.get('#catalog').should('be.visible');
  });

  it('protects client portal via auth modal and opens/closes portal after sign-in', () => {
    cy.contains('Кабінет замовника (LIVE)').click();
    cy.contains('Авторизація').should('be.visible');
    cy.contains('Увійти в кабінет замовника').click();
    cy.contains(/Замовлення #ZR-/).should('be.visible');
    cy.contains('Live Cam #02 (1080p)').should('be.visible');
    cy.contains('Закрити панель').click();
    cy.contains(/Замовлення #ZR-/).should('not.exist');
  });
});
