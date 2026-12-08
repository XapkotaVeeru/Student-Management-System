using StudentManagement.Domain.Enums;

namespace StudentManagement.Application.DTOs.ReExam;

public class ReExamResponseDto
{
    public int Id { get; set; }
    public int ExamId { get; set; }
    public int SubjectId { get; set; }
    public int StudentId { get; set; }
    public string Reason { get; set; } = string.Empty;
    public ReExamStatus Status { get; set; }
    public DateTime AppliedAt { get; set; }
    public DateTime? ReviewedAt { get; set; }
    public int? ReviewedByUserId { get; set; }
    public string Comment { get; set; } = string.Empty;

    // Only filled in by the admin re-exam applications list.
    public string StudentName { get; set; } = string.Empty;
    public string StudentNumber { get; set; } = string.Empty;
    public string ExamName { get; set; } = string.Empty;
    public string SubjectName { get; set; } = string.Empty;
}