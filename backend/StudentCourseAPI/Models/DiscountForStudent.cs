using System.ComponentModel.DataAnnotations;

namespace StudentCourseAPI.Models;

public class DiscountForStudent
{
    [Key]
    public int DiscountForStudentId { get; set; }
    public int StudentId { get; set; }
    public int DiscountOfferId { get; set; }
    public bool IsActive { get; set; }
    public DateTime ValidTill { get; set; }
    public string Info { get; set; }
}

