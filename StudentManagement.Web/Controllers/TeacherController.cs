using MediatR;
using StudentManagement.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagement.Application.DTOs.Marks;
using StudentManagement.Application.DTOs.Teachers;
using StudentManagement.Application.Features.Marks.Commands.EnterMark;
using StudentManagement.Application.Features.Marks.Commands.SubmitMark;
using StudentManagement.Application.Features.Marks.Commands.UpdateMark;
using StudentManagement.Application.Features.Marks.Queries.GetTeacherMarks;
using StudentManagement.Application.Features.ReExams.Commands.EnterReExamMark;
using StudentManagement.Application.Features.ReExams.Queries.GetTeacherReExams;
using StudentManagement.Application.Features.Teachers.Commands.ActivateTeacher;
using StudentManagement.Application.Features.Teachers.Commands.DeactivateTeacher;
using StudentManagement.Application.Features.Teachers.Commands.UpdateTeacher;
using StudentManagement.Application.Features.Teachers.Queries.GetClassStudents;
using StudentManagement.Application.Features.Teachers.Queries.GetMyClasses;
using StudentManagement.Application.Features.Teachers.Queries.GetMyProfile;
using StudentManagement.Application.Features.Teachers.Queries.GetMySubjects;
using StudentManagement.Application.Features.Teachers.Queries.GetTeacherById;
using StudentManagement.Application.Features.Teachers.Queries.GetTeachers;
using StudentManagement.Domain.Enums;

namespace Student_Management_System.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TeacherController : ControllerBase
{
    private readonly IMediator _mediator;

    public TeacherController(IMediator mediator)
    {
        _mediator = mediator;
    }
    
    [HttpPost("exams/{examId}/marks")]
    [Authorize(Roles = RoleNames.Teacher)]
    public async Task<IActionResult> EnterMark(
        int examId,
        EnterMarkDto dto,
        CancellationToken cancellationToken)
    {
        var command = new EnterMarkCommand(examId, dto);

        var result = await _mediator.Send(
            command,
            cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }

    
    [HttpPut("marks/{markId}/submit")]
    [Authorize(Roles = RoleNames.Teacher)]
    public async Task<IActionResult> SubmitMark(
        int markId,
        CancellationToken cancellationToken)
    {
        var command = new SubmitMarkCommand(markId);

        var result = await _mediator.Send(
            command,
            cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }

    
    [HttpPost("re-exams/{applicationId}/marks")]
    [Authorize(Roles = RoleNames.Teacher)]
    public async Task<IActionResult> EnterReExamMark(
        int applicationId,
        EnterReExamMarkDto dto,
        CancellationToken cancellationToken)
    {
        var command = new EnterReExamMarkCommand(
            applicationId,
            dto.MarksObtained,
            dto.MaxMarks);

        var result = await _mediator.Send(
            command,
            cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }
    
    
    [HttpPut("{id}")]
    [Authorize(Roles = RoleNames.AdminOrTeacher)]
    public async Task<IActionResult> UpdateTeacher(int id, UpdateTeacherDto dto, CancellationToken cancellationToken)
    {
        var command = new UpdateTeacherCommand(id, dto);

        var result = await _mediator.Send(command, cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }
    
    [HttpGet("me")]
    [Authorize(Roles = RoleNames.Teacher)]
    public async Task<IActionResult> GetMyProfile(CancellationToken cancellationToken)
    {
        var query = new GetMyTeacherProfileQuery();

        var result = await _mediator.Send(query, cancellationToken);

        if (!result.Status)
        {
            return NotFound(result);
        }

        return Ok(result);
    }
    
    
    [HttpGet("subjects")]
    [Authorize(Roles = RoleNames.Teacher)]
    public async Task<IActionResult> GetMySubjects([FromQuery] int? classId, CancellationToken cancellationToken)
    {
        var query = new GetMySubjectsQuery { ClassId = classId };

        var result = await _mediator.Send(query, cancellationToken);

        return Ok(result);
    }
    
    [HttpGet("classes")]
    [Authorize(Roles = RoleNames.Teacher)]
    public async Task<IActionResult> GetMyClasses(CancellationToken cancellationToken)
    {
        var query = new GetMyClassesQuery();

        var result = await _mediator.Send(query, cancellationToken);

        return Ok(result);
    }
    
    [HttpPut("{id}/deactivate")]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> DeactivateTeacher(int id, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new DeactivateTeacherCommand(id), cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }

    [HttpPut("{id}/activate")]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> ActivateTeacher(int id, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new ActivateTeacherCommand(id), cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }
    
    [HttpGet]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> GetTeachers(
        [FromQuery] bool? isActive,
        [FromQuery] string? search,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetTeachersQuery(isActive, search, page, pageSize),
            cancellationToken);

        return Ok(result);
    }
    
    [HttpPut("marks/{markId}")]
    [Authorize(Roles = RoleNames.Teacher)]
    public async Task<IActionResult> UpdateMark(int markId, UpdateMarkDto dto, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new UpdateMarkCommand(markId, dto), 
            cancellationToken);
        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }
        return Ok(result);
    }
    
    [HttpGet("classes/{classId:int}/students")]
    [Authorize(Roles = RoleNames.Teacher)]
    public async Task<IActionResult> GetClassStudents(int classId, string? search, int? page, int? pageSize,
        CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetClassStudentsQuery(classId, search, page, pageSize),
            cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }

    [HttpGet("re-exams")]
    [Authorize(Roles = RoleNames.Teacher)]
    public async Task<IActionResult> GetApprovedReExams(int? page, int? pageSize,
        CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetTeacherReExamsQuery(page, pageSize), cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }

    [HttpGet("marks")]
    [Authorize(Roles = RoleNames.Teacher)]
    public async Task<IActionResult> GetMyMarks(int? examId, MarkStatus? status, bool? isReExam,
        int? page, int? pageSize, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetTeacherMarksQuery(examId, status, isReExam, page, pageSize),
            cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }

    [HttpGet("{id:int}")]
    [Authorize(Roles = RoleNames.Admin)]
    public async Task<IActionResult> GetTeacherById(int id, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetTeacherByIdQuery(id), cancellationToken);

        if (!result.Status)
        {
            return NotFound(result);
        }

        return Ok(result);
    }
}
