import { contextBridge, ipcRenderer } from 'electron';

export interface ApiRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
}

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, any>;
  body: string;
  responseTime: number;
}

export interface RequestData {
  id: string;
  name: string;
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
  timestamp: number;
}

export interface Collection {
  id: string;
  name: string;
  requests: RequestData[];
}

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Send API Request
  sendApiRequest: (method: string, url: string, headers: Record<string, string>, body: string): Promise<ApiResponse> => {
    return ipcRenderer.invoke('send-api-request', method, url, headers, body);
  },

  // Save Request to History
  saveRequest: (requestData: RequestData): Promise<{ success: boolean }> => {
    return ipcRenderer.invoke('save-request', requestData);
  },

  // Get Saved Requests (History)
  getSavedRequests: (): Promise<RequestData[]> => {
    return ipcRenderer.invoke('get-saved-requests');
  },

  // Get Collections
  getCollections: (): Promise<Collection[]> => {
    return ipcRenderer.invoke('get-collections');
  },

  // Save Collection
  saveCollection: (collection: Collection): Promise<{ success: boolean }> => {
    return ipcRenderer.invoke('save-collection', collection);
  },

  // Delete Collection
  deleteCollection: (collectionId: string): Promise<{ success: boolean }> => {
    return ipcRenderer.invoke('delete-collection', collectionId);
  },

  // Add Request to Collection
  addRequestToCollection: (collectionId: string, requestData: RequestData): Promise<{ success: boolean; error?: string }> => {
    return ipcRenderer.invoke('add-request-to-collection', collectionId, requestData);
  },

  // Delete Request from Collection
  deleteRequestFromCollection: (collectionId: string, requestId: string): Promise<{ success: boolean; error?: string }> => {
    return ipcRenderer.invoke('delete-request-from-collection', collectionId, requestId);
  }
});
