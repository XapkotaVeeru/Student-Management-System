using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Subjects;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.Subjects.Queries.GetAllSubjects;

public class GetSubjectsQueryHandler
    : IRequestHandler<GetSubjectsQuery, ResponseDto<PagedResult<SubjectResponseDto>>>
{
    private readonly IApplicationDbContext _dbContext;

    public GetSubjectsQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<ResponseDto<PagedResult<SubjectResponseDto>>> Handle(GetSubjectsQuery request,
        CancellationToken cancellationToken)
    {
        var query = _dbContext.Subjects.AsQueryable();

        if (request.IsActive.HasValue)
        {
            query = query.Where(x => x.IsActive == request.IsActive.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim().ToLower();

            query = query.Where(x =>
                x.Name.ToLower().Contains(term) ||
                x.SubjectCode.ToLower().Contains(term));
        }

        var result = await query
            .OrderBy(x => x.Name)
            .ThenBy(x => x.Id)
            .Select(x => new SubjectResponseDto
            {
                Id = x.Id,
                Name = x.Name,
                Description = x.Description,
                SubjectCode = x.SubjectCode,
                IsActive = x.IsActive
            })
            .ToPagedResultAsync(request.Page, request.PageSize, cancellationToken);

        return new ResponseDto<PagedResult<SubjectResponseDto>>
        {
            Status = true,
            Message = "Subjects retrieved successfully.",
            Data = result
        };
    }
}