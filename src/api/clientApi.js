import api from './axios';

export const clientApi = {
  getAll: async () => {
    const { data } = await api.get('/clients');
    return data;
  },

  getById: async (id) => {
    const { data } = await api.get(`/clients/${id}`);
    return data;
  },

  create: async (payload) => {
    const { data } = await api.post('/clients', payload);
    return data;
  },

  update: async (id, payload) => {
    const { data } = await api.put(`/clients/${id}`, payload);
    return data;
  },

  delete: async (id) => {
    await api.delete(`/clients/${id}`);
  },
};
