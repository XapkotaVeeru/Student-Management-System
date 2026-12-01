using FluentValidation;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Features.Users.Commands.ResetPassword;

namespace StudentManagement.Application.Features.Users.Validators;

public class ResetPasswordCommandValidator : AbstractValidator<ResetPasswordCommand>
{
    public ResetPasswordCommandValidator()
    {
        RuleFor(x => x.UserId).GreaterThan(0).WithMessage("UserId must be greater than 0");

        RuleFor(x => x.Dto.NewPassword).MustBeStrongPassword();
    }
}