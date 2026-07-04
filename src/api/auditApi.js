import api from './axios';

export const auditApi = {
  getAll: async (filters = {}) => {
    const { data } = await api.get('/audit-logs', { params: filters });
    return data;
  },
};
