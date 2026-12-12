using System.ComponentModel.DataAnnotations;

namespace StudentCourseAPI.Models.Requests;

public sealed class CreatePaymentRequest
{
    [Range(1, int.MaxValue)]
    public int StudentCourseId { get; set; }

    [Range(typeof(decimal), "0.01", "9999999999999999.99")]
    public decimal Amount { get; set; }
}
