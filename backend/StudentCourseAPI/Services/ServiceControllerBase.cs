using Microsoft.AspNetCore.Mvc;

namespace StudentCourseAPI.Services;

public abstract class ServiceControllerBase : ControllerBase
{
    protected IActionResult ToErrorResponse<T>(ServiceResult<T> result)
    {
        var response = result.ErrorResponse ?? new { message = result.Message };
        return result.Error switch
        {
            ServiceError.BadRequest => BadRequest(response),
            ServiceError.NotFound => NotFound(response),
            ServiceError.Conflict => Conflict(response),
            _ => throw new InvalidOperationException("A successful service result cannot be mapped to an error response.")
        };
    }
}
