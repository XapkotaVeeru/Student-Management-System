using StudentManagement.Domain.Enums;

public class NoticeResponseDto
{
    public int Id { get; set; }
    public string Title { get; set; }
    public string Message { get; set; }
    public int? SchoolClassId { get; set; }
    public NoticeAudience Audience { get; set; }
    public DateTime CreatedAt { get; set; }

    public NoticeResponseDto(
        int id, string title, string message, int? schoolClassId,
        NoticeAudience audience, DateTime createdAt)
    {
        Id = id;
        Title = title;
        Message = message;
        SchoolClassId = schoolClassId;
        Audience = audience;
        CreatedAt = createdAt;
    }
}