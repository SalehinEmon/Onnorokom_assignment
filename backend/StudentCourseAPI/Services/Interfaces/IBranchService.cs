using StudentCourseAPI.Models;
using StudentCourseAPI.Models.Requests;

namespace StudentCourseAPI.Services.Interfaces;

public interface IBranchService
{
    Task<ServiceResult<Branch>> CreateAsync(CreateBranchRequest request, CancellationToken cancellationToken);
    Task<IEnumerable<Branch>> GetAllAsync(CancellationToken cancellationToken);
}
