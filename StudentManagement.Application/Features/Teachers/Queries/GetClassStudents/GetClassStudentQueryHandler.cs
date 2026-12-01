using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Teachers;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.Teachers.Queries.GetClassStudents;

public class GetClassStudentsQueryHandler : IRequestHandler<GetClassStudentsQuery,
    ResponseDto<PagedResult<ClassStudentResponseDto>>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GetClassStudentsQueryHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<ResponseDto<PagedResult<ClassStudentResponseDto>>> Handle(
        GetClassStudentsQuery request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.UserId;

        if (userId == null)
        {
            return Fail("User not authenticated");
        }

        var teacher = await _context.Teachers.FirstOrDefaultAsync(
            x => x.UserId == userId, cancellationToken);

        if (teacher == null)
        {
            return Fail("Teacher profile not found");
        }

        if (!teacher.IsActive)
        {
            return Fail("Your account is not active");
        }

        var assigned = await _context.TeacherAssignments.AnyAsync(
            x => x.TeacherId == teacher.Id && x.SchoolClassId == request.SchoolClassId,
            cancellationToken);

        if (!assigned)
        {
            return Fail("You are not assigned to this class");
        }

        var query = _context.Students
            .Where(x => x.SchoolClassId == request.SchoolClassId && x.IsActive);

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim().ToLower();

            query = query.Where(x =>
                x.FirstName.ToLower().Contains(term) ||
                x.LastName.ToLower().Contains(term) ||
                x.StudentNumber.ToLower().Contains(term));
        }

        var result = await query
            .OrderBy(x => x.LastName)
            .ThenBy(x => x.FirstName)
            .ThenBy(x => x.Id)
            .Select(x => new ClassStudentResponseDto
            {
                Id = x.Id,
                StudentNumber = x.StudentNumber,
                FirstName = x.FirstName,
                LastName = x.LastName,
                Email = x.Email
            })
            .ToPagedResultAsync(request.Page, request.PageSize, cancellationToken);

        return new ResponseDto<PagedResult<ClassStudentResponseDto>>
        {
            Status = true,
            Message = "Students retrieved successfully",
            Data = result
        };
    }

    private static ResponseDto<PagedResult<ClassStudentResponseDto>> Fail(string message)
    {
        return new ResponseDto<PagedResult<ClassStudentResponseDto>>
        {
            Status = false,
            Message = message,
            Data = null
        };
    }
}