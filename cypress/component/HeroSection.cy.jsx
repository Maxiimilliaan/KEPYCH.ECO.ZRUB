import React from 'react';
import HeroSection from '../../src/components/HeroSection';

describe('HeroSection Component Tests', () => {
  it('renders brand headline, CTA buttons, and all 4 feature pillars', () => {
    cy.mount(<HeroSection />);

    cy.contains('Власне деревообробне виробництво зрубів').should('be.visible');
    cy.contains('Ексклюзивні зруби, альтанки та будинки').should('be.visible');
    cy.contains('Еко-ліс').should('be.visible');
    cy.contains('Зруб (кругляк)').should('be.visible');
    cy.contains('Швидкий монтаж').should('be.visible');
    cy.contains('Гарантія').should('be.visible');
    cy.get('a[href="#catalog"]').should('contain.text', 'Переглянути каталог');
  });

  it('invokes onOpenQuiz callback when primary CTA button is clicked', () => {
    const onOpenQuiz = cy.stub().as('openQuizStub');
    cy.mount(<HeroSection onOpenQuiz={onOpenQuiz} />);

    cy.contains('Розрахувати ціну за 1 хвилину').click();
    cy.get('@openQuizStub').should('have.been.calledOnce');
  });
});
