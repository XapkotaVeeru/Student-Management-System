using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Users;

namespace StudentManagement.Application.Features.Users.Commands.ResetPassword;

public class ResetPasswordCommand : IRequest<ResponseDto<bool>>
{
    public int UserId { get; }
    public ResetPasswordDto Dto { get; }

    public ResetPasswordCommand(int userId, ResetPasswordDto dto)
    {
        UserId = userId;
        Dto = dto;
    }
}