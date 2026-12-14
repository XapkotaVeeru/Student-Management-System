using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Infrastructure.BackgroundJobs;

public class RefreshTokenCleanupJob(
    IApplicationDbContext db, ILogger<RefreshTokenCleanupJob> logger)
{
    public async Task RunAsync(CancellationToken ct)
    {
        var count = await db.RefreshTokens
            .Where(x => x.ExpiresAt <= DateTime.UtcNow)
            .ExecuteDeleteAsync(ct);

        if (count > 0)
            logger.LogInformation("Deleted {Count} expired refresh tokens.", count);
    }
}