using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Teachers;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.Teachers.Queries.GetTeachers;

public class GetTeachersQueryHandler
    : IRequestHandler<GetTeachersQuery, ResponseDto<PagedResult<TeacherResponseDto>>>
{
    private readonly IApplicationDbContext _context;

    public GetTeachersQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ResponseDto<PagedResult<TeacherResponseDto>>> Handle(
        GetTeachersQuery request,
        CancellationToken cancellationToken)
    {
        var query = _context.Teachers.AsQueryable();

        if (request.IsActive.HasValue)
        {
            query = query.Where(x => x.IsActive == request.IsActive.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim().ToLower();

            query = query.Where(x =>
                x.FirstName.ToLower().Contains(term) ||
                x.LastName.ToLower().Contains(term) ||
                x.EmployeeNumber.ToLower().Contains(term) ||
                x.Email.ToLower().Contains(term));
        }

        var result = await query
            .OrderBy(x => x.FirstName)
            .ThenBy(x => x.LastName)
            .ThenBy(x => x.Id)
            .Select(x => new TeacherResponseDto
            {
                Id = x.Id,
                EmployeeNumber = x.EmployeeNumber,
                FirstName = x.FirstName,
                LastName = x.LastName,
                Email = x.Email,
                PhoneNumber = x.PhoneNumber,
                Gender = x.Gender,
                IsActive = x.IsActive
            })
            .ToPagedResultAsync(request.Page, request.PageSize, cancellationToken);

        return new ResponseDto<PagedResult<TeacherResponseDto>>
        {
            Status = true,
            Message = "Teachers retrieved successfully",
            Data = result
        };
    }
}