<div align="center">

# 🎙️ Voice-Enabled Virtual Assistant

**A full-stack customizable AI voice assistant built with the MERN stack, Web Speech API, Google Gemini, and JWT cookie authentication.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://voice-enabled-virtual-assistant.vercel.app)
[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Gemini AI](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)

</div>

---

## 1. Project Overview

**Voice-Enabled Virtual Assistant** is a full-stack web application that lets users create, personalize, and talk to their own AI assistant directly in the browser. Users register an account, customize their assistant's name, persona theme, and avatar (stored on Cloudinary), and issue natural-language voice or text commands parsed into structured intents via the Google Gemini API.

---

## 2. Real-World Problem

Most browser demos calling LLMs either:
- Expose AI API keys or unauthenticated endpoints directly to the public internet.
- Return unstructured markdown text instead of actionable intents that a UI can execute.
- Lack persistent user accounts, persona customization, and command history.

---

## 3. Solution

This project separates the client from AI credentials behind a hardened Express 5 API:
- **Authenticated AI Gateway**: All assistant queries go through `POST /api/user/asktoassistant`, protected by HTTP-only JWT cookies (`isAuth` middleware), with strict origin CORS validation and `4000`-character input bounds.
- **Header-Based Gemini Secret Handling**: The Gemini API key is passed in the `x-goog-api-key` request header (not in logged URLs) with sanitized error logging.
- **Structured Intent Classification**: Prompts guide Gemini to return `{ type, userInput, response }`, allowing the React frontend to answer questions, trigger searches/app shortcuts, and read short responses aloud.

---

## 4. Key Features — Implemented vs Planned

### Implemented
- **Authentication & Sessions**: Sign up, sign in, and logout with `bcryptjs` password hashing and HTTP-only JWT cookies (`GET /api/auth/logout`, `POST /api/auth/signup`, `POST /api/auth/signin`).
- **Assistant Customization**: Configure `assistantName`, `coreTheme`, `personalityMode`, `voiceId`, `glowIntensity`, `motionIntensity`, `ambientPreset`, and upload custom avatar images via Multer + Cloudinary (`POST /api/user/update`).
- **Voice & Intent Execution**: Browser Speech Recognition + Speech Synthesis paired with Gemini intent types (`general`, `google-search`, `youtube-search`, `youtube-play`, `get-time`, `get-date`, `get-day`, `get-month`, `calculator-open`, `instagram-open`, `facebook-open`, `whatsapp-open`, `weather-show`, `joke-tell`, `song-sing`).
- **Command History**: User commands are persisted to MongoDB (`User.history`) before response generation.
- **Startup & Security Hardening**: Fails fast if `MONGODB_URL` or `JWT_SECRET` is missing, keeps auth operational even if Gemini is not configured, and restricts CORS to configured frontend / localhost origins.

### Planned
- Automated backend integration tests (Jest / Supertest) and CI workflow.
- Streaming TTS / continuous hands-free wake-word mode across mobile browsers.
- Persistent conversation threads beyond single-turn command history.

---

## 5. Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, React Router 7, Framer Motion, React Hook Form + Zod, Axios |
| **Backend** | Node.js, Express 5, Mongoose 8, JSON Web Token (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `cors`, `multer` |
| **AI & Media** | Google Gemini API (`x-goog-api-key` header), Cloudinary |
| **Database** | MongoDB |
| **Deployment** | Vercel (Frontend), Render / Railway (Backend) |

---

## 6. System Architecture Diagram

```mermaid
flowchart LR
    User["Browser (React 19 + Web Speech API)"] -->|"HTTPS + HTTP-only JWT Cookie"| API["Express 5 API (/api/auth, /api/user)"]
    API -->|"Auth & User Profile / History"| DB[("MongoDB (Mongoose)")]
    API -->|"Avatar Upload"| Cloud["Cloudinary"]
    API -->|"x-goog-api-key Header + Prompt"| Gemini["Google Gemini API"]
    Gemini -->|"JSON {type, userInput, response}"| API
    API -->|"Parsed Intent + Spoken Reply"| User
```

---

## 7. Screenshots and Live Demo

- **Live Application**: [https://voice-enabled-virtual-assistant.vercel.app](https://voice-enabled-virtual-assistant.vercel.app)
- **Main Flows**: `/signup` → `/signin` → `/customize` (assistant persona & avatar) → `/` (voice interaction workspace)

![Voice-Enabled Virtual Assistant](docs/screenshot.png)

---

## 8. Installation and Setup

### Prerequisites
- Node.js `v18+` (recommended `v20+`)
- MongoDB Atlas URI (or local MongoDB)
- Google Gemini API key
- Cloudinary account (for custom avatar uploads)

### 1. Clone the Repository
```bash
git clone https://github.com/iamDevRajput/Voice-Enabled-Virtual-Assistant.git
cd Voice-Enabled-Virtual-Assistant
```

### 2. Configure & Run Backend
```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` with your credentials:
```env
MONGODB_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5001
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GEMINI_API_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent
GEMINI_API_KEY=your_gemini_api_key
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Start the backend server:
```bash
npm run dev
```

### 3. Configure & Run Frontend
```bash
cd ../frontend
npm install
```
Set `VITE_API_URL=http://localhost:5001` in `frontend/.env.local` (production uses `frontend/.env.production`), then run:
```bash
npm run dev
```

---

## 9. API Documentation

| Endpoint | Method | Auth | Request / Purpose |
|---|---|---|---|
| `/api/health` | `GET` | Public | Returns `{ status: "ok" \| "error", database: "connected" \| "disconnected" }` |
| `/api/auth/signup` | `POST` | Public | Registers user, hashes password, sets HTTP-only JWT cookie |
| `/api/auth/signin` | `POST` | Public | Authenticates credentials, sets HTTP-only JWT cookie |
| `/api/auth/logout` | `GET` | Public | Clears JWT session cookie |
| `/api/user/current` | `GET` | JWT Cookie | Returns current authenticated user profile (without password) |
| `/api/user/update` | `POST` | JWT Cookie | Updates persona fields (`assistantName`, `coreTheme`, `personalityMode`, `voiceId`, etc.) and optional `assistantImage` (`multipart/form-data`) |
| `/api/user/asktoassistant` | `POST` | JWT Cookie | Accepts `{ "command": "..." }` (max 4000 chars), saves command to history, queries Gemini, and returns `{ "type", "userInput", "response" }` |

### Example Request & Response (`POST /api/user/asktoassistant`)
```json
// Request (requires authenticated session cookie)
{
  "command": "play lo-fi beats on youtube"
}
```

```json
// Response (200 OK)
{
  "type": "youtube-play",
  "userInput": "lo-fi beats",
  "response": "Sure, playing lo-fi beats on YouTube."
}
```

---

## 10. Testing and Limitations

### Verification
- **Manual End-to-End Verification**: Tested signup/login cookie flow, persona customization, `/api/health` DB readiness, CORS origin filtering, and `/api/user/asktoassistant` intent routing against the live deployment.
- **Linting**: Frontend ESLint configuration available via `cd frontend && npm run lint`.
- **Automated Tests**: No automated Jest/Vitest test suite is currently included in this repository (tracked under Planned).

### Known Limitations
- **JSON Output Parsing**: Gemini's response is extracted via regex (`/{[\s\S]*}/`) and `JSON.parse`; if the LLM returns malformed text or an unrecognized `type`, the endpoint returns HTTP `400` with a fallback message rather than guaranteeing valid JSON 100% of the time.
- **Browser Speech API**: Voice recognition relies on the browser's Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`), which has best support in Chromium-based desktop browsers and limited support on some mobile/Firefox browsers.
- **App Launchers**: Shortcuts such as calculator or social apps rely on browser tab/URL triggers (`window.open`), which may be subject to browser popup blockers.
