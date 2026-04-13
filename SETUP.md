# RestPulse - Setup Guide

## Quick Start

Follow these steps to get RestPulse up and running:

### 1. Install Dependencies

```bash
npm install
```

This will install all required dependencies including:
- Electron
- React & React DOM
- Vite and plugins
- TypeScript
- Tailwind CSS
- Lucide React (icons)
- electron-store (data persistence)
- electron-builder (packaging)

### 2. Run in Development Mode

```bash
npm run electron:dev
```

This command will:
- Start the Vite development server on port 5173
- Launch the Electron application
- Enable hot-reload for instant updates
- Open DevTools automatically

### 3. Build for Production

```bash
# Build for your current platform
npm run build

# Or build for specific platforms:
npm run build:win     # Windows
npm run build:mac     # macOS
npm run build:linux   # Linux
```

The packaged application will be in the `release/` directory.

## Development Workflow

### File Structure

```
restpulse/
├── main/                      # Electron Main Process
│   ├── main.ts               # App lifecycle, window management, IPC handlers
│   └── preload.ts            # Context bridge for secure IPC
│
├── renderer/                  # React Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.tsx           # History & Collections
│   │   │   ├── RequestEditor.tsx     # URL, method, headers, body
│   │   │   └── ResponseViewer.tsx    # Status, headers, body
│   │   ├── types/
│   │   │   └── electron.d.ts         # TypeScript definitions
│   │   ├── App.tsx                   # Main application component
│   │   ├── main.tsx                  # React entry point
│   │   └── index.css                 # Global styles + Tailwind
│   └── index.html                     # HTML template
│
├── dist/                      # Built renderer (production)
├── dist-electron/             # Built main process (production)
├── release/                   # Packaged applications
│
├── package.json               # Dependencies & scripts
├── vite.config.ts            # Vite + Electron configuration
├── tsconfig.json             # TypeScript config (renderer)
├── tsconfig.node.json        # TypeScript config (main process)
├── tailwind.config.js        # Tailwind CSS configuration
├── postcss.config.js         # PostCSS configuration
└── electron-builder.yml      # Packaging configuration
```

### Key Features Implemented

#### 1. Three-Pane UI
- **Left Pane (Sidebar)**: Collections and History
- **Center Pane (Request Editor)**: Method, URL, Headers, Body
- **Right Pane (Response Viewer)**: Status, Response Time, Headers, Body

#### 2. IPC Communication
The app uses Electron's IPC for secure communication:

**Main Process** ([`main/main.ts`](main/main.ts:1)):
- `send-api-request` - Executes HTTP requests using Node's http/https
- `save-request` - Saves to history
- `get-saved-requests` - Retrieves history
- `get-collections` - Retrieves collections
- `save-collection` - Creates/updates collections
- `delete-collection` - Removes collections
- `add-request-to-collection` - Adds request to collection
- `delete-request-from-collection` - Removes request from collection

**Preload Script** ([`main/preload.ts`](main/preload.ts:1)):
- Exposes safe API via `contextBridge`
- Available as `window.electronAPI` in renderer

#### 3. Data Persistence
Uses `electron-store` to save:
- Request history (last 100 requests)
- Collections with nested requests
- Stored in user's app data directory

#### 4. CORS Bypass
Requests are sent from the main process using Node's native `http`/`https` modules, completely bypassing browser CORS restrictions.

## Troubleshooting

### TypeScript Errors Before Installation
You'll see TypeScript errors until you run `npm install`. This is normal - the errors will disappear once dependencies are installed.

### Port Already in Use
If port 5173 is already in use, Vite will automatically try the next available port. Check the terminal output for the actual port.

### Build Fails
Make sure you have:
- Node.js v18 or higher
- Sufficient disk space for dependencies
- Write permissions in the project directory

### Electron Window Doesn't Open
Check the terminal for errors. Common issues:
- Missing dependencies (run `npm install`)
- Port conflicts
- Antivirus blocking Electron

## Customization

### Change Window Size
Edit [`main/main.ts`](main/main.ts:44):
```typescript
mainWindow = new BrowserWindow({
  width: 1400,  // Change this
  height: 900,  // Change this
  // ...
});
```

### Modify Theme Colors
Edit [`tailwind.config.js`](tailwind.config.js:1) to customize the color scheme.

### Add New HTTP Methods
Edit [`renderer/src/components/RequestEditor.tsx`](renderer/src/components/RequestEditor.tsx:71):
```typescript
const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'];
```

### Change History Limit
Edit [`main/main.ts`](main/main.ts:147):
```typescript
// Keep only last 100 requests
if (history.length > 100) {  // Change this number
  history.pop();
}
```

## Next Steps

After setup, you can:
1. Test the app with a public API (e.g., https://jsonplaceholder.typicode.com/posts)
2. Create collections to organize your requests
3. Customize the UI to match your preferences
4. Add authentication features
5. Implement request/response transformations
6. Add environment variables support

## Support

For issues or questions:
1. Check the console for error messages
2. Review the TypeScript types in [`renderer/src/types/electron.d.ts`](renderer/src/types/electron.d.ts:1)
3. Examine the IPC handlers in [`main/main.ts`](main/main.ts:1)

Happy testing! 🚀
