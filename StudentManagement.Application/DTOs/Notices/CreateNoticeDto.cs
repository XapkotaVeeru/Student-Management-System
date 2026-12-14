namespace StudentManagement.Application.DTOs.Notices;

public class CreateNoticeDto
{
    public string Title { get; set; }
    public string Message { get; set; }
    public int? SchoolClassId { get; set; }

    public CreateNoticeDto(
        string title,
        string message,
        int? schoolClassId)
    {
        Title = title;
        Message = message;
        SchoolClassId = schoolClassId;
    }
}
