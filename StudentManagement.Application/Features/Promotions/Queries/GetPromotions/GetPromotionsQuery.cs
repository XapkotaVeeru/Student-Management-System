using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Promotions;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.Features.Promotions.Queries.GetPromotions;

public class GetPromotionsQuery : IRequest<ResponseDto<PagedResult<PromotionResponseDto>>>
{
    public int? StudentId { get; }
    public PromotionStatus? Status { get; }
    public int? Page { get; }
    public int? PageSize { get; }

    public GetPromotionsQuery(int? studentId, PromotionStatus? status, int? page, int? pageSize)
    {
        StudentId = studentId;
        Status = status;
        Page = page;
        PageSize = pageSize;
    }
}