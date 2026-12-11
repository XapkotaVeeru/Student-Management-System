using FluentValidation;
using StudentManagement.Application.Features.Authentication.Commands.Register;
using StudentManagement.Application.Features.Common;

namespace StudentManagement.Application.Features.Authentication.Validators;

public class RegisterCommandValidator : AbstractValidator<RegisterCommand>
{
    public RegisterCommandValidator()
    {
        RuleFor(x => x.Request.Username)
            .NotEmpty().WithMessage("Username is required")
            .Length(3, 50).WithMessage("Username must be 3 to 50 characters");

        RuleFor(x => x.Request.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Email is not valid");

        RuleFor(x => x.Request.Password).MustBeStrongPassword();

        RuleFor(x => x.Request.FirstName)
            .NotEmpty().WithMessage("First name is required")
            .MaximumLength(50);

        RuleFor(x => x.Request.LastName)
            .NotEmpty().WithMessage("Last name is required")
            .MaximumLength(50);

        RuleFor(x => x.Request.DateOfBirth)
            .GreaterThan(new DateTime(1900, 1, 1)).WithMessage("Date of birth is required")
            .LessThan(_ => DateTime.UtcNow).WithMessage("Date of birth must be in the past");

        RuleFor(x => x.Request.Gender).IsInEnum();

        RuleFor(x => x.Request.PhoneNumber).MaximumLength(50);

        RuleFor(x => x.Request.Address)
            .NotEmpty().WithMessage("Address is required")
            .MaximumLength(150);
    }
}