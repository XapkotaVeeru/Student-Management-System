using MediatR;
using StudentManagement.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagement.Application.DTOs.Marks;
using StudentManagement.Application.DTOs.ReExam;
using StudentManagement.Application.Features.Exams.Commands.PublishExam;
using StudentManagement.Application.Features.Marks.Commands.ReviewMark;
using StudentManagement.Application.Features.Marks.Queries.GetMarks;
using StudentManagement.Application.Features.ReExams.Commands.PublishReExam;
using StudentManagement.Application.Features.ReExams.Commands.ReviewReExam;
using StudentManagement.Application.Features.ReExams.Queries.GetReExamApplications;
using StudentManagement.Domain.Enums;

namespace Student_Management_System.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = RoleNames.Admin)]
public class AdminController : ControllerBase
{
    private readonly IMediator _mediator;

    public AdminController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPut("marks/{markId}/review")]
    public async Task<IActionResult> ReviewMark(
        int markId,
        ReviewMarkDto dto,
        CancellationToken cancellationToken)
    {
        var command = new ReviewMarkCommand(markId, dto);

        var result = await _mediator.Send(command, cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }
        
        return Ok(result);
    }
    
    [HttpPut("exams/{examId}/publish")]
    public async Task<IActionResult> PublishExam(int examId, CancellationToken cancellationToken)
    {
        var command = new PublishExamCommand(examId);

        var result = await _mediator.Send(command, cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }
        
        return Ok(result);
    }
    
    [HttpPut("re-exams/{applicationId}/review")]
    public async Task<IActionResult> ReviewReExam(int applicationId, ReviewReExamDto dto, CancellationToken cancellationToken)
    {
        var command = new ReviewReExamCommand(applicationId, dto);

        var result = await _mediator.Send(command, cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }
        
        return Ok(result);
    }
    
    [HttpPut("re-exams/{markId}/publish")]
    public async Task<IActionResult> PublishReExam(int markId, CancellationToken cancellationToken)
    {
        var command = new PublishReExamCommand(markId);

        var result = await _mediator.Send(command, cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }
        
        return Ok(result);
    }
    
    [HttpGet("marks")]
    public async Task<IActionResult> GetMarks(
        [FromQuery] MarkStatus? status,
        [FromQuery] int? examId,
        [FromQuery] bool? isReExam,
        [FromQuery] int? studentId,
        [FromQuery] int? subjectId,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(
            new GetMarksQuery(status, examId, isReExam, studentId, subjectId, page, pageSize),
            cancellationToken);

        return Ok(result);
    }
    
    [HttpGet("re-exams")]
    public async Task<IActionResult> GetReExamApplications(
        [FromQuery] ReExamStatus? status,
        [FromQuery] int? examId,
        [FromQuery] int? studentId,
        [FromQuery] int? subjectId,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(
            new GetReExamApplicationsQuery(status, examId, studentId, subjectId, page, pageSize),
            cancellationToken);

        return Ok(result);
    }
}