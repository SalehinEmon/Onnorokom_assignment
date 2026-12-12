using System.ComponentModel.DataAnnotations;

namespace StudentCourseAPI.Models;

public class Program
{
    [Key]
    public int ProgramId { get; set; }
    public string ProgramName { get; set; } = string.Empty;
    public string ProgramCode { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public ICollection<Student> Students { get; set; } = new List<Student>();
}

