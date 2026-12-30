using iText.Kernel.Pdf;
using iText.Kernel.Pdf.Canvas.Parser;
using iText.Kernel.Pdf.Canvas.Parser.Listener;
using ChatWithDocs.API.Services.Interfaces;

namespace ChatWithDocs.API.Services;

public class PdfExtractionService : IPdfExtractionService
{
    private readonly ILogger<PdfExtractionService> _logger;

    public PdfExtractionService(ILogger<PdfExtractionService> logger)
    {
        _logger = logger;
    }

    public Task<string> ExtractTextAsync(string filePath)
    {
        // iText7 is synchronous under the hood — wrap in Task.Run to avoid blocking the thread pool
        return Task.Run(() =>
        {
            if (!File.Exists(filePath))
                throw new FileNotFoundException($"PDF file not found: {filePath}");

            var sb = new System.Text.StringBuilder();

            using var reader = new PdfReader(filePath);
            using var pdf = new PdfDocument(reader);

            for (int i = 1; i <= pdf.GetNumberOfPages(); i++)
            {
                var strategy = new LocationTextExtractionStrategy();
                var page = pdf.GetPage(i);
                var text = PdfTextExtractor.GetTextFromPage(page, strategy);

                if (!string.IsNullOrWhiteSpace(text))
                {
                    sb.AppendLine(text);
                    sb.AppendLine(); // blank line between pages aids chunking
                }
            }

            var result = sb.ToString().Trim();
            _logger.LogInformation("Extracted {Chars} characters from {File}", result.Length, Path.GetFileName(filePath));
            return result;
        });
    }
}
