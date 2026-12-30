using Microsoft.EntityFrameworkCore;
using Pgvector;
using ChatWithDocs.API.Data;
using ChatWithDocs.API.DTOs.Documents;
using ChatWithDocs.API.Models;
using ChatWithDocs.API.Services.Interfaces;

namespace ChatWithDocs.API.Services;

public class DocumentService : IDocumentService
{
    private readonly AppDbContext _db;
    private readonly IPdfExtractionService _pdfExtractor;
    private readonly ITextChunkingService _chunker;
    private readonly IEmbeddingService _embeddingService;
    private readonly IConfiguration _config;
    private readonly ILogger<DocumentService> _logger;

    public DocumentService(
        AppDbContext db,
        IPdfExtractionService pdfExtractor,
        ITextChunkingService chunker,
        IEmbeddingService embeddingService,
        IConfiguration config,
        ILogger<DocumentService> logger)
    {
        _db = db;
        _pdfExtractor = pdfExtractor;
        _chunker = chunker;
        _embeddingService = embeddingService;
        _config = config;
        _logger = logger;
    }

    // ── Upload ────────────────────────────────────────────────────

    public async Task<UploadDocumentResponse> UploadDocumentAsync(IFormFile file, Guid userId)
    {
        // Validate
        if (file.Length == 0) throw new ArgumentException("File is empty.");
        if (!file.FileName.EndsWith(".pdf", StringComparison.OrdinalIgnoreCase))
            throw new ArgumentException("Only PDF files are supported.");

        const long maxSize = 50 * 1024 * 1024; // 50 MB
        if (file.Length > maxSize) throw new ArgumentException("File exceeds the 50 MB limit.");

        // Store file
        var storageRoot = _config["Storage:LocalPath"] ?? "uploads";
        var userDir = Path.Combine(storageRoot, userId.ToString());
        Directory.CreateDirectory(userDir);

        var safeFileName = $"{Guid.NewGuid()}.pdf";
        var filePath = Path.Combine(userDir, safeFileName);

        await using (var stream = File.Create(filePath))
            await file.CopyToAsync(stream);

        // Persist document record
        var document = new Document
        {
            UserId = userId,
            FileName = safeFileName,
            OriginalFileName = file.FileName,
            FilePath = filePath,
            FileSizeBytes = file.Length,
            Status = DocumentStatus.Pending
        };

        _db.Documents.Add(document);
        await _db.SaveChangesAsync();

        _logger.LogInformation("Document uploaded: {DocId} by user {UserId}", document.Id, userId);
        return new UploadDocumentResponse(document.Id, file.FileName, "Upload successful. Processing started.");
    }

    // ── Process pipeline: extract → chunk → embed ─────────────────

    public async Task ProcessDocumentAsync(Guid documentId)
    {
        var document = await _db.Documents.FindAsync(documentId)
            ?? throw new KeyNotFoundException($"Document {documentId} not found.");

        document.Status = DocumentStatus.Processing;
        await _db.SaveChangesAsync();

        try
        {
            // 1. Extract text from PDF
            var fullText = await _pdfExtractor.ExtractTextAsync(document.FilePath);
            if (string.IsNullOrWhiteSpace(fullText))
                throw new InvalidOperationException("PDF contains no extractable text (scanned/image-only PDFs are not supported yet).");

            // 2. Chunk text
            var chunkTexts = _chunker.ChunkText(fullText).ToList();

            // 3. Generate embeddings (batched)
            var embeddings = (await _embeddingService.GetEmbeddingsBatchAsync(chunkTexts)).ToList();

            // 4. Persist chunks with embeddings
            var chunks = chunkTexts.Select((text, i) => new DocumentChunk
            {
                DocumentId = documentId,
                ChunkIndex = i,
                Content = text,
                TokenCount = text.Split(' ').Length, // rough estimate
                Embedding = new Vector(embeddings[i])
            }).ToList();

            _db.DocumentChunks.AddRange(chunks);

            // 5. Mark document as ready
            document.Status = DocumentStatus.Ready;
            document.TotalChunks = chunks.Count;
            document.ProcessedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync();
            _logger.LogInformation("Document {DocId} processed: {Count} chunks", documentId, chunks.Count);
        }
        catch (Exception ex)
        {
            document.Status = DocumentStatus.Failed;
            document.ErrorMessage = ex.Message;
            await _db.SaveChangesAsync();
            _logger.LogError(ex, "Failed to process document {DocId}", documentId);
            throw;
        }
    }

    // ── Queries ───────────────────────────────────────────────────

    public async Task<IEnumerable<DocumentDto>> GetUserDocumentsAsync(Guid userId)
    {
        return await _db.Documents
            .Where(d => d.UserId == userId)
            .OrderByDescending(d => d.CreatedAt)
            .Select(d => ToDto(d))
            .ToListAsync();
    }

    public async Task<DocumentDto> GetDocumentAsync(Guid documentId, Guid userId)
    {
        var doc = await _db.Documents
            .FirstOrDefaultAsync(d => d.Id == documentId && d.UserId == userId)
            ?? throw new KeyNotFoundException("Document not found.");
        return ToDto(doc);
    }

    public async Task DeleteDocumentAsync(Guid documentId, Guid userId)
    {
        var doc = await _db.Documents
            .FirstOrDefaultAsync(d => d.Id == documentId && d.UserId == userId)
            ?? throw new KeyNotFoundException("Document not found.");

        // Delete physical file
        if (File.Exists(doc.FilePath))
            File.Delete(doc.FilePath);

        _db.Documents.Remove(doc);
        await _db.SaveChangesAsync();
        _logger.LogInformation("Document {DocId} deleted by user {UserId}", documentId, userId);
    }

    private static DocumentDto ToDto(Document d) => new(
        d.Id, d.OriginalFileName, d.FileSizeBytes,
        d.Status.ToString(), d.TotalChunks, d.CreatedAt, d.ProcessedAt
    );
}
