namespace StudentCourseAPI.Services;

public enum ServiceError
{
    None,
    BadRequest,
    NotFound,
    Conflict
}

public sealed record ServiceResult<T>(T? Value, ServiceError Error, string? Message, int? ResourceId = null, object? ErrorResponse = null)
{
    public bool Succeeded => Error == ServiceError.None;

    public static ServiceResult<T> Success(T value, int? resourceId = null) => new(value, ServiceError.None, null, resourceId);

    public static ServiceResult<T> Failure(ServiceError error, string message, object? errorResponse = null) =>
        new(default, error, message, null, errorResponse);
}
