import api from './axios';

export const dashboardApi = {
  getActivities: async () => {
    const { data } = await api.get('/dashboard/activities');
    return data;
  },

  getChartData: async () => {
    const { data } = await api.get('/dashboard/chart');
    return data;
  },
};
