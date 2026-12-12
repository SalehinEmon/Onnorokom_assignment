using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Hybrid;
using StudentCourseAPI.Data;
using StudentCourseAPI.Models;
using StudentCourseAPI.Models.Requests;
using StudentCourseAPI.Services.Interfaces;

namespace StudentCourseAPI.Services;

public sealed class BranchService(ApplicationDbContext db, HybridCache cache) : IBranchService
{
    private const string BranchesCacheKey = "branches:all";

    public async Task<ServiceResult<Branch>> CreateAsync(CreateBranchRequest request, CancellationToken cancellationToken)
    {
        var branchCode = request.BranchCode.Trim();
        var branchName = request.BranchName.Trim();
        if (branchCode.Length == 0 || branchName.Length == 0)
        {
            return ServiceResult<Branch>.Failure(ServiceError.BadRequest, "Branch code and name are required.");
        }

        if (await db.Branches.AnyAsync(branch => branch.BranchCode == branchCode, cancellationToken))
        {
            return ServiceResult<Branch>.Failure(ServiceError.Conflict, "A branch with this code already exists.");
        }

        var branch = new Branch
        {
            BranchCode = branchCode,
            BranchName = branchName,
            CreatedAt = DateTime.UtcNow
        };

        db.Branches.Add(branch);
        await db.SaveChangesAsync(cancellationToken);
        await cache.RemoveAsync(BranchesCacheKey, cancellationToken);
        return ServiceResult<Branch>.Success(branch);
    }

    public async Task<IEnumerable<Branch>> GetAllAsync(CancellationToken cancellationToken)
    {
        return await cache.GetOrCreateAsync(
            BranchesCacheKey,
            async token => await db.Branches.AsNoTracking()
                .OrderBy(branch => branch.BranchId)
                .ToListAsync(token),
            cancellationToken: cancellationToken);
    }
}
