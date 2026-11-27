# GPT-Powered Customer Support Assistant

A professional, local-first AI customer support chat application built with React, Node.js, Express, and TypeScript. Phase 1 uses a structured mock AI service so the product can be developed and demoed entirely on your machine—ready to swap in Amazon Bedrock later without changing the frontend.

## Overview

Users can:

- Ask customer support questions in a ChatGPT-style interface
- Receive AI-generated replies (mock provider today)
- Continue multi-turn conversations in the current session
- Start a new chat and browse session conversation history
- See loading and error states

Conversations live in frontend React state only. Refreshing the page clears history. There is no database and no cloud deployment in this phase.

## Architecture

```mermaid
flowchart LR
  subgraph Frontend["Frontend (React + Vite)"]
    UI[Chat UI]
    Hook[useChat Hook]
    API[Axios API Service]
    UI --> Hook --> API
  end

  subgraph Backend["Backend (Express + TypeScript)"]
    Routes[REST Routes]
    Controllers[Controllers]
    ChatSvc[Chat Service]
    AIIface[AIService Interface]
    Mock[MockAIService]
    Future[BedrockAIService - future]

    Routes --> Controllers --> ChatSvc --> AIIface
    AIIface --> Mock
    AIIface -.-> Future
  end

  API -->|HTTP JSON| Routes
```

### Design principles

- **Provider abstraction**: Controllers talk to an `AIService` interface. `MockAIService` is the current implementation; `BedrockAIService` can be added later without frontend changes.
- **No persistence**: The API is stateless for chat. Conversation IDs are generated when needed and returned to the client.
- **Separation of concerns**: Validation (Zod), controllers, services, and middleware are isolated.
- **Local-first**: Helmet, CORS, env validation, and centralized error handling are in place for a production-minded baseline.

## Technology Stack

| Layer | Stack |
| --- | --- |
| Frontend | React, Vite, TypeScript, Tailwind CSS, React Router, Axios, Lucide React |
| Backend | Node.js, Express, TypeScript, Zod, Helmet, CORS, Morgan, dotenv |
| AI (current) | `MockAIService` — keyword-aware mock replies |
| AI (planned) | Amazon Bedrock via AWS SDK for JavaScript v3 |

## Folder Structure

```text
gpt-customer-support/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── chat/
│   │   │   ├── layout/
│   │   │   └── common/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   │   └── ai/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── .gitignore
├── README.md
└── package.json
```

## Installation

Requires **Node.js 18+** and npm.

```bash
# From the repository root
npm install
npm install --prefix backend
npm install --prefix frontend
```

## Environment Configuration

### Frontend — `frontend/.env`

```env
VITE_API_URL=http://localhost:4000/api
```

### Backend — `backend/.env`

```env
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Copy from the `.env.example` files if needed. Do not put AWS credentials or API keys in the frontend. This phase does not require any AI provider secrets.

## Running Locally

### Both apps (recommended)

```bash
npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://localhost:4000](http://localhost:4000)
- Health: [http://localhost:4000/api/health](http://localhost:4000/api/health)

### Individually

```bash
npm run dev:backend
npm run dev:frontend
```

### Build & lint

```bash
npm run build
npm run lint
```

## API Documentation

### `GET /api/health`

Health check.

**Response `200`**

```json
{
  "success": true,
  "message": "Customer Support API is running"
}
```

### `POST /api/chat`

Send a support message and receive an assistant reply.

**Request**

```json
{
  "message": "How can I reset my password?",
  "conversationId": "optional-conversation-id"
}
```

| Field | Rules |
| --- | --- |
| `message` | Required, non-empty after trim, max 2000 characters |
| `conversationId` | Optional string |

**Response `200`**

```json
{
  "success": true,
  "data": {
    "conversationId": "conversation-id",
    "message": "To reset your password...",
    "role": "assistant",
    "createdAt": "2026-01-15T12:00:00.000Z"
  }
}
```

**Error responses**

- `400` — validation failure (empty message, too long, etc.)
- `404` — unknown route
- `500` — unexpected server error

The backend does **not** store conversation history. Pass `conversationId` only to keep continuity on the client; a new UUID is generated when omitted.

## Mock AI Implementation

`MockAIService` implements the shared `AIService` interface:

- Simulates latency (~600–1000ms)
- Returns helpful keyword-based replies for topics like password reset, shipping, refunds, billing, and account access
- Falls back to a generic clarifying response

Factory: `backend/src/services/ai/index.ts` → `createAIService()`.

## Future Amazon Bedrock Integration

Planned approach (not implemented in this phase):

1. Add AWS SDK v3 Bedrock Runtime client and env vars (`AWS_REGION`, model id, credentials via standard AWS providers).
2. Implement `BedrockAIService` conforming to `AIService`.
3. Switch `createAIService()` based on `AI_PROVIDER=mock|bedrock`.
4. Keep `/api/chat` request/response contracts unchanged so the React app requires no API redesign.

## Security Notes (Phase 1)

- Helmet HTTP headers
- CORS limited to `FRONTEND_URL`
- Zod request validation
- Centralized Express error handling
- Environment validation with Zod
- No secrets exposed to the Vite bundle

## License

Private project — all rights reserved.
