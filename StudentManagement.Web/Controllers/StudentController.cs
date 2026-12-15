using MediatR;
using StudentManagement.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagement.Application.DTOs.ReExam;
using StudentManagement.Application.DTOs.Students;
using StudentManagement.Application.Features.Promotions.Queries.GetMyPromotions;
using StudentManagement.Application.Features.ReExams.Commands.ApplyReExam;
using StudentManagement.Application.Features.ReExams.Queries.GetMyReExams;
using StudentManagement.Application.Features.Students.Commands.ActivateStudent;
using StudentManagement.Application.Features.Students.Commands.DeactivateStudent;
using StudentManagement.Application.Features.Students.Commands.UpdateStudent;
using StudentManagement.Application.Features.Students.Queries.GetMyProfile;
using StudentManagement.Application.Features.Students.Queries.GetMyResults;
using StudentManagement.Application.Features.Students.Queries.GetMySubjects;
using StudentManagement.Application.Features.Students.Queries.GetStudentById;
using StudentManagement.Application.Features.Students.Queries.GetStudents;
using StudentManagement.Domain.Enums;

namespace Student_Management_System.Controllers;

[ApiController]
[Route("api/[controller]")]
public class StudentController : ControllerBase
{
    private readonly IMediator _mediator;

    public StudentController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("me")]
    [Authorize(Roles = RoleNames.Student)]
    public async Task<IActionResult> GetMyProfile(
        CancellationToken cancellationToken)
    {
        var query = new GetMyProfileQuery();

        var result = await _mediator.Send(query, cancellationToken);

        if (!result.Status)
        {
            return NotFound(result);
        }

        return Ok(result);
    }
    
    [HttpGet("subjects")]
    [Authorize(Roles = RoleNames.Student)]
    public async Task<IActionResult> GetMySubjects(
        CancellationToken cancellationToken)
    {
        var query = new GetMySubjectsQuery();

        var result = await _mediator.Send(query, cancellationToken);

        if (!result.Status)
        {
            return NotFound(result);
        }

        return Ok(result);
    }
    
    [HttpGet("results")]
    [Authorize(Roles = RoleNames.Student)]
    public async Task<IActionResult> GetMyResults(
        CancellationToken cancellationToken)
    {
        var query = new GetMyResultsQuery();

        var result = await _mediator.Send(query, cancellationToken);

        if (!result.Status)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    [HttpPost("re-exams")]
    [Authorize(Roles = RoleNames.Student)]
    public async Task<IActionResult> ApplyForReExam(ApplyReExamDto dto, CancellationToken cancellationToken)
    {
        var command = new ApplyReExamCommand(dto);

        var result = await _mediator.Send(command, cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }
    
    [HttpPut("{id}")]
    [Authorize(Roles = RoleNames.AdminOrStudent)]
    public async Task<IActionResult> UpdateStudent(int id, UpdateStudentDto dto, CancellationToken cancellationToken)
    {
        var command = new UpdateStudentCommand(id, dto);

        var result = await _mediator.Send(command, cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }
        return Ok(result);
    }
    
    [HttpPut("{id}/deactivate")]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> DeactivateStudent(int id, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new DeactivateStudentCommand(id), cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }

    [HttpPut("{id}/activate")]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> ActivateStudent(int id, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new ActivateStudentCommand(id), cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }
    
    [HttpGet]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> GetStudents(
        [FromQuery] int? schoolClassId,
        [FromQuery] bool? isActive,
        [FromQuery] string? search,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(
            new GetStudentsQuery(schoolClassId, isActive, search, page, pageSize),
            cancellationToken);

        return Ok(result);
    }
    
    [HttpGet("re-exams")]
    [Authorize(Roles = RoleNames.Student)]
    public async Task<IActionResult> GetMyReExams(ReExamStatus? status, int? page, int? pageSize,
        CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetMyReExamsQuery(status, page, pageSize), cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }

    [HttpGet("promotions")]
    [Authorize(Roles = RoleNames.Student)]
    public async Task<IActionResult> GetMyPromotions(int? page, int? pageSize,
        CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetMyPromotionsQuery(page, pageSize), cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }

    [HttpGet("{id:int}")]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> GetStudentById(int id, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetStudentByIdQuery(id), cancellationToken);

        if (!result.Status)
        {
            return NotFound(result);
        }

        return Ok(result);
    }
}