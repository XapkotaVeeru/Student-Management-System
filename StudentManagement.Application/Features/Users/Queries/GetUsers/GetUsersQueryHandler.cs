using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Users;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;
using StudentManagement.Domain.Enums;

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

        if (request.PendingApproval == true)
        {
            query = query.Where(x => x.UserRole == UserRole.Student && !x.IsActive && 
                                     !_dbContext.Students.Any(s => s.UserId == x.Id && 
                                                                   (s.IsActive || s.SchoolClassId != null)));
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim().ToLower();

            // Matches the username, the email, or the name on the student / teacher profile.
            query = query.Where(x =>
                x.Username.ToLower().Contains(term) ||
                x.Email.ToLower().Contains(term) ||
                _dbContext.Students.Any(s => s.UserId == x.Id &&
                                             (s.FirstName + " " + s.LastName).ToLower().Contains(term)) ||
                _dbContext.Teachers.Any(t => t.UserId == x.Id &&
                                             (t.FirstName + " " + t.LastName).ToLower().Contains(term)));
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
                UpdatedAt = user.UpdatedAt,
                FirstName = user.UserRole == UserRole.Student
                    ? _dbContext.Students.Where(s => s.UserId == user.Id).Select(s => s.FirstName).FirstOrDefault()
                    : user.UserRole == UserRole.Teacher
                        ? _dbContext.Teachers.Where(t => t.UserId == user.Id).Select(t => t.FirstName).FirstOrDefault()
                        : null,
                LastName = user.UserRole == UserRole.Student
                    ? _dbContext.Students.Where(s => s.UserId == user.Id).Select(s => s.LastName).FirstOrDefault()
                    : user.UserRole == UserRole.Teacher
                        ? _dbContext.Teachers.Where(t => t.UserId == user.Id).Select(t => t.LastName).FirstOrDefault()
                        : null,
                IsPendingApproval = user.UserRole == UserRole.Student && !user.IsActive &&
                                    !_dbContext.Students.Any(student => student.UserId == user.Id &&
                                                                        (student.IsActive || student.SchoolClassId != null)),
                HasProfile = user.UserRole == UserRole.Admin
                             || _dbContext.Students.Any(student => student.UserId == user.Id)
                             || _dbContext.Teachers.Any(teacher => teacher.UserId == user.Id)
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