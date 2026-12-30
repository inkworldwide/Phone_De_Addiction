using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PhoneDeAddiction.Application.Common;
using PhoneDeAddiction.WebAPI.Services;

namespace PhoneDeAddiction.WebAPI.Controllers;

[ApiController]
[Route("api/v1/lab-tests")]
public class LabTestsController : ControllerBase
{
    [HttpGet]
    public ActionResult<ApiResponse<object>> GetActiveLabTests()
    {
        var list = MedicalLabTestStore.GetActive();
        return Ok(ApiResponse<object>.Ok(list));
    }

    [Authorize]
    [HttpGet("orders")]
    public ActionResult<ApiResponse<object>> GetLabOrders([FromQuery] string? consultationId = null)
    {
        var all = MedicalLabTestStore.GetAllOrders();
        var isStaffOrLab = User.IsInRole("SuperAdmin") || User.IsInRole("SuperAdministrator") || User.IsInRole("ClinicalLab");
        var isDoctor = User.IsInRole("Psychiatrist") || User.IsInRole("Psychologist") || User.IsInRole("BehavioralCoach");

        IEnumerable<LabTestOrderRecord> scoped = all;
        if (!isStaffOrLab)
        {
            if (isDoctor)
            {
                var docName = (User.FindFirstValue("displayName") ?? string.Empty).ToLowerInvariant();
                var userId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub") ?? string.Empty;
                scoped = all.Where(o =>
                    (!string.IsNullOrWhiteSpace(userId) && o.OrderedByDoctorUserId == userId) ||
                    (!string.IsNullOrWhiteSpace(docName) && o.OrderedByDoctorName.ToLowerInvariant().Contains(docName.Replace("dr.", "").Trim())));
            }
            else
            {
                var email = (User.FindFirstValue(ClaimTypes.Email) ?? string.Empty).Trim().ToLowerInvariant();
                var userId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub") ?? string.Empty;
                scoped = all.Where(o =>
                    (!string.IsNullOrWhiteSpace(userId) && o.PatientUserId == userId) ||
                    (!string.IsNullOrWhiteSpace(email) && o.PatientEmail.Equals(email, StringComparison.OrdinalIgnoreCase)));
            }
        }

        if (!string.IsNullOrWhiteSpace(consultationId))
        {
            scoped = scoped.Where(o => o.ConsultationId.Equals(consultationId.Trim(), StringComparison.OrdinalIgnoreCase));
        }

        return Ok(ApiResponse<object>.Ok(scoped.ToList()));
    }

    [Authorize(Roles = "Psychiatrist,Psychologist,BehavioralCoach,SuperAdmin,SuperAdministrator")]
    [HttpPost("orders")]
    public ActionResult<ApiResponse<object>> CreateLabOrders([FromBody] List<LabTestOrderRecord> orders)
    {
        if (orders == null || orders.Count == 0)
            return BadRequest(ApiResponse<object>.Fail("At least one lab test order is required."));

        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub") ?? string.Empty;
        var docName = User.FindFirstValue("displayName") ?? string.Empty;
        foreach (var o in orders)
        {
            if (string.IsNullOrWhiteSpace(o.OrderedByDoctorUserId))
                o.OrderedByDoctorUserId = userId;
            if (string.IsNullOrWhiteSpace(o.OrderedByDoctorName) && !string.IsNullOrWhiteSpace(docName))
                o.OrderedByDoctorName = docName;
        }

        var created = MedicalLabTestStore.CreateOrders(orders);
        return Ok(ApiResponse<object>.Ok(created, $"Created {created.Count} clinical laboratory order(s)."));
    }

    [Authorize(Roles = "ClinicalLab,Psychiatrist,Psychologist,BehavioralCoach,SuperAdmin,SuperAdministrator")]
    [HttpPut("orders/{id}/status")]
    public ActionResult<ApiResponse<object>> UpdateLabOrderStatus(string id, [FromBody] UpdateLabOrderStatusRequest req)
    {
        var actorName = User.FindFirstValue("displayName") ?? User.FindFirstValue(ClaimTypes.Email) ?? "Clinical Lab";
        var updated = MedicalLabTestStore.UpdateOrderStatus(id, req.Status, req.SpecimenBarcode, actorName);
        if (updated == null)
            return NotFound(ApiResponse<object>.Fail("Lab test order not found."));
        return Ok(ApiResponse<object>.Ok(updated, $"Sample status updated to {updated.Status}."));
    }

    [Authorize(Roles = "ClinicalLab,Psychiatrist,Psychologist,BehavioralCoach,SuperAdmin,SuperAdministrator")]
    [HttpPut("orders/{id}/results")]
    public ActionResult<ApiResponse<object>> RecordLabOrderResults(string id, [FromBody] RecordLabOrderResultsRequest req)
    {
        var actorName = User.FindFirstValue("displayName") ?? User.FindFirstValue(ClaimTypes.Email) ?? "Clinical Lab";
        var updated = MedicalLabTestStore.RecordOrderResults(
            id,
            req.Results ?? new(),
            req.PathologistImpression,
            req.SpecimenBarcode,
            actorName
        );
        if (updated == null)
            return NotFound(ApiResponse<object>.Fail("Lab test order not found."));
        return Ok(ApiResponse<object>.Ok(updated, $"Results recorded and flagged ({updated.OverallSummaryFlag})."));
    }

    [Authorize(Roles = "ClinicalLab,Psychiatrist,Psychologist,BehavioralCoach,SuperAdmin,SuperAdministrator")]
    [HttpDelete("orders/{id}")]
    public ActionResult<ApiResponse<object>> DeleteLabOrder(string id)
    {
        if (!MedicalLabTestStore.DeleteOrder(id))
            return NotFound(ApiResponse<object>.Fail("Lab test order not found."));
        return Ok(ApiResponse<object>.Ok(new { id }, "Lab test order cancelled."));
    }
}

public record UpdateLabOrderStatusRequest(string Status, string? SpecimenBarcode = null);

public record RecordLabOrderResultsRequest(
    List<LabOrderParameterResult> Results,
    string? PathologistImpression = null,
    string? SpecimenBarcode = null
);
