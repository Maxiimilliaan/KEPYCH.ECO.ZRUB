describe('E2E: Authentication Security (401/JWT), Session Persistence, Live Cams & Logout', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/');
  });

  it('rejects wrong password with Express HTTP 401, then succeeds with valid bcrypt password & persists session', () => {
    cy.fixture('e2e_users').then(({ demoClient }) => {
      cy.intercept('POST', '/api/v1/auth/login').as('loginAttempt');

      // Negative test: wrong password -> 401 from Express bcrypt.compare
      cy.loginViaUi(demoClient.email, demoClient.wrongPassword, 'pass');
      cy.wait('@loginAttempt').its('response.statusCode').should('eq', 401);
      cy.contains('Невірний пароль доступу').should('be.visible');
      cy.wait(250);
      cy.screenshot('03_e2e_auth_401_error', { capture: 'viewport' });

      // Positive test: valid password -> 200 + HS256 JWT
      cy.get('input[type="password"]').clear().type(demoClient.validPassword);
      cy.contains('Увійти в кабінет замовника').click();
      cy.wait('@loginAttempt').then(interception => {
        expect(interception.response.statusCode).to.eq(200);
        expect(interception.response.body.token).to.be.a('string');
      });

      cy.contains(/Замовлення #ZR-/).should('be.visible');

      // Switch Live Cameras inside ClientPortal
      cy.contains('button', 'Камера 1').click();
      cy.contains('Live Cam #01: Стапель ручної рубки').should('be.visible');
      cy.contains('button', 'Камера 3').click();
      cy.contains('Live Cam #03: Склад кругляка').should('be.visible');

      // Verify JWT session persists after full page reload
      cy.contains('Закрити панель').click();
      cy.reload();
      cy.contains('Кепич Максим').should('be.visible');

      // Logout clears session and re-protects ClientPortal
      cy.contains('button', 'Вийти').click();
      cy.contains('Кабінет замовника (LIVE)').should('be.visible');
      cy.contains('Кабінет замовника (LIVE)').click();
      cy.contains('Авторизація').should('be.visible');
    });
  });

  it('authenticates via Diia.Signature SSO button directly into ClientPortal', () => {
    cy.intercept('POST', '/api/v1/auth/diia').as('diiaLogin');

    cy.contains('Увійти в кабінет').click();
    cy.contains('Увійти через Дія.Підпис / Google ID').click();
    cy.wait('@diiaLogin').its('response.statusCode').should('eq', 200);
    cy.contains('Дія.Підпис SSO (Express JWT)').should('be.visible');
  });
});
