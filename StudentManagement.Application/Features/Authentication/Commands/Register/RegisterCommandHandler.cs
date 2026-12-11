using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Auth;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.Interfaces;
using StudentManagement.Application.Services;
using StudentManagement.Domain.Entities;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.Features.Authentication.Commands.Register;

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, ResponseDto<RegisterResponseDto>>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly PasswordService _passwordService;

    public RegisterCommandHandler(IApplicationDbContext dbContext, PasswordService passwordService)
    {
        _dbContext = dbContext;
        _passwordService = passwordService;
    }

    public async Task<ResponseDto<RegisterResponseDto>> Handle(RegisterCommand command,
        CancellationToken cancellationToken)
    {
        var dto = command.Request;

        var usernameExists = await _dbContext.Users.AnyAsync(x => 
            x.Username == dto.Username, cancellationToken: cancellationToken);

        if (usernameExists)
        {
            return new ResponseDto<RegisterResponseDto>
            {
                Status = false,
                Message = "Username already exists.",
                Data = null
            };
        }
        
        var emailExists = await _dbContext.Users.AnyAsync(x => 
            x.Email == dto.Email, cancellationToken: cancellationToken);

        if (emailExists)
        {
            return new ResponseDto<RegisterResponseDto>
            {
                Status = false,
                Message = "Email already exists.",
                Data = null
            };
        }

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);

        var user = new User
        {
            Username = dto.Username,
            Email = dto.Email,
            PasswordHash = _passwordService.HashPassword(dto.Password),
            UserRole = UserRole.Student,
            IsActive = false,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        
        await _dbContext.Users.AddAsync(user, cancellationToken);
        
        // Saved first so user.Id exists for the student/admission numbers.
        await _dbContext.SaveChangesAsync(cancellationToken);

        // The details the student typed are stored right away in the Student table.
        // The row stays inactive and has no class until an admin approves the registration.
        var student = new Student
        {
            UserId = user.Id,
            Email = user.Email,
            FirstName = dto.FirstName.Trim(),
            LastName = dto.LastName.Trim(),
            StudentNumber = $"STU-{user.Id:D5}",
            AdmissionNumber = $"ADM-{user.Id:D5}",
            DateOfBirth = dto.DateOfBirth,
            Gender = dto.Gender,
            PhoneNumber = string.IsNullOrWhiteSpace(dto.PhoneNumber) ? null : dto.PhoneNumber.Trim(),
            Address = dto.Address.Trim(),
            SchoolClassId = null,
            EnrollmentDate = DateTime.UtcNow,
            IsActive = false
        };

        await _dbContext.Students.AddAsync(student, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        await transaction.CommitAsync(cancellationToken);

        return new ResponseDto<RegisterResponseDto>
        {
            Status = true,
            Message = "User created successfully.",
            Data = new RegisterResponseDto
            {
                Username = user.Username,
                Email = user.Email,
                IsActive = user.IsActive,
                UserId = user.Id,
                Message = "Your account has been created successfully and is pending admin approval.",
            }
        };


    }
    
    
    
}