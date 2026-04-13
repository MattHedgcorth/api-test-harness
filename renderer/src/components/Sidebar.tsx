import { useState } from 'react';
import { Clock, Folder, Plus, ChevronDown, ChevronRight, Trash2, FileText } from 'lucide-react';
import { RequestData, Collection } from '../types/electron';

interface SidebarProps {
  history: RequestData[];
  collections: Collection[];
  onLoadRequest: (request: RequestData) => void;
  onCreateCollection: (name: string) => void;
  onDeleteCollection: (collectionId: string) => void;
  onAddToCollection: (collectionId: string, request: RequestData) => void;
  onDeleteFromCollection: (collectionId: string, requestId: string) => void;
}

const Sidebar = ({
  history,
  collections,
  onLoadRequest,
  onCreateCollection,
  onDeleteCollection,
  onDeleteFromCollection
}: SidebarProps) => {
  const [expandedCollections, setExpandedCollections] = useState<Set<string>>(new Set());
  const [showNewCollectionInput, setShowNewCollectionInput] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  const toggleCollection = (collectionId: string) => {
    const newExpanded = new Set(expandedCollections);
    if (newExpanded.has(collectionId)) {
      newExpanded.delete(collectionId);
    } else {
      newExpanded.add(collectionId);
    }
    setExpandedCollections(newExpanded);
  };

  const handleCreateCollection = () => {
    if (newCollectionName.trim()) {
      onCreateCollection(newCollectionName.trim());
      setNewCollectionName('');
      setShowNewCollectionInput(false);
    }
  };

  const getMethodColor = (method: string) => {
    switch (method.toUpperCase()) {
      case 'GET':
        return 'text-green-400';
      case 'POST':
        return 'text-yellow-400';
      case 'PUT':
        return 'text-blue-400';
      case 'DELETE':
        return 'text-red-400';
      case 'PATCH':
        return 'text-purple-400';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-xl font-bold text-blue-400">RestPulse</h1>
        <p className="text-xs text-gray-400 mt-1">API Testing Tool</p>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Collections Section */}
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Folder size={16} className="text-gray-400" />
              <h2 className="text-sm font-semibold text-gray-300">Collections</h2>
            </div>
            <button
              onClick={() => setShowNewCollectionInput(true)}
              className="p-1 hover:bg-gray-700 rounded transition-colors"
              title="New Collection"
            >
              <Plus size={16} className="text-gray-400" />
            </button>
          </div>

          {showNewCollectionInput && (
            <div className="mb-3 flex gap-2">
              <input
                type="text"
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateCollection()}
                placeholder="Collection name"
                className="flex-1 px-2 py-1 text-sm bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500"
                autoFocus
              />
              <button
                onClick={handleCreateCollection}
                className="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 rounded transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => {
                  setShowNewCollectionInput(false);
                  setNewCollectionName('');
                }}
                className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 rounded transition-colors"
              >
                Cancel
              </button>
            </div>
          )}

          {collections.length === 0 ? (
            <p className="text-xs text-gray-500 italic">No collections yet</p>
          ) : (
            <div className="space-y-1">
              {collections.map((collection) => (
                <div key={collection.id}>
                  <div className="flex items-center justify-between group hover:bg-gray-700 rounded px-2 py-1">
                    <button
                      onClick={() => toggleCollection(collection.id)}
                      className="flex items-center gap-2 flex-1 text-left"
                    >
                      {expandedCollections.has(collection.id) ? (
                        <ChevronDown size={14} className="text-gray-400" />
                      ) : (
                        <ChevronRight size={14} className="text-gray-400" />
                      )}
                      <Folder size={14} className="text-blue-400" />
                      <span className="text-sm text-gray-300">{collection.name}</span>
                      <span className="text-xs text-gray-500">({collection.requests.length})</span>
                    </button>
                    <button
                      onClick={() => onDeleteCollection(collection.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-600 rounded transition-all"
                      title="Delete Collection"
                    >
                      <Trash2 size={14} className="text-red-400" />
                    </button>
                  </div>

                  {expandedCollections.has(collection.id) && (
                    <div className="ml-6 mt-1 space-y-1">
                      {collection.requests.map((request) => (
                        <div
                          key={request.id}
                          className="flex items-center justify-between group hover:bg-gray-700 rounded px-2 py-1"
                        >
                          <button
                            onClick={() => onLoadRequest(request)}
                            className="flex items-center gap-2 flex-1 text-left"
                          >
                            <FileText size={12} className="text-gray-400" />
                            <span className={`text-xs font-mono ${getMethodColor(request.method)}`}>
                              {request.method}
                            </span>
                            <span className="text-xs text-gray-300 truncate">{request.name}</span>
                          </button>
                          <button
                            onClick={() => onDeleteFromCollection(collection.id, request.id)}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-600 rounded transition-all"
                            title="Remove from Collection"
                          >
                            <Trash2 size={12} className="text-red-400" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* History Section */}
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center gap-2 mb-3">
            <Clock size={16} className="text-gray-400" />
            <h2 className="text-sm font-semibold text-gray-300">History</h2>
            <span className="text-xs text-gray-500">({history.length})</span>
          </div>

          {history.length === 0 ? (
            <p className="text-xs text-gray-500 italic">No history yet</p>
          ) : (
            <div className="space-y-1">
              {history.slice(0, 20).map((request) => (
                <button
                  key={request.id}
                  onClick={() => onLoadRequest(request)}
                  className="w-full flex items-start gap-2 hover:bg-gray-700 rounded px-2 py-2 text-left transition-colors"
                >
                  <span className={`text-xs font-mono mt-0.5 ${getMethodColor(request.method)}`}>
                    {request.method}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-300 truncate">{request.url}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(request.timestamp).toLocaleString()}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
