import React from 'react';
import AuthModal from '../../src/components/AuthModal';

const mockUser = {
  id: 'usr-kepych-01',
  fullName: 'Кепич Максим Васильович',
  email: 'maksym.kepych@student.uzhnu.edu.ua',
  phone: '+380974004463',
  role: 'client',
  authProvider: 'OTP Verification (Express JWT)',
  verified: true,
};

describe('AuthModal Component Tests', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it('returns null when isOpen is false', () => {
    cy.mountWithProviders(<AuthModal isOpen={false} onClose={() => {}} onSuccess={() => {}} />);
    cy.contains('Авторизація').should('not.exist');
  });

  it('requests OTP code and completes OTP login successfully', () => {
    cy.intercept('POST', '/api/v1/auth/otp/request', {
      statusCode: 200,
      body: { sent: true, channel: 'Email / Telegram', demoCode: '771122', expiresInSeconds: 180 },
    }).as('otpReq');

    cy.intercept('POST', '/api/v1/auth/login', {
      statusCode: 200,
      body: { user: mockUser, token: 'jwt.demo.token' },
    }).as('loginReq');

    cy.intercept('GET', '/api/v1/auth/me', {
      statusCode: 200,
      body: { user: mockUser },
    });

    const handleSuccess = cy.stub().as('successHandler');
    cy.mountWithProviders(
      <AuthModal
        isOpen={true}
        onClose={() => {}}
        onSuccess={handleSuccess}
        hasPendingOrder={true}
      />
    );

    cy.contains('Авторизація').should('be.visible');
    cy.contains('Надіслати новий код').click();
    cy.wait('@otpReq');
    cy.contains('771122').should('be.visible');

    cy.get('button[type="submit"]').click();
    cy.wait('@loginReq');
    cy.get('@successHandler').should('have.been.calledOnce');
  });

  it('validates registration fields and registers a new client via POST /auth/register', () => {
    cy.intercept('POST', '/api/v1/auth/register', {
      statusCode: 201,
      body: { user: { ...mockUser, fullName: 'Олена Коваль' }, token: 'jwt.reg.token' },
    }).as('registerReq');

    const handleSuccess = cy.stub().as('regSuccess');
    cy.mountWithProviders(
      <AuthModal isOpen={true} onClose={() => {}} onSuccess={handleSuccess} />
    );

    cy.contains('button', 'Реєстрація').click();
    cy.contains('Реєстрація клієнта').should('be.visible');

    // Trigger client validation error first
    cy.get('button[type="submit"]').click();
    cy.contains("Вкажіть повне ім'я").should('be.visible');

    cy.get('input[placeholder="Іван Карпенко"]').type('Олена Коваль');
    cy.get('input[placeholder="client@uzhnu.edu.ua"]').clear().type('olena@uzhnu.edu.ua');
    cy.get('input[placeholder="••••••••"]').type('Secret123');
    cy.get('button[type="submit"]').click();

    cy.wait('@registerReq');
    cy.get('@regSuccess').should('have.been.calledOnce');
  });

  it('supports Diia SSO login and password tab switching', () => {
    cy.intercept('POST', '/api/v1/auth/diia', {
      statusCode: 200,
      body: { user: { ...mockUser, authProvider: 'Дія.Підпис SSO' }, token: 'jwt.diia.token' },
    }).as('diiaReq');

    const handleSuccess = cy.stub().as('diiaSuccess');
    const handleClose = cy.stub().as('closeStub');

    cy.mountWithProviders(
      <AuthModal isOpen={true} onClose={handleClose} onSuccess={handleSuccess} />
    );

    cy.contains('button', 'Пароль').click();
    cy.contains('Пароль доступу:').should('be.visible');

    cy.contains('Увійти через Дія.Підпис / Google ID').click();
    cy.wait('@diiaReq');
    cy.get('@diiaSuccess').should('have.been.calledOnce');

    cy.get('button[aria-label="Закрити вікно авторизації"]').click();
    cy.get('@closeStub').should('have.been.calledOnce');
  });
});
