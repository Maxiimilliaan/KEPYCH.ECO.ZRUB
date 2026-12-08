import { STORAGE_KEYS } from '../../src/api/mockDatabase';

Cypress.Commands.add(
  'loginByApi',
  (identifier = 'maksym.kepych@student.uzhnu.edu.ua', secret = '12345678') => {
    return cy
      .request('POST', '/api/v1/auth/login', {
        method: 'pass',
        identifier,
        secret,
      })
      .then(res => {
        expect(res.status).to.eq(200);
        window.localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, res.body.token);
        window.localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(res.body.user));
        return res.body;
      });
  }
);

Cypress.Commands.add(
  'loginViaUi',
  (identifier = 'maksym.kepych@student.uzhnu.edu.ua', secret = '884210', method = 'otp') => {
    cy.contains('Увійти в кабінет').click();
    cy.contains('Авторизація').should('be.visible');
    if (method === 'pass') {
      cy.contains('button', 'Пароль').click();
    }
    cy.get('input[placeholder*="+380"]').clear().type(identifier);
    cy.get(method === 'otp' ? 'input[placeholder*="Введіть код"]' : 'input[type="password"]')
      .clear()
      .type(secret);
    cy.contains('Увійти в кабінет замовника').click();
  }
);
