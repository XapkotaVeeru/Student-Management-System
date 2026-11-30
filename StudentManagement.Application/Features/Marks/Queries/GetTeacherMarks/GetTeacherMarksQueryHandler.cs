using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Marks;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.Marks.Queries.GetTeacherMarks;

public class GetTeacherMarksQueryHandler : IRequestHandler<GetTeacherMarksQuery,
    ResponseDto<PagedResult<TeacherMarkListItemDto>>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GetTeacherMarksQueryHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<ResponseDto<PagedResult<TeacherMarkListItemDto>>> Handle(
        GetTeacherMarksQuery request, CancellationToken cancellationToken)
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

        var teacherId = teacher.Id;

        var query =
            from m in _context.ExamMarks
            where m.EnteredByTeacherId == teacherId
            join e in _context.Exams on m.ExamId equals e.Id
            join s in _context.Subjects on m.SubjectId equals s.Id
            join st in _context.Students on m.StudentId equals st.Id
            select new { m, e, s, st };

        if (request.ExamId.HasValue)
        {
            query = query.Where(x => x.m.ExamId == request.ExamId.Value);
        }

        if (request.Status.HasValue)
        {
            query = query.Where(x => x.m.Status == request.Status.Value);
        }

        if (request.IsReExam.HasValue)
        {
            query = query.Where(x => x.m.IsReExam == request.IsReExam.Value);
        }

        var result = await query
            .OrderByDescending(x => x.m.UpdatedOn)
            .ThenByDescending(x => x.m.Id)
            .Select(x => new TeacherMarkListItemDto
            {
                Id = x.m.Id,
                ExamId = x.e.Id,
                ExamName = x.e.Name,
                SubjectId = x.s.Id,
                SubjectName = x.s.Name,
                StudentId = x.st.Id,
                StudentNumber = x.st.StudentNumber,
                StudentName = (x.st.FirstName + " " + x.st.LastName).Trim(),
                MarksObtained = x.m.MarksObtained,
                MaxMarks = x.m.MaxMarks,
                Status = x.m.Status,
                IsReExam = x.m.IsReExam,
                IsPublished = x.m.IsPublished,
                UpdatedOn = x.m.UpdatedOn,
                ReviewComment = _context.MarkApprovals
                    .Where(a => a.ExamMarkId == x.m.Id)
                    .OrderByDescending(a => a.ActionDate)
                    .Select(a => a.Comment)
                    .FirstOrDefault()
            })
            .ToPagedResultAsync(request.Page, request.PageSize, cancellationToken);

        return new ResponseDto<PagedResult<TeacherMarkListItemDto>>
        {
            Status = true,
            Message = "Marks retrieved successfully",
            Data = result
        };
    }

    private static ResponseDto<PagedResult<TeacherMarkListItemDto>> Fail(string message)
    {
        return new ResponseDto<PagedResult<TeacherMarkListItemDto>>
        {
            Status = false,
            Message = message,
            Data = null
        };
    }
}