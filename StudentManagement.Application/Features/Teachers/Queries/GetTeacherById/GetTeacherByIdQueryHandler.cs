using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Teachers;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.Teachers.Queries.GetTeacherById;

public class GetTeacherByIdQueryHandler : IRequestHandler<GetTeacherByIdQuery, ResponseDto<TeacherResponseDto>>
{
    private readonly IApplicationDbContext _context;

    public GetTeacherByIdQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ResponseDto<TeacherResponseDto>> Handle(GetTeacherByIdQuery request,
        CancellationToken cancellationToken)
    {
        var teacher = await _context.Teachers
            .Where(x => x.Id == request.TeacherId)
            .Select(x => new TeacherResponseDto
            {
                Id = x.Id,
                EmployeeNumber = x.EmployeeNumber,
                FirstName = x.FirstName,
                LastName = x.LastName,
                Email = x.Email,
                PhoneNumber = x.PhoneNumber,
                Gender = x.Gender,
                IsActive = x.IsActive
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (teacher == null)
        {
            return new ResponseDto<TeacherResponseDto>
            {
                Status = false,
                Message = "Teacher not found",
                Data = null
            };
        }

        return new ResponseDto<TeacherResponseDto>
        {
            Status = true,
            Message = "Teacher retrieved successfully",
            Data = teacher
        };
    }
}