using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Users;
using StudentManagement.Application.Interfaces;
using StudentManagement.Application.Services;
using StudentManagement.Domain.Entities;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.Features.Users.Commands.CreateUser;

public class CreateUserCommandHandler : IRequestHandler<CreateUserCommand, ResponseDto<UserResponseDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly PasswordService _passwordService;
    private readonly ICurrentUserService _currentUserService;

    public CreateUserCommandHandler(IApplicationDbContext context, PasswordService passwordService,
        ICurrentUserService currentUserService)
    {
        _context = context;
        _passwordService = passwordService;
        _currentUserService = currentUserService;
    }

    public async Task<ResponseDto<UserResponseDto>> Handle(CreateUserCommand request,
        CancellationToken cancellationToken)
    {
        var admin = await _context.Users.FirstOrDefaultAsync(
            x => x.Id == _currentUserService.UserId,
            cancellationToken);

        if (admin == null)
        {
            return Fail("User not found");
        }

        if (admin.UserRole != UserRole.Admin)
        {
            return Fail("User is not admin");
        }

        var dto = request.User;

        var usernameExists = await _context.Users.AnyAsync(x => x.Username == dto.Username,
            cancellationToken);

        if (usernameExists)
        {
            return Fail("Username already exists");
        }

        var emailExists = await _context.Users.AnyAsync(x => x.Email == dto.Email, cancellationToken);

        if (emailExists)
        {
            return Fail("Email already exists");
        }

        var phone = string.IsNullOrWhiteSpace(dto.PhoneNumber) ? null : dto.PhoneNumber.Trim();

        if (dto.UserRole == UserRole.Teacher && phone != null)
        {
            var phoneExists = await _context.Teachers.AnyAsync(x => x.PhoneNumber == phone, cancellationToken);

            if (phoneExists) return Fail("Phone number already in use");
        }

        if (dto.UserRole == UserRole.Student && dto.SchoolClassId != null)
        {
            var classExists = await _context.SchoolClasses.AnyAsync(
                x => x.Id == dto.SchoolClassId && x.IsActive, cancellationToken);

            if (!classExists) return Fail("School class not found or inactive");
        }

        var user = new User
        {
            Username = dto.Username,
            Email = dto.Email,
            PasswordHash = _passwordService.HashPassword(dto.Password),
            IsActive = true,
            UserRole = dto.UserRole,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);

        await _context.Users.AddAsync(user, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);

        if (dto.UserRole == UserRole.Teacher)
        {
            var teacher = new Teacher
            {
                UserId = user.Id,
                EmployeeNumber = $"EMP-{user.Id:D5}",
                FirstName = dto.FirstName!.Trim(),
                LastName = dto.LastName!.Trim(),
                Gender = dto.Gender,
                Email = user.Email,
                PhoneNumber = phone,
                IsActive = true
            };

            await _context.Teachers.AddAsync(teacher, cancellationToken);
        }

        if (dto.UserRole == UserRole.Student)
        {
            var student = new Student
            {
                UserId = user.Id,
                StudentNumber = $"STU-{user.Id:D5}",
                AdmissionNumber = $"ADM-{user.Id:D5}",
                Email = user.Email,
                FirstName = dto.FirstName!.Trim(),
                LastName = dto.LastName!.Trim(),
                DateOfBirth = dto.DateOfBirth,
                Gender = dto.Gender,
                PhoneNumber = phone,
                Address = dto.Address!.Trim(),
                SchoolClassId = dto.SchoolClassId,
                EnrollmentDate = DateTime.UtcNow,
                IsActive = true
            };

            await _context.Students.AddAsync(student, cancellationToken);
        }

        await _context.SaveChangesAsync(cancellationToken);

        await transaction.CommitAsync(cancellationToken);

        return new ResponseDto<UserResponseDto>
        {
            Status = true,
            Message = "User created",
            Data = new UserResponseDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                CreatedAt = user.CreatedAt,
                UpdatedAt = user.UpdatedAt,
                IsActive = user.IsActive,
                UserRole = user.UserRole
            }
        };
    }

    private static ResponseDto<UserResponseDto> Fail(string message) => new()
    {
        Status = false,
        Message = message,
        Data = null
    };
}