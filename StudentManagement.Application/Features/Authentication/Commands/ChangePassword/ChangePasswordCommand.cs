using MediatR;
using StudentManagement.Application.DTOs.Auth;
using StudentManagement.Application.DTOs.Common;

namespace StudentManagement.Application.Features.Authentication.Commands.ChangePassword;

public class ChangePasswordCommand : IRequest<ResponseDto<bool>>
{
    public ChangePasswordDto Dto { get; }

    public ChangePasswordCommand(ChangePasswordDto dto)
    {
        Dto = dto;
    }
}