import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import RequestEditor from './components/RequestEditor';
import ResponseViewer from './components/ResponseViewer';
import { RequestData, Collection, ApiResponse } from './types/electron';

function App() {
  const [history, setHistory] = useState<RequestData[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [currentRequest, setCurrentRequest] = useState<RequestData>({
    id: '',
    name: 'Untitled Request',
    method: 'GET',
    url: '',
    headers: {},
    body: '',
    timestamp: Date.now()
  });
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load history and collections on mount
  useEffect(() => {
    loadHistory();
    loadCollections();
  }, []);

  const loadHistory = async () => {
    try {
      const savedHistory = await window.electronAPI.getSavedRequests();
      setHistory(savedHistory);
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  };

  const loadCollections = async () => {
    try {
      const savedCollections = await window.electronAPI.getCollections();
      setCollections(savedCollections);
    } catch (error) {
      console.error('Failed to load collections:', error);
    }
  };

  const handleSendRequest = async (method: string, url: string, headers: Record<string, string>, body: string) => {
    setIsLoading(true);
    setResponse(null);

    try {
      const result = await window.electronAPI.sendApiRequest(method, url, headers, body);
      setResponse(result);

      // Save to history
      const requestData: RequestData = {
        id: Date.now().toString(),
        name: url.split('?')[0].split('/').pop() || 'Untitled Request',
        method,
        url,
        headers,
        body,
        timestamp: Date.now()
      };

      await window.electronAPI.saveRequest(requestData);
      await loadHistory();
    } catch (error) {
      console.error('Request failed:', error);
      setResponse({
        status: 0,
        statusText: 'Error',
        headers: {},
        body: JSON.stringify({ error: 'Failed to send request' }, null, 2),
        responseTime: 0
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadRequest = (request: RequestData) => {
    setCurrentRequest(request);
    setResponse(null);
  };

  const handleCreateCollection = async (name: string) => {
    const newCollection: Collection = {
      id: Date.now().toString(),
      name,
      requests: []
    };

    await window.electronAPI.saveCollection(newCollection);
    await loadCollections();
  };

  const handleDeleteCollection = async (collectionId: string) => {
    await window.electronAPI.deleteCollection(collectionId);
    await loadCollections();
  };

  const handleAddToCollection = async (collectionId: string, request: RequestData) => {
    await window.electronAPI.addRequestToCollection(collectionId, request);
    await loadCollections();
  };

  const handleDeleteFromCollection = async (collectionId: string, requestId: string) => {
    await window.electronAPI.deleteRequestFromCollection(collectionId, requestId);
    await loadCollections();
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100">
      <Sidebar
        history={history}
        collections={collections}
        onLoadRequest={handleLoadRequest}
        onCreateCollection={handleCreateCollection}
        onDeleteCollection={handleDeleteCollection}
        onAddToCollection={handleAddToCollection}
        onDeleteFromCollection={handleDeleteFromCollection}
      />
      <div className="flex-1 flex flex-col">
        <RequestEditor
          initialRequest={currentRequest}
          onSendRequest={handleSendRequest}
          isLoading={isLoading}
        />
        <ResponseViewer response={response} isLoading={isLoading} />
      </div>
    </div>
  );
}

export default App;
