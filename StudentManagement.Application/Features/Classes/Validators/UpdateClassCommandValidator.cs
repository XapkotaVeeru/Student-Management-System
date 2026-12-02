using FluentValidation;
using StudentManagement.Application.Features.Classes.Commands.UpdateClass;

namespace StudentManagement.Application.Features.Classes.Validators;

public class UpdateClassCommandValidator : AbstractValidator<UpdateClassCommand>
{
    public UpdateClassCommandValidator()
    {
        RuleFor(x => x.ClassId)
            .GreaterThan(0).WithMessage("ClassId must be greater than 0");

        RuleFor(x => x.Request.Name)
            .NotEmpty().WithMessage("Class name is required.")
            .MaximumLength(50).WithMessage("Class name cannot exceed 50 characters.");

        RuleFor(x => x.Request.AcademicYear)
            .NotEmpty().WithMessage("Academic year is required.")
            .MaximumLength(20).WithMessage("Academic year cannot exceed 20 characters.");
    }
}