using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.DTOs.Notices;

public class CreateNoticeDto
{
    public string Title { get; set; }
    public string Message { get; set; }
    public int? SchoolClassId { get; set; }
    public NoticeAudience Audience { get; set; }

    public CreateNoticeDto(
        string title, string message, int? schoolClassId, NoticeAudience audience)
    {
        Title = title;
        Message = message;
        SchoolClassId = schoolClassId;
        Audience = audience;
    }
}