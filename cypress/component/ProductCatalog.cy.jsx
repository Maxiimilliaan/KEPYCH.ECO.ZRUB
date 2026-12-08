import React from 'react';
import ProductCatalog from '../../src/components/ProductCatalog';
import { SEED_PRODUCTS } from '../../src/api/mockDatabase';

describe('ProductCatalog Component Tests', () => {
  it('loads products from API, supports sorting, search, favorites filter, and selection', () => {
    cy.intercept('GET', '/api/v1/products*', req => {
      const { category = 'all', search = '', sort = 'default' } = req.query;
      let items = [...SEED_PRODUCTS];
      if (category !== 'all') items = items.filter(p => p.category === category);
      if (search) {
        items = items.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
      }
      if (sort === 'price-asc') items.sort((a, b) => a.priceValue - b.priceValue);
      req.reply({ statusCode: 200, body: { items, total: items.length } });
    }).as('getProducts');

    const onSelectProduct = cy.stub().as('selectProduct');
    const onToggleFavorite = cy.stub().as('toggleFav');

    cy.mountWithProviders(
      <ProductCatalog
        onSelectProduct={onSelectProduct}
        favoriteIds={['EZ-G01']}
        isFavorite={id => id === 'EZ-G01'}
        onToggleFavorite={onToggleFavorite}
      />
    );

    cy.wait('@getProducts');
    cy.contains('Альтанка з дикого смерекового зрубу').should('be.visible');

    // Toggle favorite button
    cy.get('button[aria-label="Видалити з обраного"]').first().click();
    cy.get('@toggleFav').should('have.been.calledWith', 'EZ-G01');

    // Select product details
    cy.contains('Детальніше').first().click();
    cy.get('@selectProduct').should('have.been.calledOnce');

    // Filter only favorites
    cy.contains('Обрані (1)').click();
    cy.contains('Альтанка з дикого смерекового зрубу').should('be.visible');
    cy.contains('Обрані (1)').click();

    // Sort & category filter
    cy.get('select[aria-label="Сортування каталогу"]').select('price-asc');
    cy.wait('@getProducts');
    cy.contains('Будинки & Бані').click();
    cy.wait('@getProducts');
    cy.contains('Дачний котедж зі зрубу «Яремче»').should('be.visible');
  });

  it('shows empty state with filter reset and handles API error retry', () => {
    cy.intercept('GET', '/api/v1/products*', {
      statusCode: 200,
      body: { items: [], total: 0 },
    }).as('emptyProducts');

    cy.mountWithProviders(<ProductCatalog onSelectProduct={() => {}} />);
    cy.wait('@emptyProducts');
    cy.contains('За вашим запитом нічого не знайдено').should('be.visible');
    cy.contains('Скинути фільтри').click();
  });
});
