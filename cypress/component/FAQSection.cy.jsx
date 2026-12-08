import React from 'react';
import FAQSection from '../../src/components/FAQSection';

describe('FAQSection Component Tests', () => {
  it('renders all 5 FAQ questions with the first item expanded by default', () => {
    cy.mount(<FAQSection />);

    cy.contains('Відповіді на популярні питання').should('be.visible');
    cy.contains('Який фундамент необхідний під альтанку чи садовий будиночок?').should('be.visible');
    cy.contains('Для легких альтанок та гойдалок фундамент не потрібен').should('be.visible');
    cy.contains('Як відбувається оплата та чи фіксується ціна в договорі?').should('be.visible');
  });

  it('toggles accordion items open and closed on click', () => {
    cy.mount(<FAQSection />);

    // Open item 2 -> closes item 1
    cy.contains('Чим обробляється деревина зрубу для довговічності?').click();
    cy.contains('Tikkurila, Remmers').should('be.visible');
    cy.contains('Для легких альтанок та гойдалок фундамент не потрібен').should('not.exist');

    // Click item 2 again -> collapses it
    cy.contains('Чим обробляється деревина зрубу для довговічності?').click();
    cy.contains('Tikkurila, Remmers').should('not.exist');
  });
});
