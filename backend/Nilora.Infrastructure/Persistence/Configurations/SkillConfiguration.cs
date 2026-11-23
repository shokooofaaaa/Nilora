using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Nilora.Domain.Entities;


namespace Nilora.Infrastructure.Persistence.Configurations
{
    public class SkillConfiguration : IEntityTypeConfiguration<Skill>
    {
        public void Configure(EntityTypeBuilder<Skill> builder)
        {
            builder.ToTable("Skills");

            builder.HasKey(x => x.Id);

            builder.HasData(
          new { Id = 1, Title = "مانیکور", IsActive = true, DisplayOrder = 1 },
          new { Id = 2, Title = "پدیکور", IsActive = true, DisplayOrder = 2 },
          new { Id = 3, Title = "ژلیش", IsActive = true, DisplayOrder = 3 },
          new { Id = 4, Title = "کاشت ناخن", IsActive = true, DisplayOrder = 4 },
          new { Id = 5, Title = "ترمیم ناخن", IsActive = true, DisplayOrder = 5 },
          new { Id = 6, Title = "طراحی ناخن", IsActive = true, DisplayOrder = 6 },
          new { Id = 7, Title = "ریموو", IsActive = true, DisplayOrder = 7 },
          new { Id = 8, Title = "لمینت ناخن", IsActive = true, DisplayOrder = 8 }
      );

            builder.Property(x => x.Title)
                .IsRequired()
                .HasMaxLength(100);

            builder.HasIndex(x => x.Title)
                .IsUnique();

            builder.Property(x => x.IsActive)
                .IsRequired();

            builder.Property(x => x.DisplayOrder)
                .IsRequired();

            builder.ToTable(table =>
            {
                table.HasCheckConstraint(
                    "CK_Skills_DisplayOrder",
                    "[DisplayOrder] >= 0");
            });
        }
    }
}
