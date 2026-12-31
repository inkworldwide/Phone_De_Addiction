using System.Net;
using System.Security.Cryptography;
using System.Text.Json;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace PhoneDeAddiction.WebAPI.Services;

public class EmailSettingsDto
{
    public string FromEmail { get; set; } = "care@phonedetox.org";
    public string FromName { get; set; } = "PhoneDeAddict Clinic";
    public string SmtpHost { get; set; } = string.Empty;
    public int SmtpPort { get; set; } = 587;
    public bool EnableSsl { get; set; } = true;
    public string SmtpUsername { get; set; } = string.Empty;
    public string SmtpPassword { get; set; } = string.Empty;
    public bool RequireEmailOtp { get; set; } = true;
    public bool RequireAdminApproval { get; set; } = true;
    public string AdminNotificationEmail { get; set; } = "admin@phonedetox.org";
    public string UpdatedAtUtc { get; set; } = DateTime.UtcNow.ToString("O");
}

public record PublicEmailSettingsResponse(
    string FromEmail,
    string FromName,
    string SmtpHost,
    int SmtpPort,
    bool EnableSsl,
    string SmtpUsername,
    bool HasPassword,
    bool IsSmtpConfigured,
    bool RequireEmailOtp,
    bool RequireAdminApproval,
    string AdminNotificationEmail,
    string UpdatedAtUtc
);

public record UpdateEmailSettingsRequest(
    string? FromEmail,
    string? FromName,
    string? SmtpHost,
    int? SmtpPort,
    bool? EnableSsl,
    string? SmtpUsername,
    string? SmtpPassword,
    bool? RequireEmailOtp,
    bool? RequireAdminApproval,
    string? AdminNotificationEmail
);

public class PendingOtpEntry
{
    public string Email { get; set; } = string.Empty;
    public string OtpCode { get; set; } = string.Empty;
    public DateTime CreatedAtUtc { get; set; }
    public DateTime ExpiresAtUtc { get; set; }
    public int Attempts { get; set; }
}

public record OtpDispatchResult(
    bool SentViaSmtp,
    string FromEmail,
    string? SmtpError,
    string? DevOtpPreview
);

public static class EmailOtpService
{
    private static readonly string SettingsPath = Path.Combine(AppContext.BaseDirectory, "email_settings.json");
    private static readonly string OtpStorePath = Path.Combine(AppContext.BaseDirectory, "pending_otps.json");
    private static readonly object SettingsLock = new();
    private static readonly object OtpLock = new();

    public static EmailSettingsDto GetSettings()
    {
        lock (SettingsLock)
        {
            if (File.Exists(SettingsPath))
            {
                try
                {
                    var json = File.ReadAllText(SettingsPath);
                    var loaded = JsonSerializer.Deserialize<EmailSettingsDto>(json);
                    if (loaded != null) return loaded;
                }
                catch
                {
                    // Fall through to defaults
                }
            }
            return new EmailSettingsDto();
        }
    }

    public static PublicEmailSettingsResponse GetSafePublicSettings()
    {
        var s = GetSettings();
        return ToSafeResponse(s);
    }

    public static PublicEmailSettingsResponse ToSafeResponse(EmailSettingsDto s)
    {
        var hasPw = !string.IsNullOrWhiteSpace(s.SmtpPassword);
        var isConfigured = !string.IsNullOrWhiteSpace(s.SmtpHost)
            && !string.IsNullOrWhiteSpace(s.FromEmail)
            && hasPw;
        return new PublicEmailSettingsResponse(
            s.FromEmail,
            s.FromName,
            s.SmtpHost,
            s.SmtpPort > 0 ? s.SmtpPort : 587,
            s.EnableSsl,
            string.IsNullOrWhiteSpace(s.SmtpUsername) ? s.FromEmail : s.SmtpUsername,
            hasPw,
            isConfigured,
            s.RequireEmailOtp,
            s.RequireEmailOtp && s.RequireAdminApproval,
            s.AdminNotificationEmail,
            s.UpdatedAtUtc
        );
    }

    public static PublicEmailSettingsResponse SaveSettings(UpdateEmailSettingsRequest req)
    {
        lock (SettingsLock)
        {
            var current = GetSettings();
            if (!string.IsNullOrWhiteSpace(req.FromEmail))
                current.FromEmail = req.FromEmail.Trim();
            if (!string.IsNullOrWhiteSpace(req.FromName))
                current.FromName = req.FromName.Trim();
            if (req.SmtpHost != null)
                current.SmtpHost = req.SmtpHost.Trim();
            if (req.SmtpPort.HasValue && req.SmtpPort.Value > 0 && req.SmtpPort.Value <= 65535)
                current.SmtpPort = req.SmtpPort.Value;
            if (req.EnableSsl.HasValue)
                current.EnableSsl = req.EnableSsl.Value;
            if (req.SmtpUsername != null)
                current.SmtpUsername = req.SmtpUsername.Trim();

            if (!string.IsNullOrWhiteSpace(req.SmtpPassword) && req.SmtpPassword.Trim() != "********")
                current.SmtpPassword = req.SmtpPassword.Trim();

            if (req.RequireEmailOtp.HasValue)
            {
                current.RequireEmailOtp = req.RequireEmailOtp.Value;
                if (!current.RequireEmailOtp)
                    current.RequireAdminApproval = false;
            }
            if (req.RequireAdminApproval.HasValue)
                current.RequireAdminApproval = current.RequireEmailOtp && req.RequireAdminApproval.Value;
            if (!string.IsNullOrWhiteSpace(req.AdminNotificationEmail))
                current.AdminNotificationEmail = req.AdminNotificationEmail.Trim();

            current.UpdatedAtUtc = DateTime.UtcNow.ToString("O");
            File.WriteAllText(SettingsPath, JsonSerializer.Serialize(current, new JsonSerializerOptions { WriteIndented = true }));
            return ToSafeResponse(current);
        }
    }

    public static bool IsSmtpConfigured(EmailSettingsDto s) =>
        !string.IsNullOrWhiteSpace(s.SmtpHost)
        && !string.IsNullOrWhiteSpace(s.FromEmail)
        && !string.IsNullOrWhiteSpace(s.SmtpPassword);

    public static async Task<OtpDispatchResult> SendRegistrationOtpAsync(string recipientEmail, string displayName)
    {
        var emailNorm = recipientEmail.Trim().ToLowerInvariant();
        var otpCode = RandomNumberGenerator.GetInt32(100000, 1000000).ToString();

        lock (OtpLock)
        {
            var all = LoadOtpsUnsafe();
            all.RemoveAll(x => x.Email == emailNorm || x.ExpiresAtUtc < DateTime.UtcNow);
            all.Add(new PendingOtpEntry
            {
                Email = emailNorm,
                OtpCode = otpCode,
                CreatedAtUtc = DateTime.UtcNow,
                ExpiresAtUtc = DateTime.UtcNow.AddMinutes(10),
                Attempts = 0
            });
            SaveOtpsUnsafe(all);
        }

        var settings = GetSettings();
        if (!IsSmtpConfigured(settings))
        {
            Console.WriteLine($"[OTP PREVIEW - SMTP NOT CONFIGURED] Email={emailNorm} From={settings.FromEmail} OTP={otpCode}");
            return new OtpDispatchResult(false, settings.FromEmail, "SMTP server not yet configured in Admin Portal.", otpCode);
        }

        var subject = "PhoneDeAddict Clinic - Email Verification OTP";
        var htmlBody = $@"
            <div style='font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;'>
              <h2 style='color:#09234B;margin:0 0 8px;'>Email Verification Required</h2>
              <p style='color:#334155;font-size:14px;'>Hello {WebUtility.HtmlEncode(displayName)},</p>
              <p style='color:#334155;font-size:14px;'>Use the 6-digit One-Time Password (OTP) below to verify your email address for PhoneDeAddict Digital Behavioral Health Clinic:</p>
              <div style='margin:20px 0;padding:16px;background:#EAF3FC;border:1px solid #1672B9;border-radius:12px;text-align:center;'>
                <span style='font-size:28px;font-weight:800;letter-spacing:6px;color:#09234B;font-family:monospace;'>{otpCode}</span>
              </div>
              <p style='color:#64748b;font-size:12px;'>This OTP expires in 10 minutes. Sent via configured clinic email ({WebUtility.HtmlEncode(settings.FromEmail)}).</p>
            </div>";

        var (ok, err) = await SendSmtpMailAsync(settings, emailNorm, subject, htmlBody);
        return new OtpDispatchResult(ok, settings.FromEmail, err, null);
    }

    public static (bool Valid, string Error) VerifyOtp(string email, string otpCode)
    {
        var emailNorm = email.Trim().ToLowerInvariant();
        var codeTrim = otpCode.Trim();

        lock (OtpLock)
        {
            var all = LoadOtpsUnsafe();
            var entry = all.FirstOrDefault(x => x.Email == emailNorm);
            if (entry == null)
                return (false, "No active OTP found for this email. Click Resend OTP to generate a new code.");

            if (entry.ExpiresAtUtc < DateTime.UtcNow)
            {
                all.RemoveAll(x => x.Email == emailNorm);
                SaveOtpsUnsafe(all);
                return (false, "This OTP has expired. Please click Resend OTP for a fresh code.");
            }

            if (entry.Attempts >= 5)
            {
                all.RemoveAll(x => x.Email == emailNorm);
                SaveOtpsUnsafe(all);
                return (false, "Too many failed OTP attempts. Please click Resend OTP.");
            }

            if (!string.Equals(entry.OtpCode, codeTrim, StringComparison.Ordinal))
            {
                entry.Attempts += 1;
                SaveOtpsUnsafe(all);
                return (false, $"Invalid OTP code. {Math.Max(0, 5 - entry.Attempts)} attempt(s) remaining.");
            }

            all.RemoveAll(x => x.Email == emailNorm);
            SaveOtpsUnsafe(all);
            return (true, string.Empty);
        }
    }

    public static async Task SendAdminApprovalNotificationAsync(string patientEmail, string displayName, string cohort)
    {
        var settings = GetSettings();
        if (!IsSmtpConfigured(settings) || string.IsNullOrWhiteSpace(settings.AdminNotificationEmail))
            return;

        var subject = $"New Registration Awaiting Approval: {displayName}";
        var html = $@"
            <div style='font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;'>
              <h2 style='color:#09234B;'>Patient Email Verified — Action Required</h2>
              <p style='color:#334155;font-size:14px;'>A newly registered patient has verified their email OTP and is awaiting administrator approval:</p>
              <ul style='color:#1e293b;font-size:13px;'>
                <li><strong>Name:</strong> {WebUtility.HtmlEncode(displayName)}</li>
                <li><strong>Email:</strong> {WebUtility.HtmlEncode(patientEmail)}</li>
                <li><strong>Cohort:</strong> {WebUtility.HtmlEncode(cohort)}</li>
              </ul>
              <p style='color:#64748b;font-size:12px;'>Sign in to the Admin Portal &rarr; Approvals &amp; Email Config to approve or reject this account.</p>
            </div>";

        await SendSmtpMailAsync(settings, settings.AdminNotificationEmail, subject, html);
    }

    public static async Task SendAccountDecisionEmailAsync(string patientEmail, string displayName, bool approved, string? reason = null)
    {
        var settings = GetSettings();
        if (!IsSmtpConfigured(settings))
            return;

        var subject = approved
            ? "PhoneDeAddict Clinic - Your Account Has Been Approved"
            : "PhoneDeAddict Clinic - Registration Update";

        var html = approved
            ? $@"<div style='font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;'>
                <h2 style='color:#09234B;'>Account Approved &amp; Activated</h2>
                <p style='color:#334155;font-size:14px;'>Hello {WebUtility.HtmlEncode(displayName)},</p>
                <p style='color:#334155;font-size:14px;'>Your PhoneDeAddict Clinic account has been approved by our administration team. You can now sign in with your registered email and password to book consultations and access your recovery plan.</p>
              </div>"
            : $@"<div style='font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;'>
                <h2 style='color:#991b1b;'>Registration Not Approved</h2>
                <p style='color:#334155;font-size:14px;'>Hello {WebUtility.HtmlEncode(displayName)},</p>
                <p style='color:#334155;font-size:14px;'>Your registration could not be approved at this time.{(string.IsNullOrWhiteSpace(reason) ? "" : $" Reason: {WebUtility.HtmlEncode(reason)}")}</p>
              </div>";

        await SendSmtpMailAsync(settings, patientEmail, subject, html);
    }

    public static async Task<(bool Ok, string Message)> SendTestEmailAsync(string recipientEmail, UpdateEmailSettingsRequest? draftOverride = null)
    {
        var settings = GetSettings();
        if (draftOverride != null)
        {
            settings = new EmailSettingsDto
            {
                FromEmail = string.IsNullOrWhiteSpace(draftOverride.FromEmail) ? settings.FromEmail : draftOverride.FromEmail.Trim(),
                FromName = string.IsNullOrWhiteSpace(draftOverride.FromName) ? settings.FromName : draftOverride.FromName.Trim(),
                SmtpHost = draftOverride.SmtpHost != null ? draftOverride.SmtpHost.Trim() : settings.SmtpHost,
                SmtpPort = draftOverride.SmtpPort.HasValue && draftOverride.SmtpPort.Value > 0 ? draftOverride.SmtpPort.Value : settings.SmtpPort,
                EnableSsl = draftOverride.EnableSsl ?? settings.EnableSsl,
                SmtpUsername = draftOverride.SmtpUsername != null ? draftOverride.SmtpUsername.Trim() : settings.SmtpUsername,
                SmtpPassword = !string.IsNullOrWhiteSpace(draftOverride.SmtpPassword) && draftOverride.SmtpPassword.Trim() != "********"
                    ? draftOverride.SmtpPassword.Trim()
                    : settings.SmtpPassword
            };
        }

        if (!IsSmtpConfigured(settings))
            return (false, "SMTP Host, From Email, and SMTP Password / App Password are all required before sending a live email.");

        var testCode = RandomNumberGenerator.GetInt32(100000, 1000000).ToString();
        var html = $@"
            <div style='font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;'>
              <h2 style='color:#09234B;'>SMTP Configuration Test Successful</h2>
              <p style='color:#334155;font-size:14px;'>Your PhoneDeAddict Admin email configuration is working cleanly.</p>
              <p style='color:#334155;font-size:13px;'><strong>Sender Email:</strong> {WebUtility.HtmlEncode(settings.FromEmail)}</p>
              <p style='color:#334155;font-size:13px;'><strong>Sample Test OTP:</strong> <code style='font-size:16px;font-weight:bold;'>{testCode}</code></p>
            </div>";

        var (ok, err) = await SendSmtpMailAsync(settings, recipientEmail.Trim(), "PhoneDeAddict Clinic - SMTP Test Email", html);
        return ok
            ? (true, $"Test email dispatched cleanly from {settings.FromEmail} to {recipientEmail.Trim()}.")
            : (false, err ?? "SMTP delivery failed.");
    }

    private static async Task<(bool Ok, string? Error)> SendSmtpMailAsync(EmailSettingsDto s, string toEmail, string subject, string htmlBody)
    {
        try
        {
            var port = s.SmtpPort > 0 ? s.SmtpPort : 587;
            var username = string.IsNullOrWhiteSpace(s.SmtpUsername) ? s.FromEmail : s.SmtpUsername;
            var displayName = string.IsNullOrWhiteSpace(s.FromName) ? "PhoneDeAddict Clinic" : s.FromName;

            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(displayName, s.FromEmail));
            message.To.Add(MailboxAddress.Parse(toEmail));
            message.Subject = subject;
            message.Body = new BodyBuilder { HtmlBody = htmlBody }.ToMessageBody();

            var socketOptions = !s.EnableSsl
                ? SecureSocketOptions.None
                : port == 465
                    ? SecureSocketOptions.SslOnConnect
                    : SecureSocketOptions.StartTls;

            using var client = new SmtpClient { Timeout = 15000 };
            await client.ConnectAsync(s.SmtpHost, port, socketOptions);
            if (!string.IsNullOrWhiteSpace(username) && !string.IsNullOrWhiteSpace(s.SmtpPassword))
            {
                await client.AuthenticateAsync(username, s.SmtpPassword);
            }
            await client.SendAsync(message);
            await client.DisconnectAsync(true);
            return (true, null);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[EMAIL SMTP ERROR] To={toEmail} Host={s.SmtpHost}:{s.SmtpPort} Error={ex.Message}");
            return (false, ex.Message);
        }
    }

    private static List<PendingOtpEntry> LoadOtpsUnsafe()
    {
        if (!File.Exists(OtpStorePath)) return new List<PendingOtpEntry>();
        try
        {
            var json = File.ReadAllText(OtpStorePath);
            return JsonSerializer.Deserialize<List<PendingOtpEntry>>(json) ?? new List<PendingOtpEntry>();
        }
        catch
        {
            return new List<PendingOtpEntry>();
        }
    }

    private static void SaveOtpsUnsafe(List<PendingOtpEntry> list)
    {
        File.WriteAllText(OtpStorePath, JsonSerializer.Serialize(list, new JsonSerializerOptions { WriteIndented = true }));
    }
}
