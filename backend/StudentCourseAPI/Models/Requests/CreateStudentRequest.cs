using System.ComponentModel.DataAnnotations;

namespace StudentCourseAPI.Models.Requests;

public sealed class CreateStudentRequest
{
    [Required, MaxLength(150)]
    public string StudentName { get; set; } = string.Empty;

    [Required, EmailAddress, MaxLength(254)]
    public string Email { get; set; } = string.Empty;

    [Required, MaxLength(30)]
    public string Phone { get; set; } = string.Empty;

    [Range(1, int.MaxValue)]
    public int BranchId { get; set; }

    [Range(1, int.MaxValue)]
    public int ProgramId { get; set; }

    public List<int>? CourseIds { get; set; }
}
