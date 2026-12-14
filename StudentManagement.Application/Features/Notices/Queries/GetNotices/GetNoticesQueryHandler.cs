using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.Features.Notices.Queries.GetNotices;

public class GetNoticesQueryHandler
    : IRequestHandler<GetNoticesQuery,
        ResponseDto<PagedResult<NoticeResponseDto>>>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _current;

    public GetNoticesQueryHandler(IApplicationDbContext db, ICurrentUserService current)
    {
        _db = db;
        _current = current;
    }

    public async Task<ResponseDto<PagedResult<NoticeResponseDto>>> Handle(
        GetNoticesQuery request,
        CancellationToken ct)
    {
        var userId = _current.UserId;
        var query = _db.Notices.AsQueryable();

        if (_current.UserRole == UserRole.Student)
        {
            query = query.Where(n =>
                n.SchoolClassId == null ||
                _db.Students.Any(s =>
                    s.UserId == userId &&
                    s.IsActive &&
                    s.SchoolClassId == n.SchoolClassId));
        }
        else if (_current.UserRole == UserRole.Teacher)
        {
            query = query.Where(n =>
                n.SchoolClassId == null ||
                _db.TeacherAssignments.Any(a =>
                    a.SchoolClassId == n.SchoolClassId &&
                    _db.Teachers.Any(t =>
                        t.Id == a.TeacherId &&
                        t.UserId == userId)));
        }
        else if (_current.UserRole != UserRole.Admin)
        {
            query = query.Where(n => false);
        }

        var result = await query
            .OrderByDescending(n => n.CreatedAt)
            .ThenByDescending(n => n.Id)
            .Select(n => new NoticeResponseDto(
                n.Id,
                n.Title,
                n.Message,
                n.SchoolClassId,
                n.CreatedAt))
            .ToPagedResultAsync(request.Page, request.PageSize, ct);

        return new()
        {
            Status = true,
            Message = "Notices retrieved",
            Data = result
        };
    }
}