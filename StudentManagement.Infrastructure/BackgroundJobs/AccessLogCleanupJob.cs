using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Infrastructure.BackgroundJobs;

public class AccessLogCleanupJob(
    IApplicationDbContext context, ILogger<AccessLogCleanupJob> logger)
{
    private const int RetentionDays = 90;

    public async Task RunAsync(CancellationToken ct)
    {
        var cutoff = DateTime.UtcNow.AddDays(-RetentionDays);

        var count = await context.AccessLogs
            .Where(x => x.Timestamp < cutoff)
            .ExecuteDeleteAsync(ct);

        if (count > 0)
            logger.LogInformation(
                "Deleted {Count} access log rows older than {Days} days.",
                count, RetentionDays);
    }
}