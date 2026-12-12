using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using StudentCourseAPI.Services;
using StudentCourseAPI.Services.Interfaces;

namespace StudentCourseAPI.Controllers;

[ApiController]
[Route("payments")]
public sealed class PaymentsController(IPaymentService paymentService) : ServiceControllerBase
{
    [HttpPost("{paymentId:int}/reversal")]
    public async Task<IActionResult> Reverse(int paymentId, CancellationToken cancellationToken)
    {
        var result = await paymentService.ReverseAsync(paymentId, cancellationToken);
        return result.Succeeded ? Ok(result.Value) : ToErrorResponse(result);
    }

    [HttpGet("~/branches/{branchId:int}/collections")]
    public async Task<IActionResult> GetBranchCollections(
        int branchId,
        [FromQuery, BindRequired] DateOnly date,
        CancellationToken cancellationToken)
    {
        var result = await paymentService.GetBranchCollectionsAsync(branchId, date, cancellationToken);
        return result.Succeeded ? Ok(result.Value) : ToErrorResponse(result);
    }
}
