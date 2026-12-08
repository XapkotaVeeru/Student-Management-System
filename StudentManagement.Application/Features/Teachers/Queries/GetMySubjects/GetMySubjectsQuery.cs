using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Teachers;

namespace StudentManagement.Application.Features.Teachers.Queries.GetMySubjects;

public class GetMySubjectsQuery : IRequest<ResponseDto<IEnumerable<TeacherSubjectResponseDto>>>
{
    // Optional: only the subjects the teacher teaches in this class.
    public int? ClassId { get; set; }
}