using Hangfire;
using StudentManagement.Application.Interfaces;
using StudentManagement.Infrastructure.BackgroundJobs;

namespace StudentManagement.Infrastructure.BackgroundServices;

public class NotificationQueue(IBackgroundJobClient jobs) : INotificationQueue
{
    public void AccountDecision(int userId, bool approved) =>
        jobs.Enqueue<AccountDecisionEmailJob>(
            j => j.RunAsync(userId, approved, CancellationToken.None));
}