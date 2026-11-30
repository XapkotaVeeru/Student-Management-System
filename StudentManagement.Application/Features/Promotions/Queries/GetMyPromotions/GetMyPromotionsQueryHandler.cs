using MediatR;
using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Promotions;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.Promotions.Queries.GetMyPromotions;

public class GetMyPromotionsQueryHandler : IRequestHandler<GetMyPromotionsQuery,
    ResponseDto<PagedResult<MyPromotionResponseDto>>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GetMyPromotionsQueryHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<ResponseDto<PagedResult<MyPromotionResponseDto>>> Handle(
        GetMyPromotionsQuery request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.UserId;

        if (userId == null)
        {
            return Fail("User not authenticated");
        }

        var student = await _context.Students.FirstOrDefaultAsync(
            x => x.UserId == userId, cancellationToken);

        if (student == null)
        {
            return Fail("Student profile not found");
        }

        if (!student.IsActive)
        {
            return Fail("Your account is not active");
        }

        var studentId = student.Id;

        var query =
            from p in _context.StudentPromotions
            where p.StudentId == studentId
            join f in _context.SchoolClasses on p.FromSchoolClassId equals f.Id
            join t in _context.SchoolClasses on p.ToSchoolClassId equals t.Id
            orderby p.PromotionDate descending, p.Id descending
            select new MyPromotionResponseDto
            {
                Id = p.Id,
                FromSchoolClassId = f.Id,
                FromClassName = f.Name,
                ToSchoolClassId = t.Id,
                ToClassName = t.Name,
                AcademicYear = p.AcademicYear,
                Status = p.Status,
                PromotionDate = p.PromotionDate
            };

        var result = await query.ToPagedResultAsync(request.Page, request.PageSize, cancellationToken);

        return new ResponseDto<PagedResult<MyPromotionResponseDto>>
        {
            Status = true,
            Message = "Promotions retrieved successfully",
            Data = result
        };
    }

    private static ResponseDto<PagedResult<MyPromotionResponseDto>> Fail(string message)
    {
        return new ResponseDto<PagedResult<MyPromotionResponseDto>>
        {
            Status = false,
            Message = message,
            Data = null
        };
    }
}