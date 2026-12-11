using FluentValidation;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Features.Users.Commands.CreateUser;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.Features.Users.Validators;

public class CreateUserCommandValidator : AbstractValidator<CreateUserCommand>
{
    public CreateUserCommandValidator()
    {
        RuleFor(x => x.User.Username)
            .NotEmpty().WithMessage("Username is required")
            .Length(3, 50).WithMessage("Username must be 3 to 50 characters");

        RuleFor(x => x.User.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Email is not valid");

        RuleFor(x => x.User.Password).MustBeStrongPassword();

        RuleFor(x => x.User.UserRole)
            .IsInEnum().WithMessage("Invalid user role");

        // Teachers and students need a name and a gender. Admins have no profile.
        When(x => x.User.UserRole is UserRole.Teacher or UserRole.Student, () =>
        {
            RuleFor(x => x.User.FirstName)
                .NotEmpty().WithMessage("First name is required")
                .MaximumLength(50);

            RuleFor(x => x.User.LastName)
                .NotEmpty().WithMessage("Last name is required")
                .MaximumLength(50);

            RuleFor(x => x.User.Gender)
                .NotNull().WithMessage("Gender is required")
                .IsInEnum();

            RuleFor(x => x.User.PhoneNumber).MaximumLength(50);
        });

        // Extra fields only for students.
        When(x => x.User.UserRole == UserRole.Student, () =>
        {
            RuleFor(x => x.User.DateOfBirth)
                .NotNull().WithMessage("Date of birth is required")
                .Must(d => d == null || (d.Value > new DateTime(1900, 1, 1) && d.Value < DateTime.UtcNow))
                .WithMessage("Enter a valid date of birth in the past");

            RuleFor(x => x.User.Address)
                .NotEmpty().WithMessage("Address is required")
                .MaximumLength(150);
        });
    }
}