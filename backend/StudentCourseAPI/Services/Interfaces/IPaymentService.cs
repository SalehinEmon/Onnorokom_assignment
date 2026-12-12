namespace StudentCourseAPI.Services.Interfaces;

public interface IPaymentService
{
    Task<ServiceResult<object>> ReverseAsync(int paymentId, CancellationToken cancellationToken);
    Task<ServiceResult<object>> GetBranchCollectionsAsync(int branchId, DateOnly date, CancellationToken cancellationToken);
}
