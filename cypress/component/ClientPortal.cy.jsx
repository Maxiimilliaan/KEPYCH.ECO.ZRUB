import React from 'react';
import ClientPortal from '../../src/components/ClientPortal';
import { STORAGE_KEYS } from '../../src/api/mockDatabase';

const demoUser = {
  id: 'usr-kepych-01',
  fullName: 'Кепич Максим Васильович',
  email: 'maksym.kepych@student.uzhnu.edu.ua',
  phone: '+380974004463',
  authProvider: 'Password (bcrypt + JWT)',
};

const demoOrders = [
  {
    id: 'ZR-8842',
    passportNumber: '№ ТП-8842',
    title: 'Альтанка з дикого зрубу (4×5 м)',
    createdAt: '18.10.2026',
    progressPercent: 75,
    currentStage: 4,
    specs: {
      dimensions: '4.0 × 5.0 м (20 м²)',
      material: 'Зимова смерека Ø24–28 см',
      cutType: 'Канадська чаша з шипом',
      roof: 'Бітумна черепиця Shinglas',
      coating: 'Масло-віск Tikkurila Valtti',
      foreman: 'М. Федак (бригада №3)',
    },
    financials: { total: 68000, advance: 34000, advancePaid: true, remaining: 34000 },
    messages: [
      {
        id: 'm1',
        author: 'М. Федак (бригадир)',
        role: 'foreman',
        text: 'Зруб на стапелі готовий на 75%.',
        timestamp: '10:15',
      },
    ],
  },
  {
    id: 'ZR-9100',
    passportNumber: '№ ТП-9100',
    title: 'Садова гойдалка з дуба',
    createdAt: '08.12.2026',
    progressPercent: 18,
    currentStage: 1,
    specs: {
      dimensions: '2.0 × 1.8 м',
      material: 'Карпатський дуб',
      cutType: 'Канадська чаша',
      roof: 'Бітумна черепиця Shinglas',
      coating: 'Лляна олія',
      foreman: 'М. Федак (бригада №3)',
    },
    financials: { total: 21000, advance: 10500, advancePaid: false, remaining: 10500 },
    messages: [],
  },
];

const demoCameras = [
  { id: 'cam1', name: 'Live Cam #01: Цех', loc: 'Цех №1', resolution: '1080p', preview: '/photo/16.jpg' },
  { id: 'cam2', name: 'Live Cam #02 (1080p)', loc: 'Стапель №2', resolution: '1080p', preview: '/photo/besedka.png' },
  { id: 'cam3', name: 'Live Cam #03: Склад', loc: 'Склад', resolution: '720p', preview: '/photo/6.jpg' },
];

describe('ClientPortal Component Tests', () => {
  beforeEach(() => {
    window.localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'jwt.valid.token');
    window.localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(demoUser));

    cy.intercept('GET', '/api/v1/auth/me', { statusCode: 200, body: { user: demoUser } });
    cy.intercept('GET', '/api/v1/orders', { statusCode: 200, body: { orders: demoOrders } }).as('getOrders');
    cy.intercept('GET', '/api/v1/cameras', { statusCode: 200, body: { cameras: demoCameras } }).as('getCameras');
  });

  it('renders nothing when closed', () => {
    cy.mountWithProviders(<ClientPortal isOpen={false} onClose={() => {}} />);
    cy.contains('Кабінет замовника').should('not.exist');
  });

  it('loads orders, switches between orders and cameras, sends foreman message, and triggers logout/close', () => {
    const updatedOrder = {
      ...demoOrders[0],
      messages: [
        ...demoOrders[0].messages,
        { id: 'm2', author: demoUser.fullName, role: 'client', text: 'Коли доставка?', timestamp: '12:00' },
      ],
    };
    cy.intercept('POST', '/api/v1/orders/ZR-8842/messages', {
      statusCode: 201,
      body: { message: updatedOrder.messages[1], order: updatedOrder },
    }).as('sendMsg');

    const onClose = cy.stub().as('closePortal');
    const onLogout = cy.stub().as('logoutPortal');

    cy.mountWithProviders(
      <ClientPortal isOpen={true} onClose={onClose} onLogout={onLogout} initialOrderId="ZR-8842" />
    );

    cy.wait('@getOrders');
    cy.wait('@getCameras');

    cy.contains('Замовлення #ZR-8842').should('be.visible');
    cy.contains('Готовність: 75%').should('be.visible');

    // Switch live camera
    cy.contains('Камера 1').click();
    cy.contains('Live Cam #01: Цех').should('be.visible');

    // Send message to foreman
    cy.get('input[placeholder*="Поставити питання бригадиру"]').type('Коли доставка?');
    cy.contains('button', 'Надіслати').click();
    cy.wait('@sendMsg');
    cy.contains('Коли доставка?').should('be.visible');

    // Switch to second order
    cy.contains('#ZR-9100 • 18%').scrollIntoView().click();
    cy.contains('Замовлення #ZR-9100').scrollIntoView().should('be.visible');

    // Logout & Close callbacks
    cy.contains('button', 'Вийти').scrollIntoView().click();
    cy.get('@logoutPortal').should('have.been.calledOnce');

    cy.contains('Закрити панель').scrollIntoView().click();
    cy.get('@closePortal').should('have.been.calledOnce');
  });
});
