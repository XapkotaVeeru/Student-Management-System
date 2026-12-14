using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.Interfaces;
using StudentManagement.Domain.Entities;

namespace StudentManagement.Application.Features.Notices.Commands.CreateNotice;

public class CreateNoticeCommandHandler
    : IRequestHandler<CreateNoticeCommand, ResponseDto<int>>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _current;

    public CreateNoticeCommandHandler(
        IApplicationDbContext db,
        ICurrentUserService current)
    {
        _db = db;
        _current = current;
    }

    public async Task<ResponseDto<int>> Handle(
        CreateNoticeCommand command,
        CancellationToken ct)
    {
        var dto = command.Request;

        if (dto.SchoolClassId != null &&
            !await _db.SchoolClasses.AnyAsync(
                x => x.Id == dto.SchoolClassId && x.IsActive, ct))
        {
            return new()
            {
                Status = false,
                Message = "School class not found or inactive"
            };
        }

        var notice = new Notice
        {
            Title = dto.Title.Trim(),
            Message = dto.Message.Trim(),
            SchoolClassId = dto.SchoolClassId,
            CreatedByUserId = _current.UserId!.Value,
            CreatedAt = DateTime.UtcNow
        };

        _db.Notices.Add(notice);
        await _db.SaveChangesAsync(ct);

        return new()
        {
            Status = true,
            Message = "Notice posted",
            Data = notice.Id
        };
    }
}