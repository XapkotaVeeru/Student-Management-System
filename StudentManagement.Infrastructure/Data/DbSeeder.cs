using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using StudentManagement.Application.Services;
using StudentManagement.Domain.Entities;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Infrastructure.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(IServiceProvider services, CancellationToken ct = default)
    {
        var db = services.GetRequiredService<StudentManagementDbContext>();
        var passwordService = services.GetRequiredService<PasswordService>();
        var config = services.GetRequiredService<IConfiguration>();

        await db.Database.MigrateAsync(ct);   

        if (await db.Users.AnyAsync(x => x.UserRole == UserRole.Admin, ct))
            return;                           

        var adminPassword = config["Seed:AdminPassword"];
        if (string.IsNullOrWhiteSpace(adminPassword))
            throw new InvalidOperationException(
                "No admin exists and Seed:AdminPassword is not set.");

        db.Users.Add(new User
        {
            Username = config["Seed:AdminUsername"] ?? "admin",
            Email = config["Seed:AdminEmail"] ?? "admin@school.com",
            PasswordHash = passwordService.HashPassword(adminPassword),
            UserRole = UserRole.Admin,
            IsActive = true,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        });

        await db.SaveChangesAsync(ct);
    }
}