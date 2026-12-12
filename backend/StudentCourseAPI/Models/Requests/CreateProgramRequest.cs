using System.ComponentModel.DataAnnotations;

namespace StudentCourseAPI.Models.Requests;

public sealed class CreateProgramRequest
{
    [Required, MaxLength(150)]
    public string ProgramName { get; set; } = string.Empty;

    [Required, MaxLength(30)]
    public string ProgramCode { get; set; } = string.Empty;

    public List<int>? CourseIds { get; set; }
    public List<CreateCourseRequest>? Courses { get; set; }
}
