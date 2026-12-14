using FluentValidation;
using StudentManagement.Application.Features.Notices.Commands;
using StudentManagement.Application.Features.Notices.Commands.CreateNotice;

namespace StudentManagement.Application.Features.Notices.Validators;

public class CreateNoticeCommandValidator
    : AbstractValidator<CreateNoticeCommand>
{
    public CreateNoticeCommandValidator()
    {
        RuleFor(x => x.Request.Title)
            .NotEmpty()
            .MaximumLength(150);

        RuleFor(x => x.Request.Message)
            .NotEmpty()
            .MaximumLength(2000);
    }
}