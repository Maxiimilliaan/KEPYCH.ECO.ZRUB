import React from 'react';
import ContactSection from '../../src/components/ContactSection';

describe('ContactSection Component Tests', () => {
  it('validates user input and submits consultation request via POST /api/v1/consultations', () => {
    cy.intercept('POST', '/api/v1/consultations', {
      statusCode: 201,
      body: {
        request: {
          id: 'REQ-5510',
          name: 'Кепич Максим',
          phone: '+380974004463',
          structureType: 'Лазня / Сауна зі зрубу',
          message: 'Розмір 4х6 м',
          status: 'received',
          createdAt: '08.12.2026, 17:10:00',
        },
      },
    }).as('postConsultation');

    cy.mountWithProviders(<ContactSection />);

    // Invalid short phone triggers validation error
    cy.get('input[placeholder="Як до вас звертатися?"]').type('Кепич Максим');
    cy.get('input[placeholder="+38 (097) 400-44-63"]').type('12345');
    cy.contains('Отримати консультацію та 3D-ескіз').click();
    cy.contains('Введіть коректний номер телефону').should('be.visible');

    // Valid submission
    cy.get('input[placeholder="+38 (097) 400-44-63"]').clear().type('+380974004463');
    cy.get('select').select('Лазня / Сауна зі зрубу');
    cy.get('textarea').type('Розмір 4х6 м');
    cy.contains('Отримати консультацію та 3D-ескіз').click();

    cy.wait('@postConsultation');
    cy.contains('Заявка #REQ-5510').should('be.visible');
    cy.contains('Дякуємо, Кепич Максим!').should('be.visible');

    // Reset form
    cy.contains('Надіслати ще одну заявку').click();
    cy.contains('Залишити заявку').should('be.visible');
  });
});
