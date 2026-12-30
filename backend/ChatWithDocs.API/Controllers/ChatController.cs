using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ChatWithDocs.API.DTOs.Chat;
using ChatWithDocs.API.Services.Interfaces;

namespace ChatWithDocs.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ChatController : ControllerBase
{
    private readonly IChatService _chatService;

    public ChatController(IChatService chatService) => _chatService = chatService;

    [HttpPost("ask")]
    public async Task<IActionResult> Ask([FromBody] ChatRequest request)
    {
        var response = await _chatService.AskQuestionAsync(request, GetUserId());
        return Ok(response);
    }

    [HttpGet("history/{documentId:guid}")]
    public async Task<IActionResult> GetHistory(Guid documentId)
    {
        var history = await _chatService.GetChatHistoryAsync(documentId, GetUserId());
        return Ok(history);
    }

    private Guid GetUserId() =>
        Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
}
