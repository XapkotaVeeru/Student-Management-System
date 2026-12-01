using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.ReExam;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.Features.ReExams.Queries.GetReExamApplications;

public class GetReExamApplicationsQuery : IRequest<ResponseDto<PagedResult<ReExamResponseDto>>>
{
    public ReExamStatus? Status { get; }
    public int? ExamId { get; }
    public int? StudentId { get; }
    public int? SubjectId { get; }
    public int? Page { get; }
    public int? PageSize { get; }

    public GetReExamApplicationsQuery(ReExamStatus? status, int? examId, int? studentId, int? subjectId,
        int? page, int? pageSize)
    {
        Status = status;
        ExamId = examId;
        StudentId = studentId;
        SubjectId = subjectId;
        Page = page;
        PageSize = pageSize;
    }
}