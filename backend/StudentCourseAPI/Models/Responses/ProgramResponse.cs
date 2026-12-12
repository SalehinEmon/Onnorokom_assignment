namespace StudentCourseAPI.Models.Responses;

public sealed record ProgramResponse(
    int ProgramId,
    string ProgramName,
    string ProgramCode,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    List<CourseResponse> Courses);

public sealed record CourseResponse(
    int CourseId,
    string CourseCode,
    string CourseName,
    decimal CourseFee);
