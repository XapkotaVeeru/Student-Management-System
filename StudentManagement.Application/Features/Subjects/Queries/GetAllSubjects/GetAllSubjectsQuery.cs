using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Subjects;

namespace StudentManagement.Application.Features.Subjects.Queries.GetAllSubjects;

public class GetSubjectsQuery : IRequest<ResponseDto<PagedResult<SubjectResponseDto>>>
{
    public bool? IsActive { get; }
    public string? Search { get; }
    public int? Page { get; }
    public int? PageSize { get; }

    public GetSubjectsQuery(bool? isActive, string? search, int? page, int? pageSize)
    {
        IsActive = isActive;
        Search = search;
        Page = page;
        PageSize = pageSize;
    }
}