import React from 'react';
import AdvantagesSection from '../../src/components/AdvantagesSection';

describe('AdvantagesSection Component Tests', () => {
  it('renders section heading, subtitle, and all 4 key advantages', () => {
    cy.mount(<AdvantagesSection />);

    cy.get('#advantages').should('exist');
    cy.contains('Чому KEPYCH ECO ZRUB?').should('be.visible');
    cy.contains('Наші ключові переваги').should('be.visible');

    cy.contains('Екологічний карпатський ліс').should('be.visible');
    cy.contains('Майстерна ручна робота').should('be.visible');
    cy.contains('Власна деревообробка').should('be.visible');
    cy.contains('Монтаж силами профі').should('be.visible');
  });
});
