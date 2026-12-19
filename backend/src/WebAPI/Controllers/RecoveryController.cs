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
[Route("api/v1/recovery")]
public class RecoveryController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public RecoveryController(ApplicationDbContext db)
    {
        _db = db;
    }

    [HttpGet("cbt-modules")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetCbtModules()
    {
        var userId = GetUserId();
        var modules = await _db.CBTModules
            .Where(m => m.IsActive && !m.IsDeleted)
            .OrderBy(m => m.Order)
            .ThenBy(m => m.Title)
            .ToListAsync();

        var progresses = await _db.CBTProgresses
            .Where(p => p.UserId == userId)
            .ToDictionaryAsync(p => p.CBTModuleId, p => p.CompletionPercentage);

        var result = modules.Select(m => new
        {
            m.Id,
            m.ModuleCode,
            m.Title,
            m.Description,
            m.ContentMarkdown,
            m.ExercisesJson,
            m.Order,
            Progress = progresses.GetValueOrDefault(m.Id, 0)
        }).ToList();

        return Ok(ApiResponse<List<object>>.Ok(result.Cast<object>().ToList()));
    }

    [HttpPost("cbt/{moduleId}/progress")]
    public async Task<ActionResult<ApiResponse<object>>> SubmitCbtProgress(Guid moduleId, [FromBody] string userReflectionsJson)
    {
        var userId = GetUserId();
        var progress = await _db.CBTProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.CBTModuleId == moduleId);

        if (progress == null)
        {
            progress = new CBTProgress
            {
                UserId = userId,
                CBTModuleId = moduleId,
                CompletionPercentage = 100,
                UserReflectionsJson = userReflectionsJson,
                CompletedAtUtc = DateTime.UtcNow
            };
            await _db.CBTProgresses.AddAsync(progress);
        }
        else
        {
            progress.CompletionPercentage = 100;
            progress.UserReflectionsJson = userReflectionsJson;
            progress.CompletedAtUtc = DateTime.UtcNow;
        }

        // Award 15 Detox Coins for CBT completion
        var streak = await _db.UserStreaks.FirstOrDefaultAsync(s => s.UserId == userId);
        if (streak != null)
        {
            streak.DetoxCoinBalance += 15;
            streak.LifetimeCoinsEarned += 15;
            await _db.RewardTransactions.AddAsync(new RewardTransaction
            {
                UserId = userId,
                CoinAmount = 15,
                Reason = "CBT Module Activity Completed",
                Type = "Earned"
            });
        }

        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { progress.Id, progress.CompletionPercentage }, "CBT activity completed. 15 Detox Coins credited!"));
    }

    [HttpPost("urge-log")]
    public async Task<ActionResult<ApiResponse<object>>> LogUrgeSurfing([FromBody] UrgeLogRequest req)
    {
        var userId = GetUserId();
        var log = new UrgeSurfingLog
        {
            UserId = userId,
            PreUrgeIntensity = req.PreIntensity,
            PostUrgeIntensity = req.PostIntensity,
            GroundingTechnique = req.Technique,
            DurationSeconds = req.DurationSeconds,
            TriggerContext = req.TriggerContext,
            ReflectionNote = req.Note
        };

        await _db.UrgeSurfingLogs.AddAsync(log);

        // Award 10 coins for urge surfing success
        var streak = await _db.UserStreaks.FirstOrDefaultAsync(s => s.UserId == userId);
        if (streak != null)
        {
            streak.DetoxCoinBalance += 10;
            streak.LifetimeCoinsEarned += 10;
            await _db.RewardTransactions.AddAsync(new RewardTransaction
            {
                UserId = userId,
                CoinAmount = 10,
                Reason = "2-Min Urge Surfing Grounding Completed",
                Type = "Earned"
            });
        }

        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            log.Id,
            IntensityReduced = req.PreIntensity - req.PostIntensity,
            Message = "You successfully surfed the craving wave! 10 Detox Coins awarded."
        }));
    }

    [HttpPost("focus-session")]
    public async Task<ActionResult<ApiResponse<object>>> RecordFocusSession([FromBody] FocusSessionRequest req)
    {
        var userId = GetUserId();
        var session = new FocusSession
        {
            UserId = userId,
            PlannedMinutes = req.PlannedMinutes,
            CompletedMinutes = req.CompletedMinutes,
            SuccessfullyCompleted = req.Succeeded,
            DistractionAttemptsCount = req.DistractionAttempts,
            SessionTag = req.Tag
        };

        await _db.FocusSessions.AddAsync(session);

        if (req.Succeeded)
        {
            var streak = await _db.UserStreaks.FirstOrDefaultAsync(s => s.UserId == userId);
            if (streak != null)
            {
                var coins = req.CompletedMinutes >= 25 ? 20 : 10;
                streak.DetoxCoinBalance += coins;
                streak.LifetimeCoinsEarned += coins;
                await _db.RewardTransactions.AddAsync(new RewardTransaction
                {
                    UserId = userId,
                    CoinAmount = coins,
                    Reason = $"Deep Work Sprint: {req.CompletedMinutes} mins",
                    Type = "Earned"
                });
            }
        }

        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { session.Id, session.CompletedMinutes }, "Deep Work session recorded."));
    }

    [HttpPost("screen-time-checkin")]
    public async Task<ActionResult<ApiResponse<object>>> ScreenTimeCheckIn([FromBody] DailyScreenTimeCheckInRequest req)
    {
        var userId = GetUserId();
        var user = await _db.Users.Include(u => u.Profile).FirstOrDefaultAsync(u => u.Id == userId);
        var quota = user?.Profile?.DailyScreenQuotaMinutes ?? 120;
        var metQuota = req.TotalMinutes <= quota;

        var log = await _db.ScreenTimeLogs
            .FirstOrDefaultAsync(l => l.UserId == userId && l.LogDate == req.Date);

        if (log == null)
        {
            log = new ScreenTimeLog
            {
                UserId = userId,
                LogDate = req.Date,
                TotalScreenMinutes = req.TotalMinutes,
                SocialMediaMinutes = req.SocialMinutes,
                GamingMinutes = req.GamingMinutes,
                EntertainmentMinutes = req.EntertainmentMinutes,
                NighttimeUnlockCount = req.NightUnlocks,
                PhoneShutoffTime = !string.IsNullOrEmpty(req.ShutoffTime) && TimeOnly.TryParse(req.ShutoffTime, out var t) ? t : null,
                MetTargetQuota = metQuota
            };
            await _db.ScreenTimeLogs.AddAsync(log);
        }
        else
        {
            log.TotalScreenMinutes = req.TotalMinutes;
            log.SocialMediaMinutes = req.SocialMinutes;
            log.GamingMinutes = req.GamingMinutes;
            log.EntertainmentMinutes = req.EntertainmentMinutes;
            log.NighttimeUnlockCount = req.NightUnlocks;
            log.MetTargetQuota = metQuota;
        }

        // If met quota, water virtual forest
        var forest = await _db.VirtualForests.FirstOrDefaultAsync(f => f.UserId == userId);
        if (forest != null && metQuota)
        {
            forest.CurrentTreeGrowthPercent = Math.Min(100, forest.CurrentTreeGrowthPercent + 15);
            if (forest.CurrentTreeGrowthPercent >= 100)
            {
                forest.HealthyTreesCount++;
                forest.CurrentTreeGrowthPercent = 10;
                forest.CurrentTreeStage = "Sapling";
            }
            forest.LastWateredUtc = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            log.Id,
            log.TotalScreenMinutes,
            TargetQuotaMinutes = quota,
            MetQuota = metQuota,
            TreeGrowthPercent = forest?.CurrentTreeGrowthPercent ?? 0
        }, metQuota ? "Daily screen goal achieved! Forest watered." : "Daily usage logged. Keep striving for your screen quota tomorrow."));
    }

    private Guid GetUserId()
    {
        var idStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return Guid.TryParse(idStr, out var id) ? id : Guid.Empty;
    }
}
