using Microsoft.EntityFrameworkCore;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Infrastructure.BackgroundJobs;

public class AccountDecisionEmailJob(IApplicationDbContext db, IEmailSender email)
{
    public async Task RunAsync(int userId, bool approved, CancellationToken ct)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == userId, ct);
        if (user == null) return;

        var result = approved
            ? "Your account has been approved. You can now log in."
            : "Your registration was not approved. Please contact the school office.";

        await email.SendAsync(user.Email, "Your registration",
            $"Hello {user.Username},\n\n{result}", ct);
    }
    
    public Task RunRejectedAsync(string to, string username, CancellationToken ct) =>
        email.SendAsync(to, "Your registration",
            $"Hello {username},\n\nYour registration was not approved. " +
            "Please contact the school office.", ct);
}