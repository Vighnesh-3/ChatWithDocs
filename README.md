# ChatWithDocs

Document chat / RAG project: ASP.NET Core backend (`backend/`) + React frontend (`frontend/`).

## Configuration

Do not commit real secrets. Copy values into `backend/ChatWithDocs.API/appsettings.Development.json` locally (gitignored) or use environment variables / user-secrets:

- `ConnectionStrings__DefaultConnection`
- `Jwt__Key`
- `OpenAI__ApiKey`

`appsettings.json` contains placeholders only.
