import apiClient from '@/utils/apiClient';

export const commonService = {
  createFolder: async (name: string, folder?: string): Promise<{ _id: string }> => {
    const response = await apiClient.post(`/folders`, { name, folder });
    return response.data;
  },
  getFolders: async (): Promise<{ _id: string; name: string }[]> => {
    const response = await apiClient.get(`/folders`);
    return response.data;
  },

  getFolderById: async (id: string): Promise<{ _id: string; name: string; deleted: boolean }> => {
    const response = await apiClient.get(`/folders/${id}`);
    return response.data;
  },

  updateFolder: async (
    id: string,
    name: string,
    parent?: string,
    deleted?: boolean,
  ): Promise<{ _id: string; name: string }> => {
    const response = await apiClient.post(`/folders/${id}`, { name, parent, deleted });
    return response.data;
  },

  deleteFolder: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.post(`/folders/${id}`, {
      deleted: true,
    });
    return response.data;
  },
};
