describe('Lab 7 Full-Stack Node.js / Express REST API Integration', () => {
  it('verifies Express healthcheck, public catalog endpoints, and JWT 401 protection', () => {
    cy.request('GET', '/api/v1/health').then(res => {
      expect(res.status).to.eq(200);
      expect(res.body.status).to.eq('ok');
      expect(res.body.service).to.include('Express REST API');
    });

    cy.request('GET', '/api/v1/products?category=gazebo&sort=price-asc').then(res => {
      expect(res.status).to.eq(200);
      expect(res.body.items.length).to.be.greaterThan(0);
      expect(res.body.items[0].priceValue).to.be.at.most(res.body.items[1].priceValue);
    });

    cy.request({
      method: 'GET',
      url: '/api/v1/orders',
      failOnStatusCode: false,
    }).then(res => {
      expect(res.status).to.eq(401);
      expect(res.body.message).to.include('Bearer JWT');
    });
  });

  it('registers a new user via Express bcrypt+JWT endpoint and creates a persisted order', () => {
    const uniqueEmail = `client.${Date.now()}@uzhnu.edu.ua`;

    cy.clearLocalStorage();
    cy.intercept('POST', '/api/v1/auth/register').as('registerApi');
    cy.intercept('GET', '/api/v1/orders').as('ordersApi');
    cy.intercept('POST', '/api/v1/orders').as('createOrderApi');

    cy.visit('/');
    cy.contains('Увійти в кабінет').click();
    cy.contains('button', 'Реєстрація').click();

    cy.get('input[placeholder="Іван Карпенко"]').type('Іван Карпенко');
    cy.get('input[placeholder="+380971234567"]').clear().type('+380971234567');
    cy.get('input[placeholder="client@uzhnu.edu.ua"]').clear().type(uniqueEmail);
    cy.get('input[placeholder="••••••••"]').type('StrongPass2026');
    cy.wait(200);
    cy.screenshot('01_express_auth_register', { capture: 'viewport' });

    cy.contains('Зареєструватися та увійти').click();

    cy.wait('@registerApi').then(interception => {
      expect(interception.response.statusCode).to.eq(201);
      expect(interception.response.body.token).to.be.a('string');
      expect(interception.response.body.user.email).to.eq(uniqueEmail);
    });

    cy.wait('@ordersApi').its('response.statusCode').should('eq', 200);
    cy.contains('Закрити панель').click();

    // Create an order via Quiz -> POST /api/v1/orders directly against Express server
    cy.get('#quiz').scrollIntoView();
    cy.contains('Альтанку / Бесідку').click();
    cy.contains('Далі').click();
    cy.contains('Далі').click();
    cy.contains('Оформити кошторис у кабінеті').click();

    cy.wait('@createOrderApi').then(interception => {
      expect(interception.response.statusCode).to.eq(201);
      expect(interception.response.body.order.id).to.match(/^ZR-/);
    });

    cy.contains('Реєстрація (bcrypt + JWT)').should('be.visible');
    cy.wait(300);
    cy.screenshot('02_express_portal_persisted_order', { capture: 'viewport' });
    cy.contains('Сервер KEPYCH ECO ZRUB').scrollIntoView().should('be.visible');
  });
});
