using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Notices;

namespace StudentManagement.Application.Features.Notices.Commands.CreateNotice;

public class CreateNoticeCommand : IRequest<ResponseDto<int>>
{
    public CreateNoticeDto Request { get; set; }

    public CreateNoticeCommand(CreateNoticeDto request)
    {
        Request = request;
    }
}