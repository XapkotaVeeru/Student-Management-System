using MediatR;
using StudentManagement.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagement.Application.DTOs.Notices;
using StudentManagement.Application.Features.Notices;
using StudentManagement.Application.Features.Notices.Commands.CreateNotice;
using StudentManagement.Application.Features.Notices.Commands.DeleteNotice;
using StudentManagement.Application.Features.Notices.Queries.GetNotices;

namespace Student_Management_System.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NoticeController(IMediator mediator) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(int? page, int? pageSize, CancellationToken ct) =>
        Ok(await mediator.Send(new GetNoticesQuery(page, pageSize), ct));

    [HttpPost]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> Create(CreateNoticeDto dto, CancellationToken ct)
    {
        var result = await mediator.Send(new CreateNoticeCommand(dto), ct);
        return result.Status ? Ok(result) : this.ToErrorResult(result);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var result = await mediator.Send(new DeleteNoticeCommand(id), ct);
        return result.Status ? Ok(result) : this.ToErrorResult(result);
    }
}