# Gemini Prompt Playground

A modern web application for testing and experimenting with Google's Gemini models through both AI Studio API and Vertex AI.

## Features

- 🚀 Support for both **AI Studio** (API Key) and **Vertex AI** (Service Account)
- 🌍 Multi-region support for Vertex AI (15+ regions including asia-south1)
- 💬 Real-time content generation with all Gemini 2.5, 2.0, and 1.5 models
- 📊 Token usage visualization (prompt, candidates, and total tokens)
- 🎨 Beautiful UI with glassmorphism, dark theme, and smooth animations
- ⚡ Fast Python backend with FastAPI and Google Gen AI SDK
- 📝 Markdown response rendering with copy-to-clipboard

## Tech Stack

### Frontend
- React 19
- Vite
- Tailwind CSS
- Framer Motion
- Lucide React (icons)

### Backend
- Python 3.12+
- FastAPI
- Google Gen AI SDK (`google-genai`)
- Uvicorn (ASGI server)

## Prerequisites

- Node.js 20+ and npm
- Python 3.12+
- pip
- A Google Cloud Project with Vertex AI enabled OR a Google AI Studio API Key

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd gemini-prompt-playground
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Install Node.js dependencies:
```bash
npm install
```

## Usage

### Quick Start

Start both backend and frontend:
```bash
npm run dev:all
```

This will start:
- Python backend server on `http://localhost:3001`
- Vite frontend dev server on `http://localhost:5173`

### Or Run Separately

**Backend only:**
```bash
npm run server
# or directly:
python server.py
```

**Frontend only:**
```bash
npm run dev
```

### Configuration

#### AI Studio Mode
1. Open `http://localhost:5173` in your browser
2. Click the settings icon (top-left) to open the configuration panel
3. Toggle to "AI Studio" mode
4. Enter your Gemini API Key from [Google AI Studio](https://aistudio.google.com/apikey)
5. Select a model and location
6. Enter your prompt and click "Generate"!

#### Vertex AI Mode
1. Toggle to "Vertex AI" mode in the config panel
2. Enter your GCP Project ID
3. Paste your Service Account JSON credentials
4. Select a location (e.g., asia-south1, us-central1)
5. Choose a model (e.g., gemini-2.5-flash)
6. Enter your prompt and click "Generate"!

## Available Models

- **Gemini 2.5 Flash** ⚡ - Latest and fastest model
- **Gemini 2.5 Flash-Lite** - Lighter version of Flash
- **Gemini 2.5 Flash Image** - Optimized for image understanding
- **Gemini 2.5 Pro** - Most capable model
- **Gemini 2.0 Flash** - Previous generation Flash
- **Gemini 2.0 Flash (Experimental)** - Experimental features
- **Gemini 1.5 Pro** - Stable pro model
- **Gemini 1.5 Pro (002)** - Updated pro model
- **Gemini 1.5 Flash** - Stable flash model
- **Gemini 1.5 Flash (002)** - Updated flash model
- **Gemini 1.0 Pro** - Legacy pro model
- **Gemini 1.0 Pro (002)** - Updated legacy model

## Supported Regions

### North America
- us-central1 (Iowa)
- us-east1 (South Carolina)
- us-east4 (Northern Virginia)
- us-west1 (Oregon)
- us-west4 (Nevada)

### Europe
- europe-west1 (Belgium)
- europe-west2 (London)
- europe-west3 (Frankfurt)
- europe-west4 (Netherlands)
- europe-west8 (Milan)
- europe-west9 (Paris)

### Asia Pacific
- asia-south1 (Mumbai) ✅
- asia-southeast1 (Singapore)
- asia-northeast1 (Tokyo)
- asia-northeast3 (Seoul)

## API Endpoints

### `POST /api/generate`
Generate content using Gemini models.

**Request Body:**
```json
{
  "project": "your-project-id",
  "location": "asia-south1",
  "model": "gemini-2.5-flash",
  "serviceAccountJson": "{...}",
  "prompt": "Your prompt here",
  "systemInstruction": "Optional system instruction"
}
```

**Response:**
```json
{
  "candidates": [
    {
      "content": {
        "parts": [{"text": "Generated response..."}]
      }
    }
  ],
  "usageMetadata": {
    "promptTokenCount": 10,
    "candidatesTokenCount": 50,
    "totalTokenCount": 60
  }
}
```

### `POST /api/vertex/locations`
List available Vertex AI locations.

**Request Body:**
```json
{
  "project": "your-project-id",
  "serviceAccountJson": "{...}"
}
```

### `POST /api/vertex/models`
List available Gemini models.

**Request Body:**
```json
{
  "project": "your-project-id",
  "location": "asia-south1",
  "serviceAccountJson": "{...}"
}
```

### `GET /health`
Health check endpoint.

## Project Structure

```
gemini-prompt-playground/
├── server.py                 # FastAPI backend
├── requirements.txt          # Python dependencies
├── package.json             # Node.js dependencies
├── vite.config.js           # Vite configuration
├── tailwind.config.js       # Tailwind CSS configuration
├── src/
│   ├── main.jsx            # React entry point
│   ├── App.jsx             # Main app component
│   ├── components/
│   │   ├── ConfigPanel.jsx    # Configuration sidebar
│   │   ├── Playground.jsx     # Main playground interface
│   │   └── TokenVisualizer.jsx # Token usage display
│   └── index.css           # Global styles
└── public/                 # Static assets
```

## Building for Production

1. Build the frontend:
```bash
npm run build
```

2. The production files will be in the `dist/` directory

3. Serve the static files with your preferred web server (nginx, Apache, etc.)

4. Run the Python backend:
```bash
python server.py
```

Or deploy to a platform like:
- **Frontend**: Vercel, Netlify, Cloudflare Pages
- **Backend**: Google Cloud Run, AWS Lambda, Heroku

## Troubleshooting

### Port 3001 already in use
Kill the process using port 3001:
```bash
lsof -ti :3001 | xargs kill -9
```

### Backend not connecting
1. Make sure Python server is running:
```bash
python server.py
```

2. Check the console for errors

3. Verify the backend URL in your browser console

### Models not loading
1. Verify your Service Account JSON is valid
2. Check that your GCP project has Vertex AI enabled
3. Ensure the selected region supports Gemini models

### Generate button disabled
Make sure you've:
- Entered a prompt
- For Vertex AI: Entered Project ID and Service Account JSON
- For AI Studio: Entered API Key

### CORS errors
The backend has CORS enabled for all origins. If you still see CORS errors:
1. Restart the Python server
2. Clear your browser cache
3. Check browser console for specific errors

## Features in Detail

### Token Visualization
- Real-time display of token usage
- Breakdown of prompt tokens vs candidate tokens
- Helps optimize prompts for cost and performance

### System Instructions
- Set global behavior for the model
- Examples:
  - "You are a helpful AI assistant"
  - "Respond only in bullet points"
  - "Be concise and technical"

### Keyboard Shortcuts
- `Shift + Enter` - New line in prompt
- `Enter` - Submit prompt (if not holding Shift)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT

## Acknowledgments

- Built with [Google Gen AI SDK](https://googleapis.github.io/js-genai/)
- UI inspired by modern glassmorphic design trends
- Icons by [Lucide](https://lucide.dev/)

## Support

For issues and questions:
- Open an issue on GitHub
- Check the [Vertex AI Documentation](https://cloud.google.com/vertex-ai/docs)
- Review the [Gemini API Documentation](https://ai.google.dev/docs)
