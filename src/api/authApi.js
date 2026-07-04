import api from './axios';

export const authApi = {
  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    return { user: data.user, token: data.token };
  },

  logout: async () => {
    try {
      await api.post('/admin/logout');
    } catch {
      // ignore if token already invalid
    }
  },
};
