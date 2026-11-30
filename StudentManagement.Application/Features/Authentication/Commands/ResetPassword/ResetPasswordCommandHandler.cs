using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.Interfaces;
using StudentManagement.Application.Services;

namespace StudentManagement.Application.Features.Users.Commands.ResetPassword;

public class ResetPasswordCommandHandler : IRequestHandler<ResetPasswordCommand, ResponseDto<bool>>
{
    private readonly IApplicationDbContext _context;
    private readonly PasswordService _passwordService;

    public ResetPasswordCommandHandler(IApplicationDbContext context, PasswordService passwordService)
    {
        _context = context;
        _passwordService = passwordService;
    }

    public async Task<ResponseDto<bool>> Handle(ResetPasswordCommand request,
        CancellationToken cancellationToken)
    {
        var user = await _context.Users.FirstOrDefaultAsync(
            x => x.Id == request.UserId, cancellationToken);

        if (user == null)
        {
            return new ResponseDto<bool>
            {
                Status = false,
                Message = "User not found",
                Data = false
            };
        }

        user.PasswordHash = _passwordService.HashPassword(request.Dto.NewPassword);
        user.UpdatedAt = DateTime.UtcNow;

        var activeTokens = await _context.RefreshTokens
            .Where(x => x.UserId == user.Id && x.RevokedAt == null)
            .ToListAsync(cancellationToken);

        foreach (var token in activeTokens)
        {
            token.RevokedAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync(cancellationToken);

        return new ResponseDto<bool>
        {
            Status = true,
            Message = "Password reset successfully",
            Data = true
        };
    }
}