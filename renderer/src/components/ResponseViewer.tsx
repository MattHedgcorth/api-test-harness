import { Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { ApiResponse } from '../types/electron';

interface ResponseViewerProps {
  response: ApiResponse | null;
  isLoading: boolean;
}

const ResponseViewer = ({ response, isLoading }: ResponseViewerProps) => {
  const getStatusColor = (status: number) => {
    if (status === 0) return 'text-red-400';
    if (status >= 200 && status < 300) return 'text-green-400';
    if (status >= 300 && status < 400) return 'text-blue-400';
    if (status >= 400 && status < 500) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getStatusIcon = (status: number) => {
    if (status === 0) return <XCircle size={20} />;
    if (status >= 200 && status < 300) return <CheckCircle size={20} />;
    if (status >= 400) return <AlertCircle size={20} />;
    return <CheckCircle size={20} />;
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-800">
      {/* Response Header */}
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-lg font-semibold text-gray-300 mb-3">Response</h2>
        
        {isLoading && (
          <div className="flex items-center gap-2 text-blue-400">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-400"></div>
            <span>Sending request...</span>
          </div>
        )}

        {!isLoading && response && (
          <div className="flex items-center gap-6">
            <div className={`flex items-center gap-2 font-semibold ${getStatusColor(response.status)}`}>
              {getStatusIcon(response.status)}
              <span className="text-lg">
                {response.status} {response.statusText}
              </span>
            </div>
            
            <div className="flex items-center gap-2 text-gray-400">
              <Clock size={16} />
              <span className="text-sm">{response.responseTime} ms</span>
            </div>
          </div>
        )}

        {!isLoading && !response && (
          <p className="text-gray-500 text-sm">No response yet. Send a request to see the response here.</p>
        )}
      </div>

      {/* Response Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {!isLoading && response && (
          <div className="space-y-4">
            {/* Response Headers */}
            {response.headers && Object.keys(response.headers).length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-300 mb-2">Response Headers</h3>
                <div className="bg-gray-900 rounded p-3 space-y-1">
                  {Object.entries(response.headers).map(([key, value]) => (
                    <div key={key} className="flex gap-2 text-xs font-mono">
                      <span className="text-blue-400">{key}:</span>
                      <span className="text-gray-300">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Response Body */}
            <div>
              <h3 className="text-sm font-semibold text-gray-300 mb-2">Response Body</h3>
              <div className="bg-gray-900 rounded p-4">
                <pre className="text-sm font-mono text-gray-300 whitespace-pre-wrap break-words">
                  {response.body || '(Empty response)'}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResponseViewer;
