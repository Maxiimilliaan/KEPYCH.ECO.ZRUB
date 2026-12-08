import React from 'react';
import QuizConfigurator from '../../src/components/QuizConfigurator';

describe('QuizConfigurator Component Tests', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it('walks through all 3 steps, calculates itemized estimate with extras & -5% discount, and calls onCompleteQuiz', () => {
    const onCompleteQuiz = cy.stub().as('completeQuiz');
    cy.mount(<QuizConfigurator onCompleteQuiz={onCompleteQuiz} />);

    // Step 1
    cy.contains('Крок 1 з 3').should('be.visible');
    cy.contains('Будинок / Лазню зі зрубу').click();
    cy.contains('Далі').click();

    // Step 2
    cy.contains('Крок 2 з 3').should('be.visible');
    cy.contains('Оптимальний розмір').click();
    cy.contains('Назад').click();
    cy.contains('Крок 1 з 3').should('be.visible');
    cy.contains('Далі').click();
    cy.contains('Далі').click();

    // Step 3: wood, roof & extras
    cy.contains('Крок 3 з 3').should('be.visible');
    cy.contains('Високогірна сосна').click();
    cy.contains('Металочерепиця Ruukki').click();
    cy.contains('Ретро LED-освітлення та розетки').click();
    cy.contains('Детальний інженерний кошторис').should('be.visible');
    cy.contains('Знижка квізу (-5%):').should('be.visible');

    // Finish quiz
    cy.contains('Оформити кошторис у кабінеті').click();
    cy.get('@completeQuiz').should('have.been.calledOnce');
  });

  it('restores saved configuration from localStorage on mount', () => {
    window.localStorage.setItem(
      'kepych_quiz_data',
      JSON.stringify({ step: 2, type: 'swing', size: 'medium', wood: 'oak', roof: 'metal', extras: ['lighting'] })
    );

    cy.mount(<QuizConfigurator />);
    cy.contains('Крок 2 з 3').should('be.visible');
  });
});
