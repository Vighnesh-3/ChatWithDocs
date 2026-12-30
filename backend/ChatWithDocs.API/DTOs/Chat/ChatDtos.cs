using System.ComponentModel.DataAnnotations;

namespace ChatWithDocs.API.DTOs.Chat;

public record ChatRequest(
    [Required] Guid DocumentId,
    [Required, MinLength(1)] string Question
);

public record ChatResponse(
    string Answer,
    IEnumerable<SourceChunkDto> SourceChunks
);

public record SourceChunkDto(
    Guid ChunkId,
    int ChunkIndex,
    string Content,
    double SimilarityScore
);

public record ChatHistoryDto(
    Guid Id,
    string Role,
    string Content,
    DateTime CreatedAt
);
