using System.ComponentModel.DataAnnotations;

namespace StudentCourseAPI.Models.Requests;

public sealed class CreateBranchRequest
{
    [Required, MaxLength(30)]
    public string BranchCode { get; set; } = string.Empty;

    [Required, MaxLength(150)]
    public string BranchName { get; set; } = string.Empty;
}
