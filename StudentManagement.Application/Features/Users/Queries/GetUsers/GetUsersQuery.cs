using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Users;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.Features.Users.Queries.GetUsers;

public class GetUsersQuery : IRequest<ResponseDto<PagedResult<UserResponseDto>>>
{
    public UserRole? Role { get; }
    public bool? IsActive { get; }
    public string? Search { get; }
    public int? Page { get; }
    public int? PageSize { get; }
    public bool? PendingApproval { get; }

    public GetUsersQuery(UserRole? role, bool? isActive, string? search, int? page, int? pageSize,
        bool? pendingApproval = null)
    {
        Role = role;
        IsActive = isActive;
        Search = search;
        Page = page;
        PageSize = pageSize;
        PendingApproval = pendingApproval;
    }
}