using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.Interfaces;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Infrastructure.BackgroundServices;

public class TeacherDigestJob(IApplicationDbContext db, IEmailSender email)
{
    public async Task RunAsync(CancellationToken ct)
    {
        var cutoff = DateTime.UtcNow.AddDays(-3);

        var pending = await db.ExamMarks
            .Where(m => m.Status == MarkStatus.Rejected && m.UpdatedOn <= cutoff)
            .Join(db.Teachers.Where(t => t.IsActive),
                m => m.EnteredByTeacherId, t => t.Id, (m, t) => t.Email)
            .GroupBy(address => address)
            .Select(g => new { Email = g.Key, Count = g.Count() })
            .ToListAsync(ct);

        foreach (var teacher in pending)
            await email.SendAsync(teacher.Email, "Rejected marks need correction",
                $"Rejected marks waiting more than 3 days: {teacher.Count}", ct);
    }
}