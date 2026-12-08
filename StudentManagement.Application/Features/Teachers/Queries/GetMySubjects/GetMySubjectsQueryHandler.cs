using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Teachers;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.Teachers.Queries.GetMySubjects;

public class GetMySubjectsQueryHandler
    : IRequestHandler<GetMySubjectsQuery, ResponseDto<IEnumerable<TeacherSubjectResponseDto>>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GetMySubjectsQueryHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<ResponseDto<IEnumerable<TeacherSubjectResponseDto>>> Handle(GetMySubjectsQuery request,
        CancellationToken cancellationToken)
    {
        var userId = _currentUserService.UserId;

        if (!userId.HasValue)
        {
            return Success(new List<TeacherSubjectResponseDto>());
        }

        var teacher = await _context.Teachers.FirstOrDefaultAsync(
                x => x.UserId == userId.Value, cancellationToken);

        if (teacher == null || !teacher.IsActive)
        {
            return Success(new List<TeacherSubjectResponseDto>());
        }

        var subjects = await _context.TeacherAssignments
            .Where(x => x.TeacherId == teacher.Id
                        && (!request.ClassId.HasValue || x.SchoolClassId == request.ClassId.Value))
            .Join(
                _context.Subjects.Where(subject => subject.IsActive),
                assignment => assignment.SubjectId,
                subject => subject.Id,
                (assignment, subject) => new TeacherSubjectResponseDto
                {
                    SubjectId = subject.Id,
                    SubjectName = subject.Name,
                    SubjectCode = subject.SubjectCode
                })
            .Distinct()
            .ToListAsync(cancellationToken);

        return Success(subjects);
    }

    private static ResponseDto<IEnumerable<TeacherSubjectResponseDto>> Success(List<TeacherSubjectResponseDto> items)
    {
        return new ResponseDto<IEnumerable<TeacherSubjectResponseDto>>
        {
            Status = true,
            Message = "Subjects retrieved successfully",
            Data = items
        };
    }
}