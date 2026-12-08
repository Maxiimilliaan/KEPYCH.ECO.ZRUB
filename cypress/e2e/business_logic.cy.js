describe('Lab 6 Business Logic, Custom Hooks & TanStack Query E2E', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/');
  });

  it('verifies catalog query, sorting, favorites, pricing engine, auth, orders and consultation POST', () => {
    // 1. Catalog: TanStack Query load + sorting + favorite toggle
    cy.get('#catalog').scrollIntoView();
    cy.contains('Альтанка з дикого смерекового зрубу').should('be.visible');
    cy.get('select[aria-label="Сортування каталогу"]').select('price-asc');
    cy.get('button[aria-label="Додати в обране"]').first().click();
    cy.contains('Обрані (1)').should('be.visible');
    cy.get('#catalog').scrollIntoView();
    cy.wait(300);
    cy.screenshot('01_catalog_filters_favorites', { capture: 'viewport' });

    // 2. Quiz Configurator: 3-step Dynamic Pricing Engine + extras
    cy.get('#quiz').scrollIntoView();
    cy.contains('Альтанку / Бесідку').click();
    cy.contains('Далі').click();
    cy.contains('Оптимальний розмір').click();
    cy.contains('Далі').click();
    cy.contains('Віковий карпатський дуб').click();
    cy.contains('Металочерепиця Ruukki').click();
    cy.contains('Ретро LED-освітлення та розетки').click();
    cy.contains('Детальний інженерний кошторис').should('be.visible');
    cy.wait(300);
    cy.screenshot('02_quiz_pricing_engine', { capture: 'viewport' });

    // 3. Submit Quiz -> triggers AuthModal (pending order flow) -> request OTP -> verify JWT login
    cy.contains('Оформити кошторис у кабінеті').click();
    cy.contains('Авторизація').should('be.visible');
    cy.contains('Надіслати новий код').click();
    cy.contains('Код надіслано через').should('be.visible');
    cy.wait(250);
    cy.screenshot('03_auth_modal_otp', { capture: 'viewport' });

    // 4. Sign in -> auto-creates new order via POST /orders -> opens ClientPortal
    cy.contains('Увійти в кабінет замовника').click();
    cy.contains('Ваші замовлення:').should('be.visible');
    cy.contains('#ZR-8842').should('be.visible');

    // Send a message to the foreman via POST /orders/:id/messages
    cy.get('input[placeholder*="Поставити питання бригадиру"]').type(
      'Доброго дня! Чи можливий монтаж на наступний четвер?'
    );
    cy.contains('button', 'Надіслати').click();
    cy.contains('Чи можливий монтаж на наступний четвер?').should('be.visible');
    cy.wait(300);
    cy.screenshot('04_client_portal_orders_chat', { capture: 'viewport' });

    // Close ClientPortal
    cy.contains('Закрити панель').click();

    // 5. Contact Consultation form via POST /consultations
    cy.get('#contacts').scrollIntoView();
    cy.get('input[placeholder="Як до вас звертатися?"]').type('Кепич Максим');
    cy.get('input[placeholder="+38 (097) 400-44-63"]').type('+380974004463');
    cy.get('textarea').type('Цікавить альтанка 4х5 м з монтажем в Ужгороді.');
    cy.contains('Отримати консультацію та 3D-ескіз').click();
    cy.contains('Дякуємо, Кепич Максим!').should('be.visible');
    cy.contains('#REQ-').should('be.visible');
    cy.get('#contacts').scrollIntoView();
    cy.wait(300);
    cy.screenshot('05_contact_consultation_post', { capture: 'viewport' });
  });
});
