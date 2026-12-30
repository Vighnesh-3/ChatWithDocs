namespace ChatWithDocs.API.DTOs.Documents;

public record DocumentDto(
    Guid Id,
    string OriginalFileName,
    long FileSizeBytes,
    string Status,
    int TotalChunks,
    DateTime CreatedAt,
    DateTime? ProcessedAt
);

public record UploadDocumentResponse(
    Guid DocumentId,
    string FileName,
    string Message
);
