using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.DTOs.Users;

public class UserResponseDto
{
    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public UserRole UserRole { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    // Only filled in by the users list. Taken from the student or teacher profile.
    // Null for administrators (they have no profile) and for profiles that have no name yet.
    public string? FirstName { get; set; }
    public string? LastName { get; set; }

    // Only filled in by the users list. For a Student user, false means a registration that has not been approved yet.
    public bool? HasProfile { get; set; }

    // Only filled in by the users list. True for a student registration that an admin has not approved yet.
    public bool? IsPendingApproval { get; set; }
}