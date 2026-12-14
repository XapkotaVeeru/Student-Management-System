using StudentManagement.Domain.Enums;

namespace StudentManagement.Domain.Entities;

public class Notice
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public int? SchoolClassId { get; set; }   // null = all classes
    public NoticeAudience Audience { get; set; }
    public int CreatedByUserId { get; set; }
    public DateTime CreatedAt { get; set; }
}