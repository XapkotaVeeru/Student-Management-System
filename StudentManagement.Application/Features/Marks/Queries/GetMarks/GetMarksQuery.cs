using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Marks;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.Features.Marks.Queries.GetMarks;

public class GetMarksQuery : IRequest<ResponseDto<PagedResult<MarkResponseDto>>>
{
    public MarkStatus? Status { get; }
    public int? ExamId { get; }
    public bool? IsReExam { get; }
    public int? StudentId { get; }
    public int? SubjectId { get; }
    public int? Page { get; }
    public int? PageSize { get; }

    public GetMarksQuery(MarkStatus? status, int? examId, bool? isReExam, int? studentId, int? subjectId,
        int? page, int? pageSize)
    {
        Status = status;
        ExamId = examId;
        IsReExam = isReExam;
        StudentId = studentId;
        SubjectId = subjectId;
        Page = page;
        PageSize = pageSize;
    }
}