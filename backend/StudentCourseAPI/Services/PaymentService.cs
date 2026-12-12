using Microsoft.EntityFrameworkCore;
using StudentCourseAPI.Data;
using StudentCourseAPI.Models;
using StudentCourseAPI.Services.Interfaces;

namespace StudentCourseAPI.Services;

public sealed class PaymentService(ApplicationDbContext db) : IPaymentService
{
    public async Task<ServiceResult<object>> ReverseAsync(int paymentId, CancellationToken cancellationToken)
    {
        var payment = await db.Payments.FindAsync([paymentId], cancellationToken);
        if (payment is null)
        {
            return ServiceResult<object>.Failure(ServiceError.NotFound, "Payment was not found.");
        }

        if (payment.IsReversed)
        {
            return ServiceResult<object>.Failure(ServiceError.Conflict, "Payment has already been reversed.");
        }

        payment.IsReversed = true;
        payment.ReversedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(cancellationToken);

        return ServiceResult<object>.Success(new
        {
            payment.PaymentId,
            payment.PaidAmount,
            payment.IsReversed,
            payment.ReversedAt
        });
    }

    public async Task<ServiceResult<object>> GetBranchCollectionsAsync(int branchId, DateOnly date, CancellationToken cancellationToken)
    {
        if (!await db.Branches.AnyAsync(branch => branch.BranchId == branchId, cancellationToken))
        {
            return ServiceResult<object>.Failure(ServiceError.NotFound, "Branch was not found.");
        }

        var start = DateTime.SpecifyKind(date.ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc);
        var end = start.AddDays(1);
        var collections = await db.Payments.AsNoTracking()
            .Where(payment => payment.PaidAt >= start && payment.PaidAt < end &&
                              payment.Student.BranchId == branchId)
            .Select(payment => new
            {
                payment.PaymentId,
                payment.StudentId,
                payment.Student.StudentName,
                payment.StudentCourseId,
                Amount = payment.PaidAmount,
                CollectedAt = payment.PaidAt,
                EntryType = "Payment"
            })
            .ToListAsync(cancellationToken);
        var reversals = await db.Payments.AsNoTracking()
            .Where(payment => payment.IsReversed && payment.ReversedAt >= start && payment.ReversedAt < end &&
                              payment.Student.BranchId == branchId)
            .Select(payment => new
            {
                payment.PaymentId,
                payment.StudentId,
                payment.Student.StudentName,
                payment.StudentCourseId,
                Amount = -payment.PaidAmount,
                CollectedAt = payment.ReversedAt!.Value,
                EntryType = "Reversal"
            })
            .ToListAsync(cancellationToken);
        var entries = collections.Concat(reversals).OrderBy(entry => entry.CollectedAt).ToList();

        return ServiceResult<object>.Success(new
        {
            BranchId = branchId,
            Date = date,
            TotalCollection = entries.Sum(entry => entry.Amount),
            Collections = entries
        });
    }
}
