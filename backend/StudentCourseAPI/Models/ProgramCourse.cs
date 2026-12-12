using System.ComponentModel.DataAnnotations;

namespace StudentCourseAPI.Models;

public class ProgramCourse
{
    [Key]
    public int ProgramCourseId { get; set; }
    public int ProgramId { get; set; }
    public int CourseId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    
}

