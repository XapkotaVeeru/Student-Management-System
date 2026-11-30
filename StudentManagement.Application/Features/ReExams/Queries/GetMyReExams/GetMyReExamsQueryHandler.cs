using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.ReExam;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.ReExams.Queries.GetMyReExams;

public class GetMyReExamsQueryHandler : IRequestHandler<GetMyReExamsQuery,
    ResponseDto<PagedResult<MyReExamResponseDto>>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GetMyReExamsQueryHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<ResponseDto<PagedResult<MyReExamResponseDto>>> Handle(
        GetMyReExamsQuery request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.UserId;

        if (userId == null)
        {
            return Fail("User not authenticated");
        }

        var student = await _context.Students.FirstOrDefaultAsync(
            x => x.UserId == userId, cancellationToken);

        if (student == null)
        {
            return Fail("Student profile not found");
        }

        if (!student.IsActive)
        {
            return Fail("Your account is not active");
        }

        var studentId = student.Id;

        var query =
            from a in _context.ReExamApplications
            where a.StudentId == studentId
            join e in _context.Exams on a.ExamId equals e.Id
            join s in _context.Subjects on a.SubjectId equals s.Id
            select new { a, e, s };

        if (request.Status.HasValue)
        {
            query = query.Where(x => x.a.Status == request.Status.Value);
        }

        var result = await query
            .OrderByDescending(x => x.a.AppliedAt)
            .ThenByDescending(x => x.a.Id)
            .Select(x => new MyReExamResponseDto
            {
                Id = x.a.Id,
                ExamId = x.e.Id,
                ExamName = x.e.Name,
                SubjectId = x.s.Id,
                SubjectName = x.s.Name,
                Reason = x.a.Reason,
                Status = x.a.Status,
                AppliedAt = x.a.AppliedAt,
                ReviewedAt = x.a.ReviewedAt,
                Comment = x.a.Comment
            })
            .ToPagedResultAsync(request.Page, request.PageSize, cancellationToken);

        return new ResponseDto<PagedResult<MyReExamResponseDto>>
        {
            Status = true,
            Message = "Re-exam applications retrieved successfully",
            Data = result
        };
    }

    private static ResponseDto<PagedResult<MyReExamResponseDto>> Fail(string message)
    {
        return new ResponseDto<PagedResult<MyReExamResponseDto>>
        {
            Status = false,
            Message = message,
            Data = null
        };
    }
}