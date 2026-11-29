# GPT-Powered Customer Support Assistant

A local-first AI customer support chat application built with React, Node.js, Express, TypeScript, MongoDB, and Amazon Bedrock.

## Overview

Users can:

- Ask customer support questions in a ChatGPT-style interface
- Receive AI-generated replies from Amazon Bedrock
- Continue multi-turn conversations in the current session
- Start a new chat and browse saved conversation history
- See loading and error states

Conversations and messages are saved in MongoDB and restored when the app reloads.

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
    Mongo[(MongoDB)]
    AIIface[AIService Interface]

    Routes --> Controllers --> ChatSvc --> AIIface
    ChatSvc --> Mongo
    AIIface --> Bedrock[BedrockAIService]
  end

  API -->|HTTP JSON| Routes
```

### Design principles

- **Provider abstraction**: Controllers use the `AIService` interface; `BedrockAIService` implements it without changing the frontend contract.
- **Persistence**: Conversation messages are stored in MongoDB; conversation IDs are generated when needed and returned to the client.
- **Separation of concerns**: Validation (Zod), controllers, services, and middleware are isolated.
- **Local-first**: Helmet, CORS, env validation, and centralized error handling are in place for a production-minded baseline.

## Technology Stack

| Layer | Stack |
| --- | --- |
| Frontend | React, Vite, TypeScript, Tailwind CSS, React Router, Axios, Lucide React |
| Backend | Node.js, Express, TypeScript, MongoDB Node.js driver, Zod, Helmet, CORS, Morgan, dotenv |
| AI | Amazon Bedrock Converse API via AWS SDK for JavaScript v3 |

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

Requires **Node.js 20+** and npm.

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
MONGODB=mongodb://127.0.0.1:27017/customer_support
AWS_REGION=us-east-1
AWS_BEARER_TOKEN_BEDROCK=your_bedrock_api_key
BEDROCK_MODEL_ID=your_model_id
```

Copy from the `.env.example` files if needed. `MONGODB` is the MongoDB connection URI. An optional `MONGODB_DATABASE` setting overrides the database name in the URI. The backend waits for MongoDB before it starts listening. `BEDROCK_MODEL_ID` can be a model ID or inference profile ID available in the configured Region. Keep database credentials and the Bedrock API key in the backend environment only; never put them in the frontend. The backend also accepts the old `BEDROCK_MODEL` name as a compatibility fallback.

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

### `GET /api/chat`

Returns saved conversations, ordered by most recently updated.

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
| `messageId` | Optional stable client message ID used to make retries idempotent |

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

The backend stores both the user message and assistant reply in MongoDB. Pass `conversationId` to append to an existing conversation; a new UUID is generated when omitted.

## Amazon Bedrock

`BedrockAIService` uses AWS SDK v3 `BedrockRuntimeClient` and `ConverseCommand`. It reads recent user and assistant messages from MongoDB so the model can respond with conversation context. The SDK sends `AWS_BEARER_TOKEN_BEDROCK` as a bearer token; the credential remains on the backend. The API key must be permitted to invoke the configured model in `AWS_REGION`.

### Bedrock API key learning notes

- `AWS_BEARER_TOKEN_BEDROCK` is a Bedrock API key. The backend passes it to the AWS SDK's bearer-token provider; it is never sent to the React app.
- `AWS_REGION` selects the Bedrock Runtime endpoint. `BEDROCK_MODEL_ID` selects a model or inference profile available to that account in that Region.
- A request can be denied even when the key and model ID are correct. AWS Organizations service control policies (SCPs) can explicitly deny API key usage, and an SCP deny overrides an IAM allow.
- For Converse, the identity needs permission to use the bearer token (`bedrock:CallWithBearerToken`) and permission to invoke the configured inference target (`bedrock:InvokeModel`). The organization administrator should check SCPs attached to the account, its organizational unit, and the organization root.

The latest live diagnostic reached AWS but was rejected because an SCP explicitly denied `bedrock:CallWithBearerToken`. This means the Bedrock integration has not yet received a successful model response. After the organization administrator adjusts the SCP, retry the chat request; AWS may then report any remaining IAM model permission or model access issue.

Further reading: [Use a Bedrock API key](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys-use.html), [Bedrock API key permissions](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys-permissions.html), and [Converse API requirements](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/bedrock-runtime/command/ConverseCommand/).

## Security Notes (Phase 1)

- Helmet HTTP headers
- CORS limited to `FRONTEND_URL`
- Zod request validation
- Centralized Express error handling
- Environment validation with Zod
- No secrets exposed to the Vite bundle

## License

Private project — all rights reserved.
