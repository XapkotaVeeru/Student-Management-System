using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.Interfaces;
using StudentManagement.Application.Services;

namespace StudentManagement.Application.Features.Authentication.Commands.ChangePassword;

public class ChangePasswordCommandHandler : IRequestHandler<ChangePasswordCommand, ResponseDto<bool>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;
    private readonly PasswordService _passwordService;

    public ChangePasswordCommandHandler(IApplicationDbContext context,
        ICurrentUserService currentUserService, PasswordService passwordService)
    {
        _context = context;
        _currentUserService = currentUserService;
        _passwordService = passwordService;
    }

    public async Task<ResponseDto<bool>> Handle(ChangePasswordCommand request,
        CancellationToken cancellationToken)
    {
        var userId = _currentUserService.UserId;

        if (userId == null)
        {
            return Fail("User not authenticated");
        }

        var user = await _context.Users.FirstOrDefaultAsync(
            x => x.Id == userId.Value, cancellationToken);

        if (user == null || !user.IsActive)
        {
            return Fail("User not found");
        }

        var dto = request.Dto;

        if (!_passwordService.VerifyHashedPassword(user.PasswordHash, dto.CurrentPassword))
        {
            return Fail("Current password is incorrect");
        }

        if (_passwordService.VerifyHashedPassword(user.PasswordHash, dto.NewPassword))
        {
            return Fail("New password must be different from the current password");
        }

        user.PasswordHash = _passwordService.HashPassword(dto.NewPassword);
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
            Message = "Password changed successfully",
            Data = true
        };
    }

    private static ResponseDto<bool> Fail(string message)
    {
        return new ResponseDto<bool>
        {
            Status = false,
            Message = message,
            Data = false
        };
    }
}