using FluentValidation;
using StudentManagement.Application.Features.ReExams.Commands.ReviewReExam;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.Features.ReExams.Validators;

public class ReviewReExamCommandValidator : AbstractValidator<ReviewReExamCommand>
{
    public ReviewReExamCommandValidator()
    {
        RuleFor(x => x.ReExamApplicationId)
            .GreaterThan(0).WithMessage("ReExamApplicationId must be greater than 0");

        RuleFor(x => x.Request.Status)
            .Must(status => status == ReExamStatus.Approved || status == ReExamStatus.Rejected)
            .WithMessage("Status must be Approved or Rejected");

        RuleFor(x => x.Request.Reason)
            .MaximumLength(500).WithMessage("Reason must be 500 characters or less");
    }
}