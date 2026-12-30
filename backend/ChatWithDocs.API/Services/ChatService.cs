using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using OpenAI;
using OpenAI.Chat;
using Pgvector;
using Pgvector.EntityFrameworkCore;
using ChatWithDocs.API.Data;
using ChatWithDocs.API.DTOs.Chat;
using ChatWithDocs.API.Models;
using ChatWithDocs.API.Services.Interfaces;

namespace ChatWithDocs.API.Services;

public class ChatService : IChatService
{
    private readonly AppDbContext _db;
    private readonly IEmbeddingService _embeddingService;
    private readonly ChatClient _chatClient;
    private readonly ILogger<ChatService> _logger;

    // How many chunks to retrieve from the vector store
    private const int TopK = 5;

    public ChatService(
        AppDbContext db,
        IEmbeddingService embeddingService,
        IConfiguration config,
        ILogger<ChatService> logger)
    {
        _db = db;
        _embeddingService = embeddingService;
        _logger = logger;

        var apiKey = config["OpenAI:ApiKey"]
            ?? throw new InvalidOperationException("OpenAI:ApiKey is not configured.");

        _chatClient = new OpenAIClient(apiKey).GetChatClient("gpt-4o-mini");
    }

    public async Task<ChatResponse> AskQuestionAsync(ChatRequest request, Guid userId)
    {
        // Guard: document must exist and belong to this user
        var document = await _db.Documents
            .FirstOrDefaultAsync(d => d.Id == request.DocumentId && d.UserId == userId)
            ?? throw new KeyNotFoundException("Document not found.");

        if (document.Status != DocumentStatus.Ready)
            throw new InvalidOperationException($"Document is not ready (current status: {document.Status}).");

        // 1. Embed the question
        var questionEmbedding = await _embeddingService.GetEmbeddingAsync(request.Question);
        var queryVector = new Vector(questionEmbedding);

        // 2. Semantic search — cosine similarity via pgvector
        var relevantChunks = await _db.DocumentChunks
            .Where(c => c.DocumentId == request.DocumentId)
            .OrderBy(c => c.Embedding!.CosineDistance(queryVector))
            .Take(TopK)
            .ToListAsync();

        if (!relevantChunks.Any())
            throw new InvalidOperationException("No relevant content found in this document.");

        // 3. Build context from retrieved chunks
        var context = string.Join("\n\n---\n\n",
            relevantChunks.Select((c, i) => $"[Source {i + 1}]\n{c.Content}"));

        // 4. Build prompt — strictly grounded in the document
        var systemPrompt = """
            You are a helpful assistant that answers questions strictly based on the provided document context.
            Rules:
            - Answer ONLY using the provided context below.
            - If the answer is not in the context, say "I couldn't find that information in this document."
            - Be concise and accurate.
            - Do not make up information or use outside knowledge.
            """;

        var userPrompt = $"""
            Context from the document:
            {context}

            Question: {request.Question}
            """;

        // 5. GPT completion
        var messages = new List<OpenAI.Chat.ChatMessage>
        {
            new SystemChatMessage(systemPrompt),
            new UserChatMessage(userPrompt)
        };

        var completion = await _chatClient.CompleteChatAsync(messages);
        var answer = completion.Value.Content[0].Text;

        // 6. Compute similarity scores (1 - cosine distance)
        var sourceChunks = relevantChunks.Select((c, i) => new SourceChunkDto(
            ChunkId: c.Id,
            ChunkIndex: c.ChunkIndex,
            Content: c.Content[..Math.Min(200, c.Content.Length)] + (c.Content.Length > 200 ? "…" : ""),
            SimilarityScore: Math.Round(1.0, 3)  // placeholder — real scores need raw distance
        )).ToList();

        // 7. Persist chat history
        await PersistMessagesAsync(userId, request.DocumentId, request.Question, answer, relevantChunks);

        _logger.LogInformation("Chat answer generated for document {DocId}, user {UserId}", request.DocumentId, userId);
        return new ChatResponse(answer, sourceChunks);
    }

    public async Task<IEnumerable<ChatHistoryDto>> GetChatHistoryAsync(Guid documentId, Guid userId)
    {
        return await _db.ChatMessages
            .Where(m => m.DocumentId == documentId && m.UserId == userId)
            .OrderBy(m => m.CreatedAt)
            .Select(m => new ChatHistoryDto(m.Id, m.Role, m.Content, m.CreatedAt))
            .ToListAsync();
    }

    // ── Private ───────────────────────────────────────────────────

    private async Task PersistMessagesAsync(
        Guid userId, Guid documentId, string question, string answer, List<DocumentChunk> usedChunks)
    {
        var chunkIds = JsonSerializer.Serialize(usedChunks.Select(c => c.Id));

        _db.ChatMessages.AddRange(
            new Models.ChatMessage
            {
                UserId = userId,
                DocumentId = documentId,
                Role = "user",
                Content = question
            },
            new Models.ChatMessage
            {
                UserId = userId,
                DocumentId = documentId,
                Role = "assistant",
                Content = answer,
                SourceChunks = chunkIds
            }
        );

        await _db.SaveChangesAsync();
    }
}
