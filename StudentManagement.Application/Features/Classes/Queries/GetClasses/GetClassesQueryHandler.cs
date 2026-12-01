using MediatR;
using StudentManagement.Application.DTOs.Classes;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.Classes.Queries.GetClasses;

public class GetClassesQueryHandler
    : IRequestHandler<GetClassesQuery, ResponseDto<PagedResult<ClassResponseDto>>>
{
    private readonly IApplicationDbContext _dbContext;

    public GetClassesQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<ResponseDto<PagedResult<ClassResponseDto>>> Handle(GetClassesQuery request,
        CancellationToken cancellationToken)
    {
        var query = _dbContext.SchoolClasses.AsQueryable();

        if (request.IsActive.HasValue)
        {
            query = query.Where(x => x.IsActive == request.IsActive.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim().ToLower();

            query = query.Where(x => x.Name.ToLower().Contains(term));
        }

        var result = await query
            .OrderBy(x => x.Name)
            .ThenBy(x => x.Id)
            .Select(x => new ClassResponseDto
            {
                Id = x.Id,
                Name = x.Name,
                AcademicYear = x.AcademicYear,
                IsActive = x.IsActive
            })
            .ToPagedResultAsync(request.Page, request.PageSize, cancellationToken);

        return new ResponseDto<PagedResult<ClassResponseDto>>
        {
            Status = true,
            Message = "Classes retrieved successfully.",
            Data = result
        };
    }
}