import axios from 'axios';

const portalClient = axios.create({
  baseURL: '/api/client/portal',
  timeout: 30000,
});

portalClient.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

export const portalApi = {
  getContract: async (token) => {
    const { data } = await portalClient.get(`/${token}`);
    return data.data ?? data;
  },

  confirm: async (token, formData) => {
    const { data } = await portalClient.post(`/${token}/confirm`, formData);
    return data.data ?? data;
  },

  approve: async (token, payload) => {
    const { data } = await portalClient.post(`/${token}/approve`, {
      ...payload,
      terms_accepted: payload.terms_accepted === true || payload.terms_accepted === 'on' || payload.terms_accepted === 1,
    });
    return data.data ?? data;
  },

  reject: async (token, modificationNotes) => {
    const { data } = await portalClient.post(`/${token}/reject`, {
      modification_notes: modificationNotes,
    });
    return data.data ?? data;
  },

  getAddendum: async (token) => {
    const { data } = await portalClient.get(`/addendum/${token}`);
    return data.data ?? data;
  },

  approveAddendum: async (token) => {
    const { data } = await portalClient.post(`/addendum/${token}/approve`);
    return data.data ?? data;
  },

  rejectAddendum: async (token) => {
    const { data } = await portalClient.post(`/addendum/${token}/reject`);
    return data.data ?? data;
  },
};
