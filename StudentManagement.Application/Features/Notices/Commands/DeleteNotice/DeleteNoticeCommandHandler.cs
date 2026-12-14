using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.Notices.Commands.DeleteNotice;

public class DeleteNoticeCommandHandler
    : IRequestHandler<DeleteNoticeCommand, ResponseDto<int>>
{
    private readonly IApplicationDbContext _db;

    public DeleteNoticeCommandHandler(IApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<ResponseDto<int>> Handle(
        DeleteNoticeCommand command,
        CancellationToken ct)
    {
        var deleted = await _db.Notices
            .Where(x => x.Id == command.Id)
            .ExecuteDeleteAsync(ct);

        return deleted == 0
            ? new()
            {
                Status = false,
                Message = "Notice not found",
                ErrorType = ResponseErrorType.NotFound
            }
            : new()
            {
                Status = true,
                Message = "Notice deleted",
                Data = command.Id
            };
    }
}