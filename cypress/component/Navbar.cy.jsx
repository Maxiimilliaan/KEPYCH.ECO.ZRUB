import React from 'react';
import Navbar from '../../src/components/Navbar';

describe('Navbar Component Tests', () => {
  it('renders guest controls, favorites badge, and triggers auth/portal callbacks', () => {
    cy.viewport(1280, 720);
    const onOpenAuth = cy.stub().as('openAuth');
    const onOpenPortal = cy.stub().as('openPortal');

    cy.mount(
      <Navbar
        isAuthenticated={false}
        user={null}
        favoritesCount={2}
        onOpenAuth={onOpenAuth}
        onOpenPortal={onOpenPortal}
      />
    );

    cy.contains('KEPYCH ECO ZRUB').should('be.visible');
    cy.contains('♥ 2').should('be.visible');

    cy.contains('Кабінет замовника (LIVE)').click();
    cy.get('@openPortal').should('have.been.calledOnce');

    cy.contains('Увійти в кабінет').click();
    cy.get('@openAuth').should('have.been.calledOnce');
  });

  it('renders authenticated user name and triggers logout callback', () => {
    cy.viewport(1280, 720);
    const onLogout = cy.stub().as('logoutStub');

    cy.mount(
      <Navbar
        isAuthenticated={true}
        user={{ fullName: 'Кепич Максим Васильович' }}
        favoritesCount={0}
        onOpenAuth={() => {}}
        onOpenPortal={() => {}}
        onLogout={onLogout}
      />
    );

    cy.contains('Кепич Максим').should('be.visible');
    cy.contains('button', 'Вийти').click();
    cy.get('@logoutStub').should('have.been.calledOnce');
  });

  it('switches language via dropdown and toggles mobile menu on narrow viewport', () => {
    cy.viewport(390, 800);
    const onOpenPortal = cy.stub().as('mobilePortal');
    const onOpenAuth = cy.stub().as('mobileAuth');

    cy.mount(
      <Navbar
        isAuthenticated={false}
        favoritesCount={1}
        onOpenAuth={onOpenAuth}
        onOpenPortal={onOpenPortal}
      />
    );

    // Language switcher
    cy.get('button[aria-label="Вибір мови"]').click();
    cy.contains('EN').click();
    cy.get('button[aria-label="Вибір мови"]').should('contain.text', 'EN');

    cy.get('button[aria-label="Вибір мови"]').click();
    cy.contains('DE').click();
    cy.get('button[aria-label="Вибір мови"]').should('contain.text', 'DE');

    // Mobile drawer
    cy.get('button[aria-label="Меню"]').click();
    cy.contains('🏡 Каталог (♥ 1)').should('exist');
    cy.contains('Кабінет замовника (LIVE)').click({ force: true });
    cy.get('@mobilePortal').should('have.been.calledOnce');
  });
});
