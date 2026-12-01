using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Students;

namespace StudentManagement.Application.Features.Students.Queries.GetStudents;

public class GetStudentsQuery : IRequest<ResponseDto<PagedResult<StudentResponseDto>>>
{
    public int? SchoolClassId { get; }
    public bool? IsActive { get; }
    public string? Search { get; }
    public int? Page { get; }
    public int? PageSize { get; }

    public GetStudentsQuery(int? schoolClassId, bool? isActive, string? search, int? page, int? pageSize)
    {
        SchoolClassId = schoolClassId;
        IsActive = isActive;
        Search = search;
        Page = page;
        PageSize = pageSize;
    }
}