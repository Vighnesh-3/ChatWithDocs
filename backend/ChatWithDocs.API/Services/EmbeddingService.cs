using OpenAI;
using OpenAI.Embeddings;
using ChatWithDocs.API.Services.Interfaces;

namespace ChatWithDocs.API.Services;

public class EmbeddingService : IEmbeddingService
{
    private readonly EmbeddingClient _client;
    private readonly ILogger<EmbeddingService> _logger;

    // text-embedding-3-small: 1536 dims, cheap, fast, very good quality
    private const string EmbeddingModel = "text-embedding-3-small";

    public EmbeddingService(IConfiguration config, ILogger<EmbeddingService> logger)
    {
        _logger = logger;
        var apiKey = config["OpenAI:ApiKey"]
            ?? throw new InvalidOperationException("OpenAI:ApiKey is not configured.");

        var openAiClient = new OpenAIClient(apiKey);
        _client = openAiClient.GetEmbeddingClient(EmbeddingModel);
    }

    public async Task<float[]> GetEmbeddingAsync(string text)
    {
        var response = await _client.GenerateEmbeddingAsync(text);
        return response.Value.ToFloats().ToArray();
    }

    public async Task<IEnumerable<float[]>> GetEmbeddingsBatchAsync(IEnumerable<string> texts)
    {
        var textList = texts.ToList();
        _logger.LogInformation("Generating embeddings for {Count} chunks", textList.Count);

        // Batch in groups of 100 to stay well within OpenAI rate limits
        const int batchSize = 100;
        var results = new List<float[]>();

        for (int i = 0; i < textList.Count; i += batchSize)
        {
            var batch = textList.Skip(i).Take(batchSize).ToList();
            var response = await _client.GenerateEmbeddingsAsync(batch);

            // Results are ordered the same as the input
            results.AddRange(response.Value.Select(e => e.ToFloats().ToArray()));

            if (i + batchSize < textList.Count)
                await Task.Delay(200); // gentle rate-limit buffer between batches
        }

        return results;
    }
}
