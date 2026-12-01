using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Users;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.Users.Queries.GetUsers;

public class GetUsersQueryHandler : IRequestHandler<GetUsersQuery, ResponseDto<PagedResult<UserResponseDto>>>
{
    private readonly IApplicationDbContext _dbContext;

    public GetUsersQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<ResponseDto<PagedResult<UserResponseDto>>> Handle(GetUsersQuery request,
        CancellationToken cancellationToken)
    {
        var query = _dbContext.Users.AsQueryable();

        if (request.Role.HasValue)
        {
            query = query.Where(x => x.UserRole == request.Role.Value);
        }

        if (request.IsActive.HasValue)
        {
            query = query.Where(x => x.IsActive == request.IsActive.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim().ToLower();

            query = query.Where(x =>
                x.Username.ToLower().Contains(term) ||
                x.Email.ToLower().Contains(term));
        }

        var result = await query
            .OrderBy(x => x.Id)
            .Select(user => new UserResponseDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                IsActive = user.IsActive,
                UserRole = user.UserRole,
                CreatedAt = user.CreatedAt,
                UpdatedAt = user.UpdatedAt
            })
            .ToPagedResultAsync(request.Page, request.PageSize, cancellationToken);

        return new ResponseDto<PagedResult<UserResponseDto>>
        {
            Status = true,
            Message = "Success",
            Data = result
        };
    }
}