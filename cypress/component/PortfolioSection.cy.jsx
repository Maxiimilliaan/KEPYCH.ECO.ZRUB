import React from 'react';
import PortfolioSection from '../../src/components/PortfolioSection';

const mockPortfolio = [
  {
    id: 1,
    category: 'gazebo',
    title: 'Літня альтанка з бруса',
    location: 'м. Ужгород',
    image: '/photo/besed.jpg',
    desc: 'Альтанка 3×4 м з бітумною черепицею.',
  },
  {
    id: 2,
    category: 'house',
    title: 'Дачний котедж зі зрубу',
    location: 'м. Яремче',
    image: '/photo/dim.jpg',
    desc: 'Двоповерховий котедж із карпатської смереки.',
  },
];

describe('PortfolioSection Component Tests', () => {
  it('fetches portfolio items, filters by category, and navigates lightbox modal', () => {
    cy.intercept('GET', '/api/v1/portfolio*', req => {
      const cat = req.query.category || 'all';
      const items = cat === 'all' ? mockPortfolio : mockPortfolio.filter(i => i.category === cat);
      req.reply({
        statusCode: 200,
        body: {
          items,
          counts: { all: 2, gazebo: 1, house: 1, swing: 0, custom: 0 },
        },
      });
    }).as('getPortfolio');

    cy.mountWithProviders(<PortfolioSection />);
    cy.wait('@getPortfolio');

    cy.contains("Галерея наших об'єктів (2)").should('be.visible');

    // Open lightbox on first item and test Next / Prev / Escape
    cy.get('#portfolio img').first().click({ force: true });
    cy.contains('1 / 2').should('be.visible');
    cy.get('button[aria-label="Наступне фото"]').click();
    cy.contains('2 / 2').should('be.visible');
    cy.get('button[aria-label="Попереднє фото"]').click();
    cy.contains('1 / 2').should('be.visible');
    cy.get('body').type('{esc}');
    cy.contains('1 / 2').should('not.exist');

    // Filter by category
    cy.contains('Альтанки (1)').click();
    cy.wait('@getPortfolio');
    cy.get('#portfolio img').should('have.length', 1);
  });

  it('displays error banner and supports retry on API failure', () => {
    cy.intercept('GET', '/api/v1/portfolio*', {
      statusCode: 500,
      body: { message: 'Сервер галереї тимчасово недоступний' },
    }).as('portfolioErr');

    cy.mountWithProviders(<PortfolioSection />);
    cy.wait('@portfolioErr');
    cy.contains('Сервер галереї тимчасово недоступний').should('be.visible');
    cy.contains('Повторити запит').should('be.visible');
  });
});
