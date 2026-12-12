using Microsoft.AspNetCore.Mvc;
using StudentCourseAPI.Models.Requests;
using StudentCourseAPI.Services;
using StudentCourseAPI.Services.Interfaces;

namespace StudentCourseAPI.Controllers;

[ApiController]
[Route("programs")]
public sealed class ProgramsController(IProgramService programService) : ServiceControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create(CreateProgramRequest request, CancellationToken cancellationToken)
    {
        var result = await programService.CreateAsync(request, cancellationToken);
        if (!result.Succeeded)
        {
            return ToErrorResponse(result);
        }

        return CreatedAtAction(nameof(GetAll), new { }, result.Value);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        return Ok(await programService.GetAllAsync(cancellationToken));
    }
}
