using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Promotions;
using StudentManagement.Application.Features.Common;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Application.Features.Promotions.Queries.GetPromotions;

public class GetPromotionsQueryHandler
    : IRequestHandler<GetPromotionsQuery, ResponseDto<PagedResult<PromotionResponseDto>>>
{
    private readonly IApplicationDbContext _context;

    public GetPromotionsQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ResponseDto<PagedResult<PromotionResponseDto>>> Handle(GetPromotionsQuery request,
        CancellationToken cancellationToken)
    {
        var query = _context.StudentPromotions.AsQueryable();

        if (request.StudentId.HasValue)
        {
            query = query.Where(x => x.StudentId == request.StudentId.Value);
        }

        if (request.Status.HasValue)
        {
            query = query.Where(x => x.Status == request.Status.Value);
        }

        var result = await query
            .OrderByDescending(x => x.PromotionDate)
            .ThenByDescending(x => x.Id)
            .Select(x => new PromotionResponseDto
            {
                Id = x.Id,
                StudentId = x.StudentId,
                FromSchoolClassId = x.FromSchoolClassId,
                ToSchoolClassId = x.ToSchoolClassId,
                AcademicYear = x.AcademicYear,
                PromotionDate = x.PromotionDate,
                Status = x.Status,
                ApprovedByUserId = x.ReviewedByUserId,
                StudentName = _context.Students
                    .Where(student => student.Id == x.StudentId)
                    .Select(student => student.FirstName + " " + student.LastName)
                    .FirstOrDefault() ?? "",
                StudentNumber = _context.Students
                    .Where(student => student.Id == x.StudentId)
                    .Select(student => student.StudentNumber)
                    .FirstOrDefault() ?? "",
                FromClassName = _context.SchoolClasses
                    .Where(schoolClass => schoolClass.Id == x.FromSchoolClassId)
                    .Select(schoolClass => schoolClass.Name)
                    .FirstOrDefault() ?? "",
                ToClassName = _context.SchoolClasses
                    .Where(schoolClass => schoolClass.Id == x.ToSchoolClassId)
                    .Select(schoolClass => schoolClass.Name)
                    .FirstOrDefault() ?? ""
            })
            .ToPagedResultAsync(request.Page, request.PageSize, cancellationToken);

        return new ResponseDto<PagedResult<PromotionResponseDto>>
        {
            Status = true,
            Message = "Promotions retrieved successfully",
            Data = result
        };
    }
}