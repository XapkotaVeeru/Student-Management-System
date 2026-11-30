using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Students;

namespace StudentManagement.Application.Features.Students.Queries.GetStudentById;

public class GetStudentByIdQuery : IRequest<ResponseDto<StudentResponseDto>>
{
    public int StudentId { get; }

    public GetStudentByIdQuery(int studentId)
    {
        StudentId = studentId;
    }
}