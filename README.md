# OpenAI Voice Hello World

A full-stack application demonstrating OpenAI's Realtime API with a Vue.js frontend and Express backend.

## Prerequisites

- Node.js (v18 or higher)
- npm or pnpm
- OpenAI API key

## Setup

### 1. Environment Configuration

Create a `.env` file in the root directory:

```bash
OPENAI_API_KEY=your_openai_api_key_here
PORT=3000
```

### 2. Install Dependencies

**Root (Server):**
```bash
npm install
```

**Client:**
```bash
cd src/client
npm install
```

## Running the Application

### Development Mode

You need to run both the server and client simultaneously in separate terminals.

**Terminal 1 - Start the Server:**
```bash
npm run dev
```
The server will start on `http://localhost:3000`

**Terminal 2 - Start the Client:**
```bash
cd src/client
npm run dev
```
The client will start on `http://localhost:5173`

### Production Mode

**Build the Server:**
```bash
npm run build
npm start
```

**Build the Client:**
```bash
cd src/client
npm run build
npm run preview
```

## API Endpoints

- `GET /` - Health check endpoint
- `GET /session` - Creates an OpenAI Realtime API session

## Project Structure

```
.
├── src/
│   ├── server/
│   │   └── index.ts          # Express server
│   └── client/               # Vue.js application
│       ├── src/
│       └── package.json
├── package.json              # Server dependencies
└── .env                      # Environment variables
```

## Troubleshooting

- Ensure your OpenAI API key is valid and has access to the Realtime API
- Verify both server and client are running on the correct ports
- Check CORS configuration if experiencing connection issues
