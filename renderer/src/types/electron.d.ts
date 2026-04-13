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

export interface ElectronAPI {
  sendApiRequest: (method: string, url: string, headers: Record<string, string>, body: string) => Promise<ApiResponse>;
  saveRequest: (requestData: RequestData) => Promise<{ success: boolean }>;
  getSavedRequests: () => Promise<RequestData[]>;
  getCollections: () => Promise<Collection[]>;
  saveCollection: (collection: Collection) => Promise<{ success: boolean }>;
  deleteCollection: (collectionId: string) => Promise<{ success: boolean }>;
  addRequestToCollection: (collectionId: string, requestData: RequestData) => Promise<{ success: boolean; error?: string }>;
  deleteRequestFromCollection: (collectionId: string, requestId: string) => Promise<{ success: boolean; error?: string }>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
