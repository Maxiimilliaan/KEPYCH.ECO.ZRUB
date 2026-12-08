import React from 'react';
import ProductModal from '../../src/components/ProductModal';

const sampleProduct = {
  id: 'EZ-G01',
  name: 'Альтанка з дикого смерекового зрубу',
  desc: 'Масивна карпатська альтанка ручної рубки з канадським замком.',
  material: 'Карпатська смерека Ø24–28 см',
  size: '3×4 м, 4×5 м (12–20 м²)',
  price: 'від 45 000 грн',
  priceValue: 45000,
  image: '/photo/besed.jpg',
};

describe('ProductModal Component Tests', () => {
  it('renders nothing when closed or product is null', () => {
    cy.mount(<ProductModal product={null} isOpen={false} onClose={() => {}} onOrder={() => {}} />);
    cy.contains('Альтанка з дикого смерекового зрубу').should('not.exist');
  });

  it('renders product technical passport and invokes onOrder and onClose callbacks', () => {
    const onClose = cy.stub().as('closeStub');
    const onOrder = cy.stub().as('orderStub');

    cy.mount(
      <ProductModal product={sampleProduct} isOpen={true} onClose={onClose} onOrder={onOrder} />
    );

    cy.contains('Альтанка з дикого смерекового зрубу').should('be.visible');
    cy.contains('EZ-G01').should('be.visible');
    cy.contains('від 45 000 грн').should('be.visible');
    cy.contains('Канадська чаша з шипом').should('be.visible');

    cy.contains('Замовити розрахунок').click();
    cy.get('@orderStub').should('have.been.calledOnceWith', sampleProduct);
    cy.get('@closeStub').should('have.been.calledOnce');
  });

  it('closes modal when Escape key or close button is pressed', () => {
    const onClose = cy.stub().as('escClose');
    cy.mount(
      <ProductModal product={sampleProduct} isOpen={true} onClose={onClose} onOrder={() => {}} />
    );

    cy.get('body').type('{esc}');
    cy.get('@escClose').should('have.been.calledOnce');

    cy.get('button[aria-label="Закрити"]').click();
    cy.get('@escClose').should('have.been.calledTwice');
  });
});
