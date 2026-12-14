using Hangfire;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Infrastructure.BackgroundJobs;

public class NotificationQueue(IBackgroundJobClient jobs) : INotificationQueue
{
    public void AccountDecision(int userId, bool approved) =>
        jobs.Enqueue<AccountDecisionEmailJob>(
            j => j.RunAsync(userId, approved, CancellationToken.None));
    
    public void AccountRejected(string email, string username) =>
        jobs.Enqueue<AccountDecisionEmailJob>(
            j => j.RunRejectedAsync(email, username, CancellationToken.None));
}