import axiosClient from './axiosClient';

export const catalogApi = {
  getProducts: async ({ category = 'all', search = '', sort = 'default' } = {}) => {
    const { data } = await axiosClient.get('/products', {
      params: { category, search, sort },
    });
    return data;
  },
  getProductById: async id => {
    const { data } = await axiosClient.get(`/products/${id}`);
    return data;
  },
};

export const portfolioApi = {
  getItems: async (category = 'all') => {
    const { data } = await axiosClient.get('/portfolio', {
      params: { category },
    });
    return data;
  },
};

export const authApi = {
  register: async payload => {
    const { data } = await axiosClient.post('/auth/register', payload);
    return data;
  },
  requestOtp: async identifier => {
    const { data } = await axiosClient.post('/auth/otp/request', { identifier });
    return data;
  },
  login: async credentials => {
    const { data } = await axiosClient.post('/auth/login', credentials);
    return data;
  },
  loginWithDiia: async () => {
    const { data } = await axiosClient.post('/auth/diia');
    return data;
  },
  getCurrentUser: async () => {
    const { data } = await axiosClient.get('/auth/me');
    return data.user;
  },
  logout: async () => {
    const { data } = await axiosClient.post('/auth/logout');
    return data;
  },
};

export const ordersApi = {
  getOrders: async () => {
    const { data } = await axiosClient.get('/orders');
    return data.orders;
  },
  createOrder: async orderPayload => {
    const { data } = await axiosClient.post('/orders', orderPayload);
    return data.order;
  },
  sendForemanMessage: async ({ orderId, text }) => {
    const { data } = await axiosClient.post(`/orders/${orderId}/messages`, { text });
    return data;
  },
};

export const camerasApi = {
  getCameras: async () => {
    const { data } = await axiosClient.get('/cameras');
    return data.cameras;
  },
};

export const consultationsApi = {
  createConsultation: async payload => {
    const { data } = await axiosClient.post('/consultations', payload);
    return data.request;
  },
};
