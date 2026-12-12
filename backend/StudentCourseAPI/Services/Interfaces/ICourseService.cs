using StudentCourseAPI.Models.Requests;

namespace StudentCourseAPI.Services.Interfaces;

public interface ICourseService
{
    Task<ServiceResult<object>> UpdateFeeAsync(int courseId, UpdateCourseFeeRequest request, CancellationToken cancellationToken);
}
