import api from './axios';
import { templateApi } from './templateApi';

export const settingsApi = {
  getAll: async () => {
    const { data } = await api.get('/admin/settings');
    return data;
  },

  update: async (settings) => {
    const { data } = await api.put('/admin/settings', { settings });
    return data;
  },

  getTemplates: () => templateApi.getAll(),
};
