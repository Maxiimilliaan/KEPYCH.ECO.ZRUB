import React from 'react';
import WorkflowSteps from '../../src/components/WorkflowSteps';

describe('WorkflowSteps Component Tests', () => {
  it('renders heading and all 4 numbered workflow steps', () => {
    cy.mount(<WorkflowSteps />);

    cy.get('#steps').should('exist');
    cy.contains('4 простих кроки до результату').should('be.visible');
    cy.contains('Дзвінок або Квіз').should('be.visible');
    cy.contains('Ескіз & Кошторис').should('be.visible');
    cy.contains('Виробництво комплекту').should('be.visible');
    cy.contains('Доставка & Монтаж').should('be.visible');
  });
});
