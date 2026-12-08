describe('E2E: Portfolio Gallery Lightbox, FAQ Accordion & Consultation Lead Flow', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/');
  });

  it('filters portfolio gallery, navigates Lightbox via buttons & keyboard, and closes on Escape', () => {
    cy.get('#portfolio').scrollIntoView();
    cy.contains("Галерея наших об'єктів (30)").should('be.visible');

    // Filter by houses
    cy.contains('button', 'Будинки та лазні').click();
    cy.get('#portfolio img').should('have.length', 5);

    // Open Lightbox on first item
    cy.get('#portfolio img').first().click({ force: true });
    cy.contains('1 / 5').should('be.visible');

    // Navigate using Next button and ArrowRight key
    cy.get('button[aria-label="Наступне фото"]').click();
    cy.contains('2 / 5').should('be.visible');
    cy.wait(250);
    cy.screenshot('02_e2e_portfolio_lightbox', { capture: 'viewport' });

    cy.get('body').type('{rightarrow}');
    cy.contains('3 / 5').should('be.visible');
    cy.get('body').type('{leftarrow}');
    cy.contains('2 / 5').should('be.visible');
    cy.get('body').type('{esc}');
    cy.contains('2 / 5').should('not.exist');
  });

  it('interacts with FAQ accordion and submits validated consultation form via Express API', () => {
    // FAQ Accordion
    cy.get('#faq').scrollIntoView();
    cy.contains('Для легких альтанок та гойдалок фундамент не потрібен').should('be.visible');
    cy.contains('Чим обробляється деревина зрубу для довговічності?').click();
    cy.contains('Tikkurila, Remmers').should('be.visible');
    cy.contains('Для легких альтанок та гойдалок фундамент не потрібен').should('not.exist');

    // Consultation Form (Negative + Positive E2E)
    cy.fixture('e2e_users').then(({ consultation }) => {
      cy.intercept('POST', '/api/v1/consultations').as('postConsultation');
      cy.get('#contacts').scrollIntoView();

      // Negative validation test: invalid phone
      cy.get('input[placeholder="Як до вас звертатися?"]').type(consultation.name);
      cy.get('input[placeholder="+38 (097) 400-44-63"]').type(consultation.invalidPhone);
      cy.contains('Отримати консультацію та 3D-ескіз').click();
      cy.contains('Введіть коректний номер телефону').should('be.visible');

      // Positive E2E submission
      cy.get('input[placeholder="+38 (097) 400-44-63"]').clear().type(consultation.validPhone);
      cy.get('#contacts select').select(consultation.structureType);
      cy.get('#contacts textarea').type(consultation.message);
      cy.contains('Отримати консультацію та 3D-ескіз').click();

      cy.wait('@postConsultation').then(interception => {
        expect(interception.response.statusCode).to.eq(201);
        expect(interception.response.body.request.id).to.match(/^REQ-/);
      });

      cy.contains(`Дякуємо, ${consultation.name}!`).should('be.visible');
      cy.contains('button', 'Надіслати ще одну заявку').click();
      cy.contains('Залишити заявку').should('be.visible');
    });
  });
});
