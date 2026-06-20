using Microsoft.EntityFrameworkCore;
using TodoApi.Models;

namespace TodoApi.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Todo> Todos { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Todo>(entity =>
            {
                entity.ToTable("Todos");
                entity.HasKey(e => e.Id);

                entity.Property(e => e.Title)
                      .IsRequired()
                      .HasMaxLength(200);

                entity.Property(e => e.Description)
                      .HasColumnType("TEXT")
                      .IsRequired(false);

                entity.Property(e => e.DueDate)
                      .HasColumnType("DATE")
                      .IsRequired(false);

                entity.Property(e => e.Priority)
                      .IsRequired()
                      .HasDefaultValue("Medium")
                      .HasConversion<string>();

                entity.Property(e => e.IsCompleted)
                      .IsRequired()
                      .HasDefaultValue(false);

                entity.Property(e => e.CreatedAt)
                      .HasColumnType("DATETIME")
                      .HasDefaultValueSql("CURRENT_TIMESTAMP");

                entity.Property(e => e.UpdatedAt)
                      .HasColumnType("DATETIME")
                      .HasDefaultValueSql("CURRENT_TIMESTAMP");
            });
        }
    }
}
