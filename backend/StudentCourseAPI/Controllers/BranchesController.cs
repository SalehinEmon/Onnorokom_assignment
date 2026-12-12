using Microsoft.AspNetCore.Mvc;
using StudentCourseAPI.Models.Requests;
using StudentCourseAPI.Services;
using StudentCourseAPI.Services.Interfaces;

namespace StudentCourseAPI.Controllers;

[ApiController]
[Route("branches")]
public sealed class BranchesController(IBranchService branchService) : ServiceControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create(CreateBranchRequest request, CancellationToken cancellationToken)
    {
        var result = await branchService.CreateAsync(request, cancellationToken);

        if (!result.Succeeded)
        {
            return ToErrorResponse(result);
        }

        return Created($"/branches/{result.Value!.BranchId}", result.Value);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        return Ok(await branchService.GetAllAsync(cancellationToken));
    }
}
