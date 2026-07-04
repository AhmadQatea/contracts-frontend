import api from './axios';

export const templateApi = {
  getAll: async () => {
    const { data } = await api.get('/admin/templates');
    return data;
  },

  getById: async (id) => {
    const { data } = await api.get(`/admin/templates/${id}`);
    return data;
  },
};
