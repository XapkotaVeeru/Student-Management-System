using MediatR;
using StudentManagement.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagement.Application.DTOs.Promotions;
using StudentManagement.Application.Features.Promotions.Commands.PromoteStudent;
using StudentManagement.Application.Features.Promotions.Queries.GetPromotions;
using StudentManagement.Domain.Enums;

namespace Student_Management_System.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = RoleNames.Admin)]
public class PromotionController : ControllerBase
{
    private readonly IMediator _mediator;

    public PromotionController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    public async Task<IActionResult> PromoteStudent(PromoteStudentDto dto,
        CancellationToken cancellationToken)
    {
        var command = new PromoteStudentCommand(dto);

        var result = await _mediator.Send(command, cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }
    
    [HttpGet]
    public async Task<IActionResult> GetPromotions([FromQuery] int? studentId, [FromQuery] PromotionStatus? status,
        [FromQuery] int? page, [FromQuery] int? pageSize, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetPromotionsQuery(studentId, status, page, pageSize),
            cancellationToken);

        return Ok(result);
    }
}