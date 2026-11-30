using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.ReExam;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.Features.ReExams.Queries.GetMyReExams;

public class GetMyReExamsQuery : IRequest<ResponseDto<PagedResult<MyReExamResponseDto>>>
{
    public ReExamStatus? Status { get; }
    public int? Page { get; }
    public int? PageSize { get; }

    public GetMyReExamsQuery(ReExamStatus? status, int? page, int? pageSize)
    {
        Status = status;
        Page = page;
        PageSize = pageSize;
    }
}