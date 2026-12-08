using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.ReExam;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.ReExams.Queries.GetReExamApplications;

public class GetReExamApplicationsQueryHandler
    : IRequestHandler<GetReExamApplicationsQuery, ResponseDto<PagedResult<ReExamResponseDto>>>
{
    private readonly IApplicationDbContext _context;

    public GetReExamApplicationsQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ResponseDto<PagedResult<ReExamResponseDto>>> Handle(
        GetReExamApplicationsQuery request,
        CancellationToken cancellationToken)
    {
        var query = _context.ReExamApplications.AsQueryable();

        if (request.Status.HasValue)
        {
            query = query.Where(x => x.Status == request.Status.Value);
        }

        if (request.ExamId.HasValue)
        {
            query = query.Where(x => x.ExamId == request.ExamId.Value);
        }

        if (request.StudentId.HasValue)
        {
            query = query.Where(x => x.StudentId == request.StudentId.Value);
        }

        if (request.SubjectId.HasValue)
        {
            query = query.Where(x => x.SubjectId == request.SubjectId.Value);
        }

        var result = await query
            .OrderByDescending(x => x.AppliedAt)
            .ThenByDescending(x => x.Id)
            .Select(x => new ReExamResponseDto
            {
                Id = x.Id,
                ExamId = x.ExamId,
                SubjectId = x.SubjectId,
                StudentId = x.StudentId,
                Reason = x.Reason,
                Status = x.Status,
                AppliedAt = x.AppliedAt,
                ReviewedAt = x.ReviewedAt,
                ReviewedByUserId = x.ReviewedByUserId,
                Comment = x.Comment,
                StudentName = _context.Students
                    .Where(student => student.Id == x.StudentId)
                    .Select(student => student.FirstName + " " + student.LastName)
                    .FirstOrDefault() ?? "",
                StudentNumber = _context.Students
                    .Where(student => student.Id == x.StudentId)
                    .Select(student => student.StudentNumber)
                    .FirstOrDefault() ?? "",
                ExamName = _context.Exams
                    .Where(exam => exam.Id == x.ExamId)
                    .Select(exam => exam.Name)
                    .FirstOrDefault() ?? "",
                SubjectName = _context.Subjects
                    .Where(subject => subject.Id == x.SubjectId)
                    .Select(subject => subject.Name)
                    .FirstOrDefault() ?? ""
            })
            .ToPagedResultAsync(request.Page, request.PageSize, cancellationToken);

        return new ResponseDto<PagedResult<ReExamResponseDto>>
        {
            Status = true,
            Message = "Re-exam applications retrieved successfully",
            Data = result
        };
    }
}