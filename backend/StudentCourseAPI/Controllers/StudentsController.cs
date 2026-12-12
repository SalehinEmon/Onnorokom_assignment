using Microsoft.AspNetCore.Mvc;
using StudentCourseAPI.Models.Requests;
using StudentCourseAPI.Services;
using StudentCourseAPI.Services.Interfaces;

namespace StudentCourseAPI.Controllers;

[ApiController]
[Route("students")]
public sealed class StudentsController(IStudentService studentService) : ServiceControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create(CreateStudentRequest request, CancellationToken cancellationToken)
    {
        var result = await studentService.CreateAsync(request, cancellationToken);
        if (!result.Succeeded)
        {
            return ToErrorResponse(result);
        }

        return Created($"/students/{result.ResourceId}", result.Value);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        return Ok(await studentService.GetAllAsync(cancellationToken));
    }

    [HttpGet("{studentId:int}")]
    public async Task<IActionResult> GetById(int studentId, CancellationToken cancellationToken)
    {
        var result = await studentService.GetByIdAsync(studentId, cancellationToken);
        return result.Succeeded ? Ok(result.Value) : ToErrorResponse(result);
    }

    [HttpPost("{studentId:int}/payments")]
    public async Task<IActionResult> ReceivePayment(int studentId, CreatePaymentRequest request, CancellationToken cancellationToken)
    {
        var result = await studentService.ReceivePaymentAsync(studentId, request, cancellationToken);
        if (!result.Succeeded)
        {
            return ToErrorResponse(result);
        }

        return Created($"/payments/{result.ResourceId}", result.Value);
    }
}
