# ChatWithDocs

A full-stack RAG (Retrieval-Augmented Generation) application that lets users upload PDF documents and ask questions about them in natural language. Answers are generated from the document content and returned with the source chunks used, so responses can be verified against the original text.

## Features

- User registration and login with JWT authentication and BCrypt password hashing
- PDF upload with text extraction, chunking, and embedding generation
- Semantic search over document chunks using PostgreSQL + pgvector (cosine similarity)
- Chat interface that answers questions using retrieved context, with source chunks shown for each answer
- Document management UI with upload dropzone and document list

## Tech Stack

**Backend** (`backend/`)
- ASP.NET Core Web API (C#)
- Entity Framework Core with PostgreSQL and pgvector
- OpenAI API — `text-embedding-3-small` for embeddings, `gpt-4o-mini` for chat answers
- JWT Bearer authentication, BCrypt.Net password hashing
- Serilog logging

**Frontend** (`frontend/`)
- React 18 + Vite
- Tailwind CSS
- React Router, TanStack React Query, Zustand, Axios
- React Hook Form + Zod validation, React Dropzone, React Markdown

## How It Works

1. User registers/logs in and receives a JWT.
2. User uploads a PDF. The backend extracts text, splits it into chunks, generates an embedding per chunk, and stores chunks + vectors in PostgreSQL (pgvector).
3. User asks a question. The question is embedded, the most similar chunks are retrieved via cosine distance, and those chunks are passed as context to the chat model.
4. The answer is returned along with the source chunks it was based on.

## Configuration

Real secrets are never committed. `backend/ChatWithDocs.API/appsettings.json` contains placeholders only. Provide real values locally via `appsettings.Development.json` (gitignored), .NET user-secrets, or environment variables:

- `ConnectionStrings__DefaultConnection` — PostgreSQL connection string (database must have the `vector` extension available)
- `Jwt__Key` — JWT signing secret (at least 32 characters)
- `OpenAI__ApiKey` — OpenAI API key

## Running Locally

Backend:

```bash
cd backend/ChatWithDocs.API
dotnet run
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```
