using StudentCourseAPI.Models.Requests;

namespace StudentCourseAPI.Services.Interfaces;

public interface IProgramService
{
    Task<ServiceResult<object>> CreateAsync(CreateProgramRequest request, CancellationToken cancellationToken);
    Task<object> GetAllAsync(CancellationToken cancellationToken);
}
