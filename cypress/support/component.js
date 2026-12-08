import React from 'react';
import '../../src/index.css';
import '@cypress/code-coverage/support';
import { mount } from 'cypress/react18';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../../src/context/AuthContext';

Cypress.Commands.add('mount', mount);

Cypress.Commands.add('mountWithProviders', (component, options = {}) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

  const wrapped = React.createElement(
    QueryClientProvider,
    { client: queryClient },
    React.createElement(AuthProvider, null, component)
  );

  return mount(wrapped, options);
});
