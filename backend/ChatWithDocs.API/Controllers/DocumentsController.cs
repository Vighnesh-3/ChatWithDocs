using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ChatWithDocs.API.Services.Interfaces;

namespace ChatWithDocs.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DocumentsController : ControllerBase
{
    private readonly IDocumentService _documentService;
    private readonly IServiceScopeFactory _scopeFactory;

    public DocumentsController(IDocumentService documentService,IServiceScopeFactory scopeFactory)
    {        
        _documentService = documentService;
        _scopeFactory = scopeFactory;        
    }

    [HttpPost("upload")]
    public async Task<IActionResult> Upload(IFormFile file)
    {
        var userId = GetUserId();
        var result = await _documentService.UploadDocumentAsync(file, userId);

        // Fire-and-forget processing — don't make the client wait for embeddings
        _ = Task.Run(async () =>
        {
            using var scope = _scopeFactory.CreateScope();
            var scopedDocumentService = scope.ServiceProvider.GetRequiredService<IDocumentService>();
            try
            {
                await scopedDocumentService.ProcessDocumentAsync(result.DocumentId);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"BACKGROUND PROCESSING FAILED: {ex}");
            }
        });

        return Accepted(result);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var docs = await _documentService.GetUserDocumentsAsync(GetUserId());
        return Ok(docs);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var doc = await _documentService.GetDocumentAsync(id, GetUserId());
        return Ok(doc);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        await _documentService.DeleteDocumentAsync(id, GetUserId());
        return NoContent();
    }

    // ── Private ────────────────────────────────────────────────────
    private Guid GetUserId() =>
        Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
}
