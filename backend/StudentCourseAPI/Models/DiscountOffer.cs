using System.ComponentModel.DataAnnotations;

namespace StudentCourseAPI.Models
{
    public class DiscountOffer
    {
        [Key]
        public int DiscountOfferId { get; set; }
        public string DiscountName { get; set; }
        public string DiscountInfo { get; set; }
        public double DiscountPercentage { get; set; }
    }
}
