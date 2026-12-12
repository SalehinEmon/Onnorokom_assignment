using System.ComponentModel.DataAnnotations;

namespace StudentCourseAPI.Models
{
    public class Branch
    {
        [Key]
        public int BranchId { get; set; }
        public string BranchCode { get; set; } = string.Empty;
        public string BranchName { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }

        public ICollection<Student> Students { get; set; } = new List<Student>();
    }
}
