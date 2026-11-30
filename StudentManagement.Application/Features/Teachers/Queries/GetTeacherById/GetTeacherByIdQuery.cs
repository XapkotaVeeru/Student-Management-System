using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Teachers;

namespace StudentManagement.Application.Features.Teachers.Queries.GetTeacherById;

public class GetTeacherByIdQuery : IRequest<ResponseDto<TeacherResponseDto>>
{
    public int TeacherId { get; }

    public GetTeacherByIdQuery(int teacherId)
    {
        TeacherId = teacherId;
    }
}