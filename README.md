# RestPulse

A modern, desktop API testing application built with Electron and React. RestPulse provides a clean, intuitive interface for testing REST APIs with features similar to Postman.

## Features

- 🚀 **Fast & Lightweight** - Built with Electron and React for optimal performance
- 📝 **Request History** - Automatically saves all your API requests
- 📁 **Collections** - Organize requests into collections for better management
- 🎨 **Modern UI** - Clean, dark-themed interface built with Tailwind CSS
- 🔒 **CORS Bypass** - Requests are sent from the main process, bypassing browser CORS restrictions
- 💾 **Persistent Storage** - All data is saved locally using electron-store

## Tech Stack

- **Electron** - Desktop application framework
- **React** - UI library
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library
- **electron-store** - Simple data persistence

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository or navigate to the project directory

2. Install dependencies:
```bash
npm install
```

### Development

Run the application in development mode:

```bash
npm run electron:dev
```

This will start the Vite dev server and launch the Electron application with hot-reload enabled.

### Building

Build the application for production:

```bash
# Build for current platform
npm run build

# Build for specific platforms
npm run build:win    # Windows
npm run build:mac    # macOS
npm run build:linux  # Linux
```

The built application will be available in the `release` directory.

## Usage

### Making Requests

1. Select the HTTP method (GET, POST, PUT, DELETE, etc.)
2. Enter the request URL
3. Add headers in the Headers tab (optional)
4. Add request body in the Body tab (optional)
5. Click "Send" to execute the request

### Managing Collections

1. Click the "+" button next to Collections in the sidebar
2. Enter a collection name
3. Drag requests into collections or save them directly
4. Click on any saved request to load it

### Viewing History

All requests are automatically saved to the History section in the sidebar. Click on any historical request to reload it.

## Project Structure

```
restpulse/
├── main/                   # Electron main process
│   ├── main.ts            # Main process entry point
│   └── preload.ts         # Preload script for IPC
├── renderer/              # React application
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── Sidebar.tsx
│   │   │   ├── RequestEditor.tsx
│   │   │   └── ResponseViewer.tsx
│   │   ├── types/         # TypeScript type definitions
│   │   ├── App.tsx        # Main App component
│   │   ├── main.tsx       # React entry point
│   │   └── index.css      # Global styles
│   └── index.html         # HTML template
├── dist/                  # Built renderer files
├── dist-electron/         # Built main process files
├── release/               # Packaged applications
└── package.json           # Project dependencies and scripts
```

## Available Scripts

- `npm run dev` - Start Vite dev server only
- `npm run electron:dev` - Start the full Electron app in development mode
- `npm run build` - Build for production (all platforms)
- `npm run build:win` - Build for Windows
- `npm run build:mac` - Build for macOS
- `npm run build:linux` - Build for Linux
- `npm run electron:build` - Build renderer and main process only

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
