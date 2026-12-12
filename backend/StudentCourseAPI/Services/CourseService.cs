using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Hybrid;
using StudentCourseAPI.Data;
using StudentCourseAPI.Models.Requests;
using StudentCourseAPI.Services.Interfaces;

namespace StudentCourseAPI.Services;

public sealed class CourseService(ApplicationDbContext db, HybridCache cache) : ICourseService
{
    public async Task<ServiceResult<object>> UpdateFeeAsync(int courseId, UpdateCourseFeeRequest request, CancellationToken cancellationToken)
    {
        if (request.CourseFee != decimal.Round(request.CourseFee, 2))
        {
            return ServiceResult<object>.Failure(ServiceError.BadRequest, "Course fee may have at most two decimal places.");
        }

        var course = await db.Courses.FindAsync([courseId], cancellationToken);
        if (course is null)
        {
            return ServiceResult<object>.Failure(ServiceError.NotFound, "Course was not found.");
        }

        course.CourseFee = request.CourseFee;
        await db.SaveChangesAsync(cancellationToken);
        await cache.RemoveAsync(ServiceCacheKeys.Programs, cancellationToken);

        return ServiceResult<object>.Success(new
        {
            course.CourseId,
            course.CourseCode,
            course.CourseName,
            course.CourseFee
        });
    }
}
