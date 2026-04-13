import { useState, useEffect } from 'react';
import { Send, Plus, Trash2 } from 'lucide-react';
import { RequestData } from '../types/electron';

interface RequestEditorProps {
  initialRequest: RequestData;
  onSendRequest: (method: string, url: string, headers: Record<string, string>, body: string) => void;
  isLoading: boolean;
}

interface HeaderRow {
  key: string;
  value: string;
  enabled: boolean;
}

const RequestEditor = ({ initialRequest, onSendRequest, isLoading }: RequestEditorProps) => {
  const [method, setMethod] = useState(initialRequest.method);
  const [url, setUrl] = useState(initialRequest.url);
  const [activeTab, setActiveTab] = useState<'headers' | 'body'>('headers');
  const [headers, setHeaders] = useState<HeaderRow[]>([]);
  const [body, setBody] = useState(initialRequest.body);

  useEffect(() => {
    setMethod(initialRequest.method);
    setUrl(initialRequest.url);
    setBody(initialRequest.body);
    
    // Convert headers object to array
    const headerRows: HeaderRow[] = Object.entries(initialRequest.headers || {}).map(([key, value]) => ({
      key,
      value,
      enabled: true
    }));
    
    // Add empty row if no headers
    if (headerRows.length === 0) {
      headerRows.push({ key: '', value: '', enabled: true });
    }
    
    setHeaders(headerRows);
  }, [initialRequest]);

  const handleAddHeader = () => {
    setHeaders([...headers, { key: '', value: '', enabled: true }]);
  };

  const handleRemoveHeader = (index: number) => {
    setHeaders(headers.filter((_, i) => i !== index));
  };

  const handleHeaderChange = (index: number, field: 'key' | 'value' | 'enabled', value: string | boolean) => {
    const newHeaders = [...headers];
    newHeaders[index] = { ...newHeaders[index], [field]: value };
    setHeaders(newHeaders);
  };

  const handleSend = () => {
    // Convert headers array to object, only including enabled headers with keys
    const headersObject: Record<string, string> = {};
    headers.forEach(header => {
      if (header.enabled && header.key.trim()) {
        headersObject[header.key.trim()] = header.value;
      }
    });

    onSendRequest(method, url, headersObject, body);
  };

  const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'];

  return (
    <div className="flex-1 flex flex-col border-b border-gray-700">
      {/* Request Line */}
      <div className="p-4 bg-gray-800 border-b border-gray-700">
        <div className="flex gap-3">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="px-3 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500 font-mono text-sm"
          >
            {methods.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter request URL"
            className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500"
            onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleSend()}
          />
          
          <button
            onClick={handleSend}
            disabled={isLoading || !url.trim()}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded font-semibold flex items-center gap-2 transition-colors"
          >
            <Send size={18} />
            {isLoading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-700 bg-gray-800">
        <button
          onClick={() => setActiveTab('headers')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'headers'
              ? 'text-blue-400 border-b-2 border-blue-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Headers
        </button>
        <button
          onClick={() => setActiveTab('body')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'body'
              ? 'text-blue-400 border-b-2 border-blue-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Body
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto bg-gray-850 p-4">
        {activeTab === 'headers' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-300">Request Headers</h3>
              <button
                onClick={handleAddHeader}
                className="flex items-center gap-1 px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 rounded transition-colors"
              >
                <Plus size={14} />
                Add Header
              </button>
            </div>

            <div className="space-y-2">
              {headers.map((header, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={header.enabled}
                    onChange={(e) => handleHeaderChange(index, 'enabled', e.target.checked)}
                    className="w-4 h-4"
                  />
                  <input
                    type="text"
                    value={header.key}
                    onChange={(e) => handleHeaderChange(index, 'key', e.target.value)}
                    placeholder="Header name"
                    className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500 text-sm"
                  />
                  <input
                    type="text"
                    value={header.value}
                    onChange={(e) => handleHeaderChange(index, 'value', e.target.value)}
                    placeholder="Header value"
                    className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500 text-sm"
                  />
                  <button
                    onClick={() => handleRemoveHeader(index)}
                    className="p-2 hover:bg-gray-700 rounded transition-colors"
                    title="Remove header"
                  >
                    <Trash2 size={16} className="text-red-400" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'body' && (
          <div className="h-full flex flex-col">
            <h3 className="text-sm font-semibold text-gray-300 mb-3">Request Body</h3>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Enter request body (JSON, XML, etc.)"
              className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500 font-mono text-sm resize-none"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default RequestEditor;
