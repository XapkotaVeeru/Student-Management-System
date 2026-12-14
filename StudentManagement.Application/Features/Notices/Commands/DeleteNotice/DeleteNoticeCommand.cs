using MediatR;
using StudentManagement.Application.DTOs.Common;

namespace StudentManagement.Application.Features.Notices.Commands.DeleteNotice;

public class DeleteNoticeCommand : IRequest<ResponseDto<int>>
{
    public int Id { get; set; }

    public DeleteNoticeCommand(int id)
    {
        Id = id;
    }
}