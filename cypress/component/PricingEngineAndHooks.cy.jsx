import React, { useState } from 'react';
import {
  calculateDetailedEstimate,
  formatCurrencyUAH,
  validateEmailOrPhone,
  validateUkrainianPhone,
} from '../../src/services/pricingEngine';
import { useDebounce, useFavorites, useFetch, usePost } from '../../src/hooks';

function HooksTestHarness() {
  const [text, setText] = useState('альтанка');
  const debounced = useDebounce(text, 50);
  const { favoritesCount, toggleFavorite, isFavorite, clearFavorites } = useFavorites();
  const { data: fetchData, isLoading: fetchLoading } = useFetch('/products');
  const { execute: postExec, data: postData, isSuccess: postSuccess, reset } = usePost('/consultations');

  return (
    <div>
      <input data-cy="debounce-input" value={text} onChange={e => setText(e.target.value)} />
      <span data-cy="debounced-val">{debounced}</span>

      <span data-cy="fav-count">{favoritesCount}</span>
      <span data-cy="is-fav">{isFavorite('EZ-G01') ? 'yes' : 'no'}</span>
      <button data-cy="toggle-fav" onClick={() => toggleFavorite('EZ-G01')}>
        Toggle
      </button>
      <button data-cy="clear-fav" onClick={clearFavorites}>
        Clear
      </button>

      <span data-cy="fetch-status">{fetchLoading ? 'loading' : `items:${fetchData?.total ?? 0}`}</span>

      <button
        data-cy="post-btn"
        onClick={() => postExec({ name: 'Test', phone: '+380974004463' }).catch(() => {})}
      >
        Post
      </button>
      <button data-cy="post-reset" onClick={reset}>
        Reset
      </button>
      <span data-cy="post-status">{postSuccess ? postData?.request?.id : 'idle'}</span>
    </div>
  );
}

describe('PricingEngine & Custom Hooks Unit Tests', () => {
  it('calculates detailed estimates accurately across structure types, sizes, wood, roofs, extras & discount', () => {
    const baseGazebo = calculateDetailedEstimate({
      type: 'gazebo',
      size: 'compact',
      wood: 'spruce',
      roof: 'bitumen',
      extras: [],
      applyQuizDiscount: true,
    });
    expect(baseGazebo.structurePrice).to.eq(45000);
    expect(baseGazebo.discountAmount).to.eq(2250);
    expect(baseGazebo.totalPrice).to.eq(42750);
    expect(baseGazebo.advanceAmount + baseGazebo.remainingAmount).to.eq(baseGazebo.totalPrice);
    expect(baseGazebo.timberVolume).to.eq(4.5);

    const premiumHouse = calculateDetailedEstimate({
      type: 'house',
      size: 'large',
      wood: 'oak',
      roof: 'reed',
      extras: ['foundation', 'lighting'],
      applyQuizDiscount: false,
    });
    expect(premiumHouse.discountAmount).to.eq(0);
    expect(premiumHouse.roofSurcharge).to.eq(14000);
    expect(premiumHouse.extrasTotal).to.eq(13700);
    expect(premiumHouse.timberVolume).to.be.greaterThan(20);
  });

  it('validates Ukrainian phones, emails, and formats UAH currency', () => {
    expect(validateUkrainianPhone('+38 (097) 400-44-63')).to.eq(true);
    expect(validateUkrainianPhone('12345')).to.eq(false);
    expect(validateEmailOrPhone('maksym.kepych@student.uzhnu.edu.ua')).to.eq(true);
    expect(validateEmailOrPhone('+380974004463')).to.eq(true);
    expect(validateEmailOrPhone('')).to.eq(false);
    expect(formatCurrencyUAH(45000)).to.include('45');
    expect(formatCurrencyUAH(45000)).to.include('грн');
  });

  it('tests useDebounce, useFavorites, useFetch, and usePost custom hooks inside React component', () => {
    cy.clearLocalStorage();
    cy.intercept('GET', '/api/v1/products', {
      statusCode: 200,
      body: { items: [{ id: 'EZ-G01' }], total: 1 },
    }).as('hookGet');
    cy.intercept('POST', '/api/v1/consultations', {
      statusCode: 201,
      body: { request: { id: 'REQ-9999' } },
    }).as('hookPost');

    cy.mount(<HooksTestHarness />);

    cy.wait('@hookGet');
    cy.get('[data-cy="fetch-status"]').should('contain.text', 'items:1');

    // useDebounce
    cy.get('[data-cy="debounce-input"]').clear().type('зруб');
    cy.get('[data-cy="debounced-val"]').should('contain.text', 'зруб');

    // useFavorites
    cy.get('[data-cy="fav-count"]').should('contain.text', '0');
    cy.get('[data-cy="toggle-fav"]').click();
    cy.get('[data-cy="fav-count"]').should('contain.text', '1');
    cy.get('[data-cy="is-fav"]').should('contain.text', 'yes');
    cy.get('[data-cy="clear-fav"]').click();
    cy.get('[data-cy="fav-count"]').should('contain.text', '0');

    // usePost
    cy.get('[data-cy="post-btn"]').click();
    cy.wait('@hookPost');
    cy.get('[data-cy="post-status"]').should('contain.text', 'REQ-9999');
    cy.get('[data-cy="post-reset"]').click();
    cy.get('[data-cy="post-status"]').should('contain.text', 'idle');
  });
});
