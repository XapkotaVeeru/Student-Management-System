using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Exams;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.Features.Exams.Queries.GetExams;

public class GetExamsQueryHandler : IRequestHandler<GetExamsQuery, ResponseDto<PagedResult<ExamResponseDto>>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GetExamsQueryHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<ResponseDto<PagedResult<ExamResponseDto>>> Handle(GetExamsQuery request,
        CancellationToken cancellationToken)
    {
        var userId = _currentUserService.UserId;
        var userRole = _currentUserService.UserRole;

        var examsQuery = _context.Exams.AsQueryable();

        if (!userId.HasValue || !userRole.HasValue)
        {
            examsQuery = examsQuery.Where(x => false);
        }
        else if (userRole == UserRole.Admin)
        {
            // Admin can see all exams.
        }
        else if (userRole == UserRole.Teacher)
        {
            var teacher = await _context.Teachers
                .FirstOrDefaultAsync(x => x.UserId == userId.Value, cancellationToken);

            if (teacher == null || !teacher.IsActive)
            {
                examsQuery = examsQuery.Where(x => false);
            }
            else
            {
                var teacherClassIds = _context.TeacherAssignments
                    .Where(x => x.TeacherId == teacher.Id)
                    .Select(x => x.SchoolClassId);

                examsQuery = examsQuery
                    .Where(x => x.IsActive && teacherClassIds.Contains(x.SchoolClassId));
            }
        }
        else if (userRole == UserRole.Student)
        {
            var student = await _context.Students
                .FirstOrDefaultAsync(x => x.UserId == userId.Value, cancellationToken);

            if (student == null || !student.IsActive || !student.SchoolClassId.HasValue)
            {
                examsQuery = examsQuery.Where(x => false);
            }
            else
            {
                var classId = student.SchoolClassId.Value;

                examsQuery = examsQuery
                    .Where(x => x.IsActive && x.IsPublished && x.SchoolClassId == classId);
            }
        }
        else
        {
            examsQuery = examsQuery.Where(x => false);
        }

        if (request.SchoolClassId.HasValue)
        {
            examsQuery = examsQuery.Where(x => x.SchoolClassId == request.SchoolClassId.Value);
        }

        if (request.IsPublished.HasValue)
        {
            examsQuery = examsQuery.Where(x => x.IsPublished == request.IsPublished.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim().ToLower();

            examsQuery = examsQuery.Where(x => x.Name.ToLower().Contains(term));
        }

        var result = await examsQuery
            .OrderByDescending(x => x.StartDate)
            .ThenByDescending(x => x.Id)
            .Select(exam => new ExamResponseDto
            {
                Id = exam.Id,
                StartDate = exam.StartDate,
                EndDate = exam.EndDate,
                SchoolClassId = exam.SchoolClassId,
                Name = exam.Name,
                ExamType = exam.ExamType,
                IsActive = exam.IsActive,
                IsPublished = exam.IsPublished
            })
            .ToPagedResultAsync(request.Page, request.PageSize, cancellationToken);

        return new ResponseDto<PagedResult<ExamResponseDto>>
        {
            Status = true,
            Message = "Exams retrieved successfully",
            Data = result
        };
    }
}