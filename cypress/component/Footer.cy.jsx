import React from 'react';
import Footer from '../../src/components/Footer';

describe('Footer Component Tests', () => {
  it('renders brand identity, navigation sections, contact links, and student attribution', () => {
    cy.mount(<Footer />);

    cy.contains('KEPYCH').should('be.visible');
    cy.contains('ECO ZRUB').should('be.visible');
    cy.contains('© 2026 KEPYCH ECO ZRUB').should('be.visible');
    cy.contains('Продукція').should('be.visible');
    cy.contains('Навігація').should('be.visible');
    cy.contains('Виробництво').should('be.visible');
    cy.get('a[href="tel:+380974004463"]').should('be.visible');
    cy.get('a[href="mailto:maksym.kepych@student.uzhnu.edu.ua"]').should('be.visible');
    cy.contains('Кепичем Максимом Васильовичем').should('be.visible');
  });
});
