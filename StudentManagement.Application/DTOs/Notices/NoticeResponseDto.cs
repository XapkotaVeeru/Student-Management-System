public class NoticeResponseDto
{
    public int Id { get; set; }
    public string Title { get; set; }
    public string Message { get; set; }
    public int? SchoolClassId { get; set; }
    public DateTime CreatedAt { get; set; }

    public NoticeResponseDto(
        int id,
        string title,
        string message,
        int? schoolClassId,
        DateTime createdAt)
    {
        Id = id;
        Title = title;
        Message = message;
        SchoolClassId = schoolClassId;
        CreatedAt = createdAt;
    }
}