using FluentValidation;
using StudentManagement.Application.Features.Authentication.Commands.ChangePassword;
using StudentManagement.Application.Features.Common;

namespace StudentManagement.Application.Features.Authentication.Validators;

public class ChangePasswordCommandValidator : AbstractValidator<ChangePasswordCommand>
{
    public ChangePasswordCommandValidator()
    {
        RuleFor(x => x.Dto.CurrentPassword)
            .NotEmpty().WithMessage("Current password is required");

        RuleFor(x => x.Dto.NewPassword).MustBeStrongPassword();
    }
}