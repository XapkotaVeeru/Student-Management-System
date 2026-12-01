using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Exams;

namespace StudentManagement.Application.Features.Exams.Queries.GetExams;

public class GetExamsQuery : IRequest<ResponseDto<PagedResult<ExamResponseDto>>>
{
    public int? SchoolClassId { get; }
    public bool? IsPublished { get; }
    public string? Search { get; }
    public int? Page { get; }
    public int? PageSize { get; }

    public GetExamsQuery(int? schoolClassId, bool? isPublished, string? search, int? page, int? pageSize)
    {
        SchoolClassId = schoolClassId;
        IsPublished = isPublished;
        Search = search;
        Page = page;
        PageSize = pageSize;
    }
}