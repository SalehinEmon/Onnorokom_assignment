using System.ComponentModel.DataAnnotations;

namespace StudentCourseAPI.Models
{
    public class StudentCourse
    {
        [Key]
        public int StudentCourseId { get; set; }
        public int StudentId { get; set; }
        public int CourseId { get; set; }
        public decimal CourseFee { get; set; }
        public DateTime EnrolledAt { get; set; }

        public Student Student { get; set; } = null!;
        public Course Course { get; set; } = null!;
        public ICollection<Payment> Payments { get; set; } = new List<Payment>();
    }
}
