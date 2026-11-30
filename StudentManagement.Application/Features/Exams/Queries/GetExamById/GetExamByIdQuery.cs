using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Exams;

namespace StudentManagement.Application.Features.Exams.Queries.GetExamById;

public class GetExamByIdQuery : IRequest<ResponseDto<ExamResponseDto>>
{
    public int ExamId { get; }

    public GetExamByIdQuery(int examId)
    {
        ExamId = examId;
    }
}