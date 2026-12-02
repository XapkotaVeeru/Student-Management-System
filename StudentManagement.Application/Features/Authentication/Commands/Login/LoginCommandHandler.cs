using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Auth;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.Interfaces;
using StudentManagement.Application.Services;

namespace StudentManagement.Application.Features.Authentication.Commands.Login;

public class LoginCommandHandler : IRequestHandler<LoginCommand, ResponseDto<LoginResponseDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly PasswordService _passwordService;
    private readonly IJwtService _jwtService;

    public LoginCommandHandler(IApplicationDbContext context, PasswordService passwordService,
        IJwtService jwtService)
    {
        _context = context;
        _passwordService = passwordService;
        _jwtService = jwtService;
    }

    public async Task<ResponseDto<LoginResponseDto>> Handle(LoginCommand request,
        CancellationToken cancellationToken)
    {
        var dto = request.Request;

        var user = await _context.Users.FirstOrDefaultAsync(x => x.Username == dto.Username,
            cancellationToken: cancellationToken);

        if (user == null)
        {
            _passwordService.HashPassword(dto.Password);

            return InvalidCredentials();
        }

        if (!_passwordService.VerifyHashedPassword(user.PasswordHash, dto.Password))
        {
            return InvalidCredentials();
        }
        
        if (!user.IsActive)
        {
            return new ResponseDto<LoginResponseDto>
            {
                Status = false,
                Message = "Your account is not active. If you have just registered, please wait for an administrator to approve it.",
                ErrorType = ResponseErrorType.Forbidden,
                Data = null
            };
        }

        var token = await _jwtService.GenerateTokenAsync(user);

        await _context.SaveChangesAsync(cancellationToken);

        return new ResponseDto<LoginResponseDto>
        {
            Status = true,
            Message = "Login successful",
            Data = token
        };
    }

    private static ResponseDto<LoginResponseDto> InvalidCredentials()
    {
        return new ResponseDto<LoginResponseDto>
        {
            Status = false,
            Message = "Invalid username or password",
            ErrorType = ResponseErrorType.Unauthorized,
            Data = null
        };
    }
}