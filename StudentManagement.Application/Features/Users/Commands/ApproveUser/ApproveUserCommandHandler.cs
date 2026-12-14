using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Auth;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.Interfaces;
using StudentManagement.Domain.Entities;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.Features.Users.Commands.ApproveUser;

public class ApproveUserCommandHandler
    : IRequestHandler<ApproveUserCommand, ResponseDto<RegisterResponseDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly INotificationQueue _notifications;

    public ApproveUserCommandHandler(
        IApplicationDbContext context, INotificationQueue notifications)
    {
        _context = context;
        _notifications = notifications;
    }

    public async Task<ResponseDto<RegisterResponseDto>> Handle(
        ApproveUserCommand request, CancellationToken cancellationToken)
    {
        var dto = request.Request;

        var user = await _context.Users
            .FirstOrDefaultAsync(x => x.Id == request.UserId, cancellationToken);

        if (user == null)
            return Fail("User not found");

        if (user.UserRole != UserRole.Student)
            return Fail("Only student registrations can be approved");

        if (user.IsActive)
            return Fail("User is already approved");

        var student = await _context.Students
            .FirstOrDefaultAsync(x => x.UserId == user.Id, cancellationToken);

        if (student != null && (student.IsActive || student.SchoolClassId != null))
            return Fail("This user already has a student profile. Use the activate endpoint to re-enable the account");

        if (!dto.IsApproved)
        {
            var response = new RegisterResponseDto
            {
                UserId = user.Id,
                Email = user.Email,
                Username = user.Username,
                IsActive = false,
                Message = "Your registration was not approved"
            };

            if (student != null)
                _context.Students.Remove(student);

            _context.Users.Remove(user);
            await _context.SaveChangesAsync(cancellationToken);

            _notifications.AccountRejected(response.Email, response.Username);

            return new ResponseDto<RegisterResponseDto>
            {
                Status = true,
                Message = "Registration rejected and account deleted",
                Data = response
            };
        }
        var classExists = await _context.SchoolClasses.AnyAsync(
            x => x.Id == dto.SchoolClassId && x.IsActive, cancellationToken);

        if (!classExists)
            return Fail("School class not found or inactive");

        user.IsActive = true;
        user.UpdatedAt = DateTime.UtcNow;

        if (student == null)
        {
            student = new Student
            {
                UserId = user.Id,
                Email = user.Email,
                StudentNumber = $"STU-{user.Id:D5}",
                AdmissionNumber = $"ADM-{user.Id:D5}",
                EnrollmentDate = DateTime.UtcNow
            };

            await _context.Students.AddAsync(student, cancellationToken);
        }

        student.FirstName = dto.FirstName.Trim();
        student.LastName = dto.LastName.Trim();
        student.Gender = dto.Gender;
        student.Address = dto.Address.Trim();
        student.PhoneNumber = string.IsNullOrWhiteSpace(dto.PhoneNumber)
            ? null : dto.PhoneNumber.Trim();
        student.DateOfBirth = dto.DateOfBirth;
        student.SchoolClassId = dto.SchoolClassId;
        student.IsActive = true;

        await _context.SaveChangesAsync(cancellationToken);

        _notifications.AccountDecision(user.Id, approved: true);

        return Success(user, "User successfully approved",
            "Your account has been approved, You can now Log in");
    }

    private static ResponseDto<RegisterResponseDto> Success(
        User user, string message, string userMessage) => new()
    {
        Status = true,
        Message = message,
        Data = new RegisterResponseDto
        {
            UserId = user.Id,
            Email = user.Email,
            Username = user.Username,
            IsActive = user.IsActive,
            Message = userMessage
        }
    };

    private static ResponseDto<RegisterResponseDto> Fail(string message) => new()
    {
        Status = false,
        Message = message,
        Data = null
    };
}