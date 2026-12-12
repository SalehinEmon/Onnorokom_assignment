using Microsoft.EntityFrameworkCore;
using StudentCourseAPI.Models;
using ProgramEntity = StudentCourseAPI.Models.Program;

namespace StudentCourseAPI.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options) { }

        public DbSet<Branch> Branches { get; set; }
        public DbSet<Student> Students { get; set; }
        public DbSet<Course> Courses { get; set; }
        public DbSet<StudentCourse> StudentCourses  { get; set; }
        public DbSet<DiscountOffer> DiscountOffers { get; set; }
        public DbSet<Payment> Payments   { get; set; }
        public DbSet<DiscountForStudent> DiscountForStudents   { get; set; }
        public DbSet<ProgramEntity> Programs { get; set; }
        public DbSet<ProgramCourse> ProgramCourses { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Course>().Property(course => course.CourseFee).HasPrecision(18, 2);
            modelBuilder.Entity<StudentCourse>().Property(studentCourse => studentCourse.CourseFee).HasPrecision(18, 2);
            modelBuilder.Entity<Payment>().Property(payment => payment.PaidAmount).HasPrecision(18, 2);

            modelBuilder.Entity<Branch>()
                .HasIndex(branch => branch.BranchCode)
                .IsUnique();
            modelBuilder.Entity<ProgramEntity>()
                .HasIndex(program => program.ProgramCode)
                .IsUnique();
            modelBuilder.Entity<Course>()
                .HasIndex(course => course.CourseCode)
                .IsUnique();

            modelBuilder.Entity<Student>()
                .HasOne(student => student.Branch)
                .WithMany(branch => branch.Students)
                .HasForeignKey(student => student.BranchId)
                .OnDelete(DeleteBehavior.Restrict);
            modelBuilder.Entity<Student>()
                .HasOne(student => student.Program)
                .WithMany(program => program.Students)
                .HasForeignKey(student => student.ProgramId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<ProgramCourse>()
                .HasIndex(programCourse => new { programCourse.ProgramId, programCourse.CourseId })
                .IsUnique();
            modelBuilder.Entity<ProgramCourse>()
                .HasOne<ProgramEntity>()
                .WithMany()
                .HasForeignKey(programCourse => programCourse.ProgramId)
                .OnDelete(DeleteBehavior.Restrict);
            modelBuilder.Entity<ProgramCourse>()
                .HasOne<Course>()
                .WithMany()
                .HasForeignKey(programCourse => programCourse.CourseId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<StudentCourse>()
                .HasIndex(studentCourse => new { studentCourse.StudentId, studentCourse.CourseId })
                .IsUnique();
            modelBuilder.Entity<StudentCourse>()
                .HasOne(studentCourse => studentCourse.Student)
                .WithMany(student => student.StudentCourses)
                .HasForeignKey(studentCourse => studentCourse.StudentId)
                .OnDelete(DeleteBehavior.Restrict);
            modelBuilder.Entity<StudentCourse>()
                .HasOne(studentCourse => studentCourse.Course)
                .WithMany(course => course.StudentCourses)
                .HasForeignKey(studentCourse => studentCourse.CourseId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Payment>()
                .HasOne(payment => payment.Student)
                .WithMany(student => student.Payments)
                .HasForeignKey(payment => payment.StudentId)
                .OnDelete(DeleteBehavior.Restrict);
            modelBuilder.Entity<Payment>()
                .HasOne(payment => payment.StudentCourse)
                .WithMany(studentCourse => studentCourse.Payments)
                .HasForeignKey(payment => payment.StudentCourseId)
                .OnDelete(DeleteBehavior.Restrict);

            base.OnModelCreating(modelBuilder);
        }
    }
}
