using System.ComponentModel.DataAnnotations;

namespace StudentCourseAPI.Models.Requests;

public sealed class CreateCourseRequest
{
    [Required, MaxLength(30)]
    public string CourseCode { get; set; } = string.Empty;

    [Required, MaxLength(150)]
    public string CourseName { get; set; } = string.Empty;

    [Range(typeof(decimal), "0", "9999999999999999.99")]
    public decimal CourseFee { get; set; }
}
