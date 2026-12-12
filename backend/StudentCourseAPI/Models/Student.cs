using System.ComponentModel.DataAnnotations;

namespace StudentCourseAPI.Models
{
    public class Student
    {
        [Key]
        public int StudentId { get; set; }
        public string StudentName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone  { get; set; } = string.Empty;
        public int BranchId { get; set; }
        public int ProgramId { get; set; }
        public DateTime CreatedAt { get; set; }

        public Branch Branch { get; set; } = null!;
        public Program Program { get; set; } = null!;
        public ICollection<StudentCourse> StudentCourses { get; set; } = new List<StudentCourse>();
        public ICollection<Payment> Payments { get; set; } = new List<Payment>();
    }
}
