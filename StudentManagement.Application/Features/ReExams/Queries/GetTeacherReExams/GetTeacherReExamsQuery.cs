using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.ReExam;

namespace StudentManagement.Application.Features.ReExams.Queries.GetTeacherReExams;

public class GetTeacherReExamsQuery : IRequest<ResponseDto<PagedResult<TeacherReExamResponseDto>>>
{
    public int? Page { get; }
    public int? PageSize { get; }

    public GetTeacherReExamsQuery(int? page, int? pageSize)
    {
        Page = page;
        PageSize = pageSize;
    }
}