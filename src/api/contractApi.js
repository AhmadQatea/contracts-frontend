import api from './axios';
import { useAuthStore } from '../store/authStore';

async function fetchPdfBuffer(id, pdfUrl) {
  let data;

  if (pdfUrl) {
    const token = useAuthStore.getState().token;
    const response = await fetch(pdfUrl, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) {
      throw new Error('Failed to fetch PDF');
    }
    data = await response.arrayBuffer();
  } else {
    const response = await api.get(`/contracts/${id}/pdf`, {
      responseType: 'arraybuffer',
      headers: { Accept: 'application/pdf' },
    });
    data = response.data;
  }

  const bytes = new Uint8Array(data);
  const signature = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (bytes.length < 4 || signature !== '%PDF') {
    throw new Error('Invalid PDF file');
  }

  return data;
}

function buildContractFormData(data) {
  const formData = new FormData();
  const fields = [
    'client', 'client_id', 'projectTitle', 'projectDescription',
    'functionalRequirements', 'technicalDetails', 'price', 'duration',
    'scopeIncluded', 'scopeExcluded', 'template',
  ];

  fields.forEach((key) => {
    if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
      formData.append(key, data[key]);
    }
  });

  (data.attachments || []).forEach((item) => {
    const file = item.file ?? item;
    if (file instanceof File) {
      formData.append('attachments[]', file);
    }
  });

  return formData;
}

export const contractApi = {
  getAll: async () => {
    const { data } = await api.get('/contracts');
    return data;
  },

  getById: async (id) => {
    const { data } = await api.get(`/contracts/${id}`);
    return data;
  },

  getByStatus: async (status) => {
    const { data } = await api.get('/contracts', { params: { status } });
    return data;
  },

  search: async ({ query = '', status = '', clientName = null, page = 1, pageSize = 10 } = {}) => {
    const { data } = await api.get('/contracts/search', {
      params: { query, status, clientName, page, pageSize },
    });
    return data;
  },

  getActivityLog: async (contractId) => {
    const { data } = await api.get(`/contracts/${contractId}/activity-log`);
    return data;
  },

  create: async (payload) => {
    const hasFiles = (payload.attachments || []).some((a) => a?.file instanceof File);
    if (hasFiles) {
      const { data } = await api.post('/contracts', buildContractFormData(payload));
      return data;
    }
    const { data } = await api.post('/contracts', payload);
    return data;
  },

  update: async (id, payload) => {
    const { data } = await api.put(`/contracts/${id}`, payload);
    return data;
  },

  delete: async (id) => {
    await api.delete(`/contracts/${id}`);
  },

  submitForVerification: async (id) => {
    const { data } = await api.post(`/contracts/${id}/send-link`, { method: 'email' });
    return data;
  },

  verify: async (id) => {
    const { data } = await api.post(`/contracts/${id}/verify`);
    return data;
  },

  reject: async (id, reason) => {
    const { data } = await api.post(`/contracts/${id}/reject`, { reason });
    return data;
  },

  approve: async (id, approvalData) => {
    const { data } = await api.post(`/contracts/${id}/approve`, approvalData);
    return data;
  },

  archive: async (id) => {
    const { data } = await api.post(`/contracts/${id}/archive`);
    return data;
  },

  generatePdf: async (id) => {
    const { data } = await api.post(`/contracts/${id}/generate-pdf`);
    return data;
  },

  getPdfPreviewUrl: async (id, pdfUrl) => {
    const data = await fetchPdfBuffer(id, pdfUrl);
    const blob = new Blob([data], { type: 'application/pdf' });
    return URL.createObjectURL(blob);
  },

  downloadPdf: async (id, filename, pdfUrl) => {
    const data = await fetchPdfBuffer(id, pdfUrl);
    const blob = new Blob([data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename ? `${filename}.pdf` : `${id}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  sendExternalLink: async (id, method = 'email') => {
    const { data } = await api.post(`/contracts/${id}/send-link`, { method });
    return data;
  },

  uploadSignedCopy: async (id, fileOrName) => {
    const formData = new FormData();
    if (fileOrName instanceof File) {
      formData.append('file', fileOrName);
    } else {
      formData.append('fileName', fileOrName);
    }
    const { data } = await api.post(`/contracts/${id}/upload-signed`, formData);
    return data;
  },

  getStats: async () => {
    const { data } = await api.get('/dashboard/stats');
    return data;
  },

  sendPdf: async (id) => {
    const { data } = await api.post(`/contracts/${id}/send-pdf`);
    return data;
  },

  deleteArchived: async (id) => {
    const { data } = await api.delete(`/contracts/${id}/archived`);
    return data;
  },

  deleteAllArchived: async () => {
    const { data } = await api.delete('/contracts/archived');
    return data;
  },
};
