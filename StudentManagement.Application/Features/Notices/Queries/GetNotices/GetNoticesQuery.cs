using MediatR;
using StudentManagement.Application.DTOs.Common;

namespace StudentManagement.Application.Features.Notices.Queries.GetNotices;

public class GetNoticesQuery
    : IRequest<ResponseDto<PagedResult<NoticeResponseDto>>>
{
    public int? Page { get; set; }
    public int? PageSize { get; set; }

    public GetNoticesQuery(int? page, int? pageSize)
    {
        Page = page;
        PageSize = pageSize;
    }
}