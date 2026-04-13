import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import Store from 'electron-store';
import https from 'https';
import http from 'http';

interface RequestData {
  id: string;
  name: string;
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
  timestamp: number;
}

interface Collection {
  id: string;
  name: string;
  requests: RequestData[];
}

interface StoreSchema {
  collections: Collection[];
  history: RequestData[];
}

const store = new Store<StoreSchema>({
  defaults: {
    collections: [],
    history: []
  }
});

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    title: 'RestPulse',
    backgroundColor: '#1f2937'
  });

  // Load the app
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers

// Send API Request
ipcMain.handle('send-api-request', async (_, method: string, url: string, headers: Record<string, string>, body: string) => {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const parsedUrl = new URL(url);
    const isHttps = parsedUrl.protocol === 'https:';
    const httpModule = isHttps ? https : http;

    const options = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (isHttps ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search,
      method: method.toUpperCase(),
      headers: headers
    };

    const req = httpModule.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        const responseTime = Date.now() - startTime;
        
        // Try to parse as JSON
        let parsedBody = data;
        try {
          parsedBody = JSON.stringify(JSON.parse(data), null, 2);
        } catch {
          // Not JSON, keep as is
        }

        resolve({
          status: res.statusCode,
          statusText: res.statusMessage,
          headers: res.headers,
          body: parsedBody,
          responseTime
        });
      });
    });

    req.on('error', (error) => {
      const responseTime = Date.now() - startTime;
      resolve({
        status: 0,
        statusText: 'Error',
        headers: {},
        body: JSON.stringify({ error: error.message }, null, 2),
        responseTime
      });
    });

    if (body && (method.toUpperCase() === 'POST' || method.toUpperCase() === 'PUT' || method.toUpperCase() === 'PATCH')) {
      req.write(body);
    }

    req.end();
  });
});

// Save Request
ipcMain.handle('save-request', async (_, requestData: RequestData) => {
  const history = store.get('history', []);
  history.unshift(requestData);
  
  // Keep only last 100 requests
  if (history.length > 100) {
    history.pop();
  }
  
  store.set('history', history);
  return { success: true };
});

// Get Saved Requests (History)
ipcMain.handle('get-saved-requests', async () => {
  return store.get('history', []);
});

// Get Collections
ipcMain.handle('get-collections', async () => {
  return store.get('collections', []);
});

// Save Collection
ipcMain.handle('save-collection', async (_, collection: Collection) => {
  const collections = store.get('collections', []);
  const existingIndex = collections.findIndex(c => c.id === collection.id);
  
  if (existingIndex >= 0) {
    collections[existingIndex] = collection;
  } else {
    collections.push(collection);
  }
  
  store.set('collections', collections);
  return { success: true };
});

// Delete Collection
ipcMain.handle('delete-collection', async (_, collectionId: string) => {
  const collections = store.get('collections', []);
  const filtered = collections.filter(c => c.id !== collectionId);
  store.set('collections', filtered);
  return { success: true };
});

// Add Request to Collection
ipcMain.handle('add-request-to-collection', async (_, collectionId: string, requestData: RequestData) => {
  const collections = store.get('collections', []);
  const collection = collections.find(c => c.id === collectionId);
  
  if (collection) {
    collection.requests.push(requestData);
    store.set('collections', collections);
    return { success: true };
  }
  
  return { success: false, error: 'Collection not found' };
});

// Delete Request from Collection
ipcMain.handle('delete-request-from-collection', async (_, collectionId: string, requestId: string) => {
  const collections = store.get('collections', []);
  const collection = collections.find(c => c.id === collectionId);
  
  if (collection) {
    collection.requests = collection.requests.filter(r => r.id !== requestId);
    store.set('collections', collections);
    return { success: true };
  }
  
  return { success: false, error: 'Collection not found' };
});
