using MediatR;
using StudentManagement.Application.DTOs.Classes;
using StudentManagement.Application.DTOs.Common;

namespace StudentManagement.Application.Features.Classes.Queries.GetClasses;

public class GetClassesQuery : IRequest<ResponseDto<PagedResult<ClassResponseDto>>>
{
    public bool? IsActive { get; }
    public string? Search { get; }
    public int? Page { get; }
    public int? PageSize { get; }

    public GetClassesQuery(bool? isActive, string? search, int? page, int? pageSize)
    {
        IsActive = isActive;
        Search = search;
        Page = page;
        PageSize = pageSize;
    }
}