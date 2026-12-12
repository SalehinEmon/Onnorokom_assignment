using StudentCourseAPI.Models.Requests;

namespace StudentCourseAPI.Services.Interfaces;

public interface IStudentService
{
    Task<ServiceResult<object>> CreateAsync(CreateStudentRequest request, CancellationToken cancellationToken);
    Task<object> GetAllAsync(CancellationToken cancellationToken);
    Task<ServiceResult<object>> GetByIdAsync(int studentId, CancellationToken cancellationToken);
    Task<ServiceResult<object>> ReceivePaymentAsync(int studentId, CreatePaymentRequest request, CancellationToken cancellationToken);
}
