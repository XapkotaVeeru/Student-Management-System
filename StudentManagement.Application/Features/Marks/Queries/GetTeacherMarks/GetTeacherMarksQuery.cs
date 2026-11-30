using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Marks;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.Features.Marks.Queries.GetTeacherMarks;

public class GetTeacherMarksQuery : IRequest<ResponseDto<PagedResult<TeacherMarkListItemDto>>>
{
    public int? ExamId { get; }
    public MarkStatus? Status { get; }
    public bool? IsReExam { get; }
    public int? Page { get; }
    public int? PageSize { get; }

    public GetTeacherMarksQuery(int? examId, MarkStatus? status, bool? isReExam, int? page, int? pageSize)
    {
        ExamId = examId;
        Status = status;
        IsReExam = isReExam;
        Page = page;
        PageSize = pageSize;
    }
}