using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using StudentManagement.Domain.Entities;
using StudentManagement.Domain.Enums;

namespace StudentManagement.Infrastructure.Data.Configurations;

public class RoleConfiguration : IEntityTypeConfiguration<Role>
{
    public void Configure(EntityTypeBuilder<Role> role)
    {
        role.ToTable("Roles");

        role.HasKey(x => x.Id);
        role.Property(x => x.Id).ValueGeneratedNever();

        role.Property(x => x.Name).IsRequired().HasMaxLength(50);
        role.HasIndex(x => x.Name).IsUnique();

        role.HasData(Enum.GetValues<UserRole>()
            .Select(r => new Role { Id = r, Name = r.ToString() }));
    }
}