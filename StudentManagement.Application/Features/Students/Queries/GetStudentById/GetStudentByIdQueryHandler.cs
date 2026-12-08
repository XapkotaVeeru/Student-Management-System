using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Students;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.Students.Queries.GetStudentById;

public class GetStudentByIdQueryHandler : IRequestHandler<GetStudentByIdQuery, ResponseDto<StudentResponseDto>>
{
    private readonly IApplicationDbContext _context;

    public GetStudentByIdQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ResponseDto<StudentResponseDto>> Handle(GetStudentByIdQuery request,
        CancellationToken cancellationToken)
    {
        var student = await _context.Students
            .Where(x => x.Id == request.StudentId)
            .Select(x => new StudentResponseDto
            {
                Id = x.Id,
                StudentNumber = x.StudentNumber,
                AdmissionNumber = x.AdmissionNumber,
                FirstName = x.FirstName,
                LastName = x.LastName,
                Email = x.Email,
                DateOfBirth = x.DateOfBirth,
                PhoneNumber = x.PhoneNumber,
                Gender = x.Gender,
                Address = x.Address,
                SchoolClassId = x.SchoolClassId,
                SchoolClassName = _context.SchoolClasses
                    .Where(schoolClass => schoolClass.Id == x.SchoolClassId)
                    .Select(schoolClass => schoolClass.Name)
                    .FirstOrDefault(),
                EnrollmentDate = x.EnrollmentDate,
                IsActive = x.IsActive
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (student == null)
        {
            return new ResponseDto<StudentResponseDto>
            {
                Status = false,
                Message = "Student not found",
                Data = null
            };
        }

        return new ResponseDto<StudentResponseDto>
        {
            Status = true,
            Message = "Student retrieved successfully",
            Data = student
        };
    }
}