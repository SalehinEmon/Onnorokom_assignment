using System.ComponentModel.DataAnnotations;

namespace StudentCourseAPI.Models
{
    public class Payment
    {
        [Key]
        public int PaymentId { get; set; }
        public int StudentId { get; set; }
        public int StudentCourseId { get; set; }
        public decimal PaidAmount { get; set; }
        public DateTime PaidAt { get; set; }
        public bool IsReversed { get; set; }
        public DateTime? ReversedAt { get; set; }

        public Student Student { get; set; } = null!;
        public StudentCourse StudentCourse { get; set; } = null!;
    }
}
