using ChatWithDocs.API.Services.Interfaces;

namespace ChatWithDocs.API.Services;

/// <summary>
/// Splits text into overlapping chunks by word count.
/// WHY word-based (not character-based): tokens ~ words, so this keeps
/// chunks predictably sized for the embedding model's 8192-token context.
/// </summary>
public class TextChunkingService : ITextChunkingService
{
    private readonly ILogger<TextChunkingService> _logger;

    public TextChunkingService(ILogger<TextChunkingService> logger)
    {
        _logger = logger;
    }

    /// <param name="text">Full document text.</param>
    /// <param name="chunkSize">Target words per chunk (default 500 ≈ 375 tokens).</param>
    /// <param name="overlap">Words to repeat from the previous chunk (default 50) — preserves context across boundaries.</param>
    public IEnumerable<string> ChunkText(string text, int chunkSize = 500, int overlap = 50)
    {
        if (string.IsNullOrWhiteSpace(text))
            return Enumerable.Empty<string>();

        // Normalize whitespace
        var normalized = System.Text.RegularExpressions.Regex.Replace(text, @"\s+", " ").Trim();
        var words = normalized.Split(' ', StringSplitOptions.RemoveEmptyEntries);

        if (words.Length == 0)
            return Enumerable.Empty<string>();

        var chunks = new List<string>();
        int start = 0;

        while (start < words.Length)
        {
            int end = Math.Min(start + chunkSize, words.Length);
            var chunk = string.Join(" ", words[start..end]);
            chunks.Add(chunk);

            if (end == words.Length) break;
            start += chunkSize - overlap;   // slide forward, keeping `overlap` words for context
        }

        _logger.LogInformation("Chunked text into {Count} chunks (chunkSize={Size}, overlap={Overlap})",
            chunks.Count, chunkSize, overlap);

        return chunks;
    }
}
