using MediatR;
using StudentManagement.Application.DTOs.Common;
using StudentManagement.Application.DTOs.Promotions;

namespace StudentManagement.Application.Features.Promotions.Queries.GetMyPromotions;

public class GetMyPromotionsQuery : IRequest<ResponseDto<PagedResult<MyPromotionResponseDto>>>
{
    public int? Page { get; }
    public int? PageSize { get; }

    public GetMyPromotionsQuery(int? page, int? pageSize)
    {
        Page = page;
        PageSize = pageSize;
    }
}