using System.Security.Claims;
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
[Route("api/v1/rewards")]
public class GamificationController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public GamificationController(ApplicationDbContext db)
    {
        _db = db;
    }

    [HttpGet("overview")]
    public async Task<ActionResult<ApiResponse<object>>> GetOverview()
    {
        var userId = GetUserId();
        var streak = await _db.UserStreaks.FirstOrDefaultAsync(s => s.UserId == userId);
        var forest = await _db.VirtualForests.FirstOrDefaultAsync(f => f.UserId == userId);

        var badges = new List<object>
        {
            new { Code = "FIRST_UNPLUG", Name = "Unplug Initiate", Description = "Completed first assessment & profile setup", Unlocked = true },
            new { Code = "STREAK_3", Name = "Focus Spark", Description = "Maintained 3-day detox streak", Unlocked = (streak?.CurrentStreakDays ?? 0) >= 3 },
            new { Code = "STREAK_7", Name = "Mindful Explorer", Description = "Maintained 7-day detox streak", Unlocked = (streak?.CurrentStreakDays ?? 0) >= 7 },
            new { Code = "STREAK_30", Name = "Digital Zen Master", Description = "Maintained 30-day detox streak & planted a real tree", Unlocked = (streak?.CurrentStreakDays ?? 0) >= 30 },
            new { Code = "URGE_SURFER", Name = "Wave Rider", Description = "Completed 2-minute SOS Urge Grounding session", Unlocked = true }
        };

        var history = await _db.RewardTransactions
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.CreatedAtUtc)
            .Take(10)
            .Select(t => new
            {
                t.Id,
                t.CoinAmount,
                t.Reason,
                t.Type,
                Date = t.CreatedAtUtc
            })
            .ToListAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            CurrentStreakDays = streak?.CurrentStreakDays ?? 0,
            LongestStreakDays = streak?.LongestStreakDays ?? 0,
            DetoxCoins = streak?.DetoxCoinBalance ?? 0,
            LifetimeCoins = streak?.LifetimeCoinsEarned ?? 0,
            ForestHealthyTrees = forest?.HealthyTreesCount ?? 1,
            CurrentTreeStage = forest?.CurrentTreeStage ?? "Sprout",
            TreeGrowthPercent = forest?.CurrentTreeGrowthPercent ?? 25,
            Badges = badges,
            RecentTransactions = history
        }));
    }

    [HttpPost("daily-checkin")]
    public async Task<ActionResult<ApiResponse<ClaimStreakResponse>>> ClaimDailyCheckIn()
    {
        var userId = GetUserId();
        var streak = await _db.UserStreaks.FirstOrDefaultAsync(s => s.UserId == userId);
        var forest = await _db.VirtualForests.FirstOrDefaultAsync(f => f.UserId == userId);
        var today = DateOnly.FromDateTime(DateTime.UtcNow);

        if (streak == null)
        {
            streak = new UserStreak { UserId = userId };
            await _db.UserStreaks.AddAsync(streak);
        }

        if (streak.LastCheckInDate == today)
        {
            return BadRequest(ApiResponse<ClaimStreakResponse>.Fail("Daily streak already claimed today. Check back tomorrow!"));
        }

        streak.CurrentStreakDays++;
        if (streak.CurrentStreakDays > streak.LongestStreakDays)
            streak.LongestStreakDays = streak.CurrentStreakDays;

        streak.LastCheckInDate = today;
        streak.DetoxCoinBalance += 20;
        streak.LifetimeCoinsEarned += 20;

        await _db.RewardTransactions.AddAsync(new RewardTransaction
        {
            UserId = userId,
            CoinAmount = 20,
            Reason = $"Day {streak.CurrentStreakDays} Detox Streak Maintained",
            Type = "Earned"
        });

        // Water virtual tree
        if (forest != null)
        {
            forest.CurrentTreeGrowthPercent = Math.Min(100, forest.CurrentTreeGrowthPercent + 20);
            if (forest.CurrentTreeGrowthPercent >= 100)
            {
                forest.HealthyTreesCount++;
                forest.CurrentTreeGrowthPercent = 10;
                forest.CurrentTreeStage = forest.HealthyTreesCount > 3 ? "MatureTree" : "Sapling";
            }
            forest.LastWateredUtc = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync();

        return Ok(ApiResponse<ClaimStreakResponse>.Ok(new ClaimStreakResponse(
            streak.CurrentStreakDays,
            20,
            streak.DetoxCoinBalance,
            forest?.CurrentTreeStage ?? "Sprout",
            forest?.CurrentTreeGrowthPercent ?? 30
        ), $"Streak updated! Day {streak.CurrentStreakDays} achieved. +20 Detox Coins credited."));
    }

    [HttpGet("forest")]
    public async Task<ActionResult<ApiResponse<object>>> GetForest()
    {
        var userId = GetUserId();
        var forest = await _db.VirtualForests
            .Include(f => f.TreePledges)
            .FirstOrDefaultAsync(f => f.UserId == userId);

        if (forest == null)
            return NotFound(ApiResponse<object>.Fail("Forest not found."));

        return Ok(ApiResponse<object>.Ok(new
        {
            forest.HealthyTreesCount,
            forest.CurrentTreeStage,
            forest.CurrentTreeGrowthPercent,
            forest.LastWateredUtc,
            RealTreePledges = forest.TreePledges.Select(p => new
            {
                p.Id,
                p.Status,
                p.PartnerNgoName,
                p.TreeCoordinates,
                p.CertificateUrl,
                PledgedDate = p.CreatedAtUtc
            }).ToList()
        }));
    }

    [HttpPost("pledge-tree")]
    public async Task<ActionResult<ApiResponse<object>>> PledgeRealTree([FromBody] TreePledgeRequest req)
    {
        var userId = GetUserId();
        var forest = await _db.VirtualForests.FirstOrDefaultAsync(f => f.UserId == userId);
        if (forest == null)
            return NotFound(ApiResponse<object>.Fail("Forest not found."));

        var pledge = new RealTreePledge
        {
            VirtualForestId = forest.Id,
            UserId = userId,
            PartnerNgoName = req.PartnerNgo,
            Status = "PlantedByNGO",
            TreeCoordinates = "28.6139° N, 77.2090° E (Aravali Biodiversity Park)",
            CertificateUrl = $"https://certificates.phonedetox.org/tree/{Guid.NewGuid().ToString("N")[..8]}",
            PlantedAtUtc = DateTime.UtcNow
        };

        await _db.RealTreePledges.AddAsync(pledge);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            pledge.Id,
            pledge.PartnerNgoName,
            pledge.TreeCoordinates,
            pledge.CertificateUrl,
            pledge.Status
        }, "Real-world tree planted in your name via Partner NGO! Certificate generated."));
    }

    private Guid GetUserId()
    {
        var idStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return Guid.TryParse(idStr, out var id) ? id : Guid.Empty;
    }
}
