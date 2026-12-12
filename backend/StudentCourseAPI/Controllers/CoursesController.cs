using Microsoft.AspNetCore.Mvc;
using StudentCourseAPI.Models.Requests;
using StudentCourseAPI.Services;
using StudentCourseAPI.Services.Interfaces;

namespace StudentCourseAPI.Controllers;

[ApiController]
[Route("courses")]
public sealed class CoursesController(ICourseService courseService) : ServiceControllerBase
{
    [HttpPatch("{courseId:int}")]
    public async Task<IActionResult> UpdateFee(int courseId, UpdateCourseFeeRequest request, CancellationToken cancellationToken)
    {
        var result = await courseService.UpdateFeeAsync(courseId, request, cancellationToken);
        return result.Succeeded ? Ok(result.Value) : ToErrorResponse(result);
    }
}
