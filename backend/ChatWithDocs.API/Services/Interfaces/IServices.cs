using ChatWithDocs.API.DTOs.Auth;
using ChatWithDocs.API.DTOs.Documents;
using ChatWithDocs.API.DTOs.Chat;

namespace ChatWithDocs.API.Services.Interfaces;

// ── Auth ──────────────────────────────────────────────────────────
public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest request);
    Task<AuthResponse> LoginAsync(LoginRequest request);
}

// ── Document ──────────────────────────────────────────────────────
public interface IDocumentService
{
    Task<UploadDocumentResponse> UploadDocumentAsync(IFormFile file, Guid userId);
    Task ProcessDocumentAsync(Guid documentId);           // extract → chunk → embed
    Task<IEnumerable<DocumentDto>> GetUserDocumentsAsync(Guid userId);
    Task<DocumentDto> GetDocumentAsync(Guid documentId, Guid userId);
    Task DeleteDocumentAsync(Guid documentId, Guid userId);
}

// ── PDF Extraction ────────────────────────────────────────────────
public interface IPdfExtractionService
{
    Task<string> ExtractTextAsync(string filePath);
}

// ── Text Chunking ─────────────────────────────────────────────────
public interface ITextChunkingService
{
    IEnumerable<string> ChunkText(string text, int chunkSize = 500, int overlap = 50);
}

// ── Embedding ────────────────────────────────────────────────────
public interface IEmbeddingService
{
    Task<float[]> GetEmbeddingAsync(string text);
    Task<IEnumerable<float[]>> GetEmbeddingsBatchAsync(IEnumerable<string> texts);
}

// ── Chat ─────────────────────────────────────────────────────────
public interface IChatService
{
    Task<ChatResponse> AskQuestionAsync(ChatRequest request, Guid userId);
    Task<IEnumerable<ChatHistoryDto>> GetChatHistoryAsync(Guid documentId, Guid userId);
}
