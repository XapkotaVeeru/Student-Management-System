using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Teachers;

namespace StudentManagement.Application.Features.Teachers.Queries.GetTeachers;

public class GetTeachersQuery : IRequest<ResponseDto<PagedResult<TeacherResponseDto>>>
{
    public bool? IsActive { get; }
    public string? Search { get; }
    public int? Page { get; }
    public int? PageSize { get; }

    public GetTeachersQuery(bool? isActive, string? search, int? page, int? pageSize)
    {
        IsActive = isActive;
        Search = search;
        Page = page;
        PageSize = pageSize;
    }
}