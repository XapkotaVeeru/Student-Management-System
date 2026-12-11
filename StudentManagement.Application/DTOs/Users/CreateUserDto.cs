using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.DTOs.Users;

public class CreateUserDto
{
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public UserRole UserRole { get; set; }

    // Teacher and Student only (ignored for Admin).
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public Gender? Gender { get; set; }
    public string? PhoneNumber { get; set; }

    // Student only.
    public DateTime? DateOfBirth { get; set; }
    public string? Address { get; set; }
    public int? SchoolClassId { get; set; }
}