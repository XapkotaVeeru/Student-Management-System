using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Marks;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.Marks.Queries.GetMarks;

public class GetMarksQueryHandler : IRequestHandler<GetMarksQuery, ResponseDto<PagedResult<MarkResponseDto>>>
{
    private readonly IApplicationDbContext _context;

    public GetMarksQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ResponseDto<PagedResult<MarkResponseDto>>> Handle(
        GetMarksQuery request,
        CancellationToken cancellationToken)
    {
        var query = _context.ExamMarks.AsQueryable();

        if (request.Status.HasValue)
        {
            query = query.Where(x => x.Status == request.Status.Value);
        }

        if (request.ExamId.HasValue)
        {
            query = query.Where(x => x.ExamId == request.ExamId.Value);
        }

        if (request.IsReExam.HasValue)
        {
            query = query.Where(x => x.IsReExam == request.IsReExam.Value);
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
            .OrderByDescending(x => x.UpdatedOn)
            .ThenByDescending(x => x.Id)
            .Select(x => new MarkResponseDto
            {
                Id = x.Id,
                ExamId = x.ExamId,
                MarksObtained = x.MarksObtained,
                MaxMarks = x.MaxMarks,
                SubjectId = x.SubjectId,
                StudentId = x.StudentId,
                EnteredOn = x.EnteredOn,
                UpdatedOn = x.UpdatedOn,
                Status = x.Status,
                IsReExam = x.IsReExam,
                IsPublished = x.IsPublished,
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

        return new ResponseDto<PagedResult<MarkResponseDto>>
        {
            Status = true,
            Message = "Marks retrieved successfully",
            Data = result
        };
    }
}