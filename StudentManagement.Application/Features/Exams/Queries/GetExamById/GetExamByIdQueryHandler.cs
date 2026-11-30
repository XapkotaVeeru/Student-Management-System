using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Exams;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.Exams.Queries.GetExamById;

public class GetExamByIdQueryHandler : IRequestHandler<GetExamByIdQuery, ResponseDto<ExamResponseDto>>
{
    private readonly IApplicationDbContext _context;

    public GetExamByIdQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ResponseDto<ExamResponseDto>> Handle(GetExamByIdQuery request,
        CancellationToken cancellationToken)
    {
        var exam = await _context.Exams
            .Where(x => x.Id == request.ExamId)
            .Select(x => new ExamResponseDto
            {
                Id = x.Id,
                StartDate = x.StartDate,
                EndDate = x.EndDate,
                SchoolClassId = x.SchoolClassId,
                Name = x.Name,
                ExamType = x.ExamType,
                IsActive = x.IsActive,
                IsPublished = x.IsPublished
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (exam == null)
        {
            return new ResponseDto<ExamResponseDto>
            {
                Status = false,
                Message = "Exam not found",
                Data = null
            };
        }

        return new ResponseDto<ExamResponseDto>
        {
            Status = true,
            Message = "Exam retrieved successfully",
            Data = exam
        };
    }
}