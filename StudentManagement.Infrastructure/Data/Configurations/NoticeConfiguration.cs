using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using StudentManagement.Domain.Entities;

namespace StudentManagement.Infrastructure.Data.Configurations;

public class NoticeConfiguration : IEntityTypeConfiguration<Notice>
{
    public void Configure(EntityTypeBuilder<Notice> notice)
    {
        notice.HasKey(x => x.Id);
        notice.Property(x => x.Title).IsRequired().HasMaxLength(150);
        notice.Property(x => x.Message).IsRequired().HasMaxLength(2000);
        notice.HasOne<SchoolClass>().WithMany()
            .HasForeignKey(x => x.SchoolClassId).OnDelete(DeleteBehavior.Restrict);
        notice.HasOne<User>().WithMany()
            .HasForeignKey(x => x.CreatedByUserId).OnDelete(DeleteBehavior.Restrict);
    }
}