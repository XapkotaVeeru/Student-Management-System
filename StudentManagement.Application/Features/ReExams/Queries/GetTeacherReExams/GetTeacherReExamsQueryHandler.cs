using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.ReExam;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.Features.ReExams.Queries.GetTeacherReExams;

public class GetTeacherReExamsQueryHandler : IRequestHandler<GetTeacherReExamsQuery,
    ResponseDto<PagedResult<TeacherReExamResponseDto>>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GetTeacherReExamsQueryHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<ResponseDto<PagedResult<TeacherReExamResponseDto>>> Handle(
        GetTeacherReExamsQuery request, CancellationToken cancellationToken)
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
            from a in _context.ReExamApplications
            where a.Status == ReExamStatus.Approved
            join e in _context.Exams on a.ExamId equals e.Id
            join s in _context.Subjects on a.SubjectId equals s.Id
            join st in _context.Students on a.StudentId equals st.Id
            where e.IsActive && st.IsActive
                  && _context.TeacherAssignments.Any(t =>
                      t.TeacherId == teacherId &&
                      t.SchoolClassId == e.SchoolClassId &&
                      t.SubjectId == a.SubjectId)
                  && !_context.ExamMarks.Any(m =>
                      m.IsReExam &&
                      m.ExamId == a.ExamId &&
                      m.StudentId == a.StudentId &&
                      m.SubjectId == a.SubjectId)
            orderby a.AppliedAt, a.Id
            select new TeacherReExamResponseDto
            {
                ApplicationId = a.Id,
                ExamId = e.Id,
                ExamName = e.Name,
                SubjectId = s.Id,
                SubjectName = s.Name,
                StudentId = st.Id,
                StudentNumber = st.StudentNumber,
                StudentName = (st.FirstName + " " + st.LastName).Trim(),
                Reason = a.Reason,
                AppliedAt = a.AppliedAt
            };

        var result = await query.ToPagedResultAsync(request.Page, request.PageSize, cancellationToken);

        return new ResponseDto<PagedResult<TeacherReExamResponseDto>>
        {
            Status = true,
            Message = "Re-exam applications retrieved successfully",
            Data = result
        };
    }

    private static ResponseDto<PagedResult<TeacherReExamResponseDto>> Fail(string message)
    {
        return new ResponseDto<PagedResult<TeacherReExamResponseDto>>
        {
            Status = false,
            Message = message,
            Data = null
        };
    }
}