using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.Interfaces;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Infrastructure.BackgroundServices;

public class AdminDigestJob(IApplicationDbContext db, IEmailSender email)
{
    public async Task RunAsync(CancellationToken ct)
    {
        var cutoff = DateTime.UtcNow.AddDays(-2);

        var registrations = await db.Users.CountAsync(u =>
            u.UserRole == UserRole.Student && !u.IsActive && u.CreatedAt <= cutoff &&
            !db.Students.Any(s => s.UserId == u.Id &&
                                  (s.IsActive || s.SchoolClassId != null)), ct);

        var reExams = await db.ReExamApplications.CountAsync(a =>
            a.Status == ReExamStatus.Pending && a.AppliedAt <= cutoff, ct);

        if (registrations == 0 && reExams == 0) return;

        var admins = await db.Users
            .Where(u => u.UserRole == UserRole.Admin && u.IsActive)
            .Select(u => u.Email)
            .ToListAsync(ct);

        var body = "Waiting more than 2 days:\n" +
                   $"Registrations: {registrations}\n" +
                   $"Re-exam applications: {reExams}";

        foreach (var to in admins)
            await email.SendAsync(to, "Pending approvals", body, ct);
    }
}