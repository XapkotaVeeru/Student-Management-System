using MediatR;
using StudentManagement.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagement.Application.DTOs.Exams;
using StudentManagement.Application.Features.Exams.Commands.CreateExam;
using StudentManagement.Application.Features.Exams.Commands.SetExamActive;
using StudentManagement.Application.Features.Exams.Commands.UpdateExam;
using StudentManagement.Application.Features.Exams.Queries.GetExamById;
using StudentManagement.Application.Features.Exams.Queries.GetExams;

namespace Student_Management_System.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ExamController : ControllerBase
{
    private readonly IMediator _mediator;

    public ExamController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> CreateExam(CreateExamDto dto, CancellationToken cancellationToken)
    {
        var command = new CreateExamCommand(dto);

        var result = await _mediator.Send(command, cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }
    
    [HttpGet]
    [Authorize(Roles = RoleNames.Any)]
    public async Task<IActionResult> GetExams(int? schoolClassId, bool? isPublished, string? search,
        int? page, int? pageSize, CancellationToken cancellationToken)
    {
        var query = new GetExamsQuery(schoolClassId, isPublished, search, page, pageSize);

        var result = await _mediator.Send(query, cancellationToken);

        return Ok(result);
    }
    
    [HttpPut("{id}")]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> UpdateExam(int id, UpdateExamDto dto, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new UpdateExamCommand(id, dto), cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }
    
    [HttpPut("{id}/activate")]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> ActivateExam(int id, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new SetExamActiveCommand
            (id, true), cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }

    [HttpPut("{id}/deactivate")]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> DeactivateExam(int id, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send
            (new SetExamActiveCommand(id, false), cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }
    
    [HttpGet("{id:int}")]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> GetExamById(int id, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetExamByIdQuery(id), cancellationToken);

        if (!result.Status)
        {
            return NotFound(result);
        }

        return Ok(result);
    }
}