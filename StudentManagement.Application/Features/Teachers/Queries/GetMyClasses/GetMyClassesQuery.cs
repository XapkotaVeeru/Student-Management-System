using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Teachers;

namespace StudentManagement.Application.Features.Teachers.Queries.GetMyClasses;

public class GetMyClassesQuery : IRequest<ResponseDto<IEnumerable<TeacherClassResponseDto>>>
{
}