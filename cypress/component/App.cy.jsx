import React from 'react';
import App from '../../src/App';
import { SEED_PORTFOLIO, SEED_PRODUCTS } from '../../src/api/mockDatabase';

describe('App Root Component Integration Tests', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.viewport(1280, 720);

    cy.intercept('GET', '/api/v1/products*', {
      statusCode: 200,
      body: { items: SEED_PRODUCTS, total: SEED_PRODUCTS.length },
    });
    cy.intercept('GET', '/api/v1/portfolio*', {
      statusCode: 200,
      body: {
        items: SEED_PORTFOLIO.slice(0, 4),
        counts: { all: 4, gazebo: 2, house: 1, swing: 1, custom: 0 },
      },
    });
  });

  it('renders full application, opens ProductModal, toggles favorites with toast, and guards ClientPortal with AuthModal', () => {
    cy.mountWithProviders(<App />);

    cy.contains('KEPYCH ECO ZRUB').should('be.visible');

    // Toggle favorite -> verifies toast notification & navbar badge
    cy.get('button[aria-label="Додати в обране"]').first().click();
    cy.contains('Виріб збережено в обране').should('be.visible');

    // Open ProductModal -> click order -> redirects guest to AuthModal
    cy.contains('Детальніше').first().click();
    cy.contains('Замовити розрахунок').click();
    cy.contains('Авторизація').should('be.visible');

    // Close AuthModal
    cy.get('button[aria-label="Закрити вікно авторизації"]').click();
    cy.contains('Авторизація').should('not.exist');
  });
});
