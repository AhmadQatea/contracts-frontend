import api from './axios';

export const addendumApi = {
  getAll: async () => {
    const { data } = await api.get('/addendums');
    return data;
  },

  getById: async (id) => {
    const { data } = await api.get(`/addendums/${id}`);
    return data;
  },

  create: async (payload) => {
    const { data } = await api.post('/addendums', payload);
    return data;
  },

  sendToClient: async (id) => {
    const { data } = await api.post(`/addendums/${id}/send`);
    return data;
  },

  approve: async (id) => {
    const { data } = await api.post(`/addendums/${id}/approve`);
    return data;
  },

  reject: async (id) => {
    const { data } = await api.post(`/addendums/${id}/reject`);
    return data;
  },

  cancel: async (id) => {
    const { data } = await api.post(`/addendums/${id}/cancel`);
    return data;
  },
};
