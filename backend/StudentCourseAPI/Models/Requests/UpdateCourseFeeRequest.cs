using System.ComponentModel.DataAnnotations;

namespace StudentCourseAPI.Models.Requests;

public sealed class UpdateCourseFeeRequest
{
    [Range(typeof(decimal), "0", "9999999999999999.99")]
    public decimal CourseFee { get; set; }
}
