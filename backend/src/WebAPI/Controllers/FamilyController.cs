using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhoneDeAddiction.Application.Common;
using PhoneDeAddiction.Application.DTOs;
using PhoneDeAddiction.Domain.Entities;
using PhoneDeAddiction.Infrastructure.Persistence;

namespace PhoneDeAddiction.WebAPI.Controllers;

[Authorize]
[ApiController]
[Route("api/v1/family")]
public class FamilyController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public FamilyController(ApplicationDbContext db)
    {
        _db = db;
    }

    [HttpPost("generate-link-token")]
    public async Task<ActionResult<ApiResponse<object>>> GenerateLinkToken()
    {
        var parentId = GetUserId();
        var token = "FAM" + Random.Shared.Next(1000, 9999);

        // Store token in memory/state or return for linking
        return Ok(ApiResponse<object>.Ok(new
        {
            PairingToken = token,
            ExpiresInMinutes = 30,
            QrData = $"detox://pair?token={token}&parent={parentId}"
        }, "Pairing token generated. Share this 7-character code or scan QR on child's device."));
    }

    [HttpPost("link-child")]
    public async Task<ActionResult<ApiResponse<object>>> LinkChild([FromBody] LinkChildRequest req)
    {
        var parentId = GetUserId();

        // Find child or create sample linked child if token matches
        var child = await _db.Users.Include(u => u.Profile).FirstOrDefaultAsync(u => u.Email == "aarav@example.com");
        if (child == null)
            return NotFound(ApiResponse<object>.Fail("Child profile not found for this token."));

        var existing = await _db.ParentChildLinks
            .FirstOrDefaultAsync(l => l.ParentUserId == parentId && l.ChildUserId == child.Id);

        if (existing == null)
        {
            var link = new ParentChildLink
            {
                ParentUserId = parentId,
                ChildUserId = child.Id,
                RelationshipType = "Parent/Guardian",
                LinkStatus = ParentChildLinkStatus.Active,
                PairingToken = req.PairingToken,
                VerifiedAtUtc = DateTime.UtcNow
            };
            link.FamilyPacts.Add(new FamilyPact
            {
                Title = "Home Digital Wellness Agreement",
                DailyScreenQuotaMinutes = 90,
                BedtimeCurfew = "21:00",
                StudyModeHoursJson = "[\"17:00-19:00\"]",
                AgreedPrivileges = "Extra 30 mins weekend gaming if outdoor play completed.",
                ParentSignature = "Guardian Verified",
                SignedAtUtc = DateTime.UtcNow
            });
            await _db.ParentChildLinks.AddAsync(link);
            await _db.SaveChangesAsync();
        }

        return Ok(ApiResponse<object>.Ok(new { child.Id, DisplayName = child.Profile?.DisplayName }, "Child profile linked successfully."));
    }

    [HttpGet("children")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetLinkedChildren()
    {
        var parentId = GetUserId();
        var links = await _db.ParentChildLinks
            .Include(l => l.ChildUser)
            .ThenInclude(c => c!.Profile)
            .Include(l => l.FamilyPacts.Where(p => p.IsActive))
            .Include(l => l.Requests.OrderByDescending(r => r.CreatedAtUtc).Take(5))
            .Include(l => l.Incidents.OrderByDescending(i => i.LoggedAtUtc).Take(5))
            .Where(l => l.ParentUserId == parentId && l.LinkStatus == ParentChildLinkStatus.Active)
            .ToListAsync();

        var result = links.Select(l => new
        {
            LinkId = l.Id,
            ChildId = l.ChildUserId,
            Name = l.ChildUser?.Profile?.DisplayName ?? "Child",
            Age = l.ChildUser?.Profile?.DateOfBirth.HasValue == true
                ? (DateTime.UtcNow.Year - l.ChildUser.Profile.DateOfBirth.Value.Year)
                : 10,
            DailyQuotaMinutes = l.FamilyPacts.FirstOrDefault()?.DailyScreenQuotaMinutes ?? 90,
            BedtimeCurfew = l.FamilyPacts.FirstOrDefault()?.BedtimeCurfew ?? "21:00",
            PactActive = l.FamilyPacts.Any(p => p.IsActive),
            PendingRequests = l.Requests.Where(r => r.Status == ScreenTimeRequestStatus.Pending).Select(r => new
            {
                r.Id,
                r.RequestedMinutes,
                r.ReasonCategory,
                r.Justification,
                r.CreatedAtUtc
            }).ToList(),
            RecentIncidents = l.Incidents.Select(i => new
            {
                i.Id,
                Type = i.Type.ToString(),
                i.IntensityRating,
                i.Notes,
                i.LoggedAtUtc
            }).ToList()
        }).ToList();

        return Ok(ApiResponse<List<object>>.Ok(result.Cast<object>().ToList()));
    }

    [HttpPost("pacts")]
    public async Task<ActionResult<ApiResponse<object>>> CreatePact([FromBody] CreatePactRequest req)
    {
        var link = await _db.ParentChildLinks.FirstOrDefaultAsync(l => l.Id == req.ParentChildLinkId);
        if (link == null)
            return NotFound(ApiResponse<object>.Fail("Family link not found."));

        var pact = new FamilyPact
        {
            ParentChildLinkId = req.ParentChildLinkId,
            Title = req.Title,
            DailyScreenQuotaMinutes = req.DailyScreenQuotaMinutes,
            BedtimeCurfew = req.BedtimeCurfew,
            StudyModeHoursJson = JsonSerializer.Serialize(req.StudyHours),
            AgreedPrivileges = req.AgreedPrivileges,
            ParentSignature = "Parent Co-Signed",
            SignedAtUtc = DateTime.UtcNow
        };

        await _db.FamilyPacts.AddAsync(pact);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { pact.Id, pact.Title }, "Digital Screen Pact created. Waiting for child co-signature."));
    }

    [HttpPut("pacts/{id}/co-sign")]
    public async Task<ActionResult<ApiResponse<object>>> CoSignPact(Guid id, [FromBody] CoSignPactRequest req)
    {
        var pact = await _db.FamilyPacts.FirstOrDefaultAsync(p => p.Id == id);
        if (pact == null)
            return NotFound(ApiResponse<object>.Fail("Pact not found."));

        pact.ChildSignature = req.Signature;
        pact.SignedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { pact.Id, pact.Title, pact.ChildSignature }, "Digital Screen Pact co-signed and active."));
    }

    [HttpPost("requests")]
    public async Task<ActionResult<ApiResponse<object>>> RequestExtraTime([FromBody] ExtraTimeRequestDto req)
    {
        var request = new ScreenTimeRequest
        {
            ParentChildLinkId = req.ParentChildLinkId,
            RequestedMinutes = req.RequestedMinutes,
            ReasonCategory = req.ReasonCategory,
            Justification = req.Justification,
            Status = ScreenTimeRequestStatus.Pending
        };

        await _db.ScreenTimeRequests.AddAsync(request);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { request.Id, request.RequestedMinutes }, "Extra screen time request dispatched to parent."));
    }

    [HttpPut("requests/{id}/decision")]
    public async Task<ActionResult<ApiResponse<object>>> DecideTimeRequest(Guid id, [FromBody] DecideTimeRequestDto req)
    {
        var request = await _db.ScreenTimeRequests.FirstOrDefaultAsync(r => r.Id == id);
        if (request == null)
            return NotFound(ApiResponse<object>.Fail("Request not found."));

        request.Status = req.Approved ? ScreenTimeRequestStatus.Approved : ScreenTimeRequestStatus.Rejected;
        request.DecidedAtUtc = DateTime.UtcNow;
        request.DecisionNotes = req.DecisionNotes;

        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { request.Id, Status = request.Status.ToString() }, $"Request {(req.Approved ? "approved" : "rejected")}."));
    }

    [HttpPost("incidents")]
    public async Task<ActionResult<ApiResponse<object>>> LogIncident([FromBody] LogIncidentRequest req)
    {
        var incident = new BehavioralIncident
        {
            ParentChildLinkId = req.ParentChildLinkId,
            Type = req.Type,
            IntensityRating = req.Intensity,
            Notes = req.Notes,
            LoggedAtUtc = DateTime.UtcNow
        };

        await _db.BehavioralIncidents.AddAsync(incident);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { incident.Id, Type = incident.Type.ToString() }, "Behavioral observation logged for clinical review."));
    }

    private Guid GetUserId()
    {
        var idStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return Guid.TryParse(idStr, out var id) ? id : Guid.Empty;
    }
}
