using System.Text.Json;

namespace PhoneDeAddiction.WebAPI.Services;

public class SponsorScheme
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string SchemeCode { get; set; } = "";
    public string Name { get; set; } = "";
    public string Category { get; set; } = "GovtScheme"; // GovtScheme | NGOScheme | CorporateCSR | InsuranceGrant | ClinicCharity
    public string SponsorOrganization { get; set; } = "";
    public decimal PatientSubsidyPercent { get; set; } = 100m; // 100 = Free for approved patient
    public decimal SponsorPaymentPercent { get; set; } = 100m; // % of tariff reimbursed by Govt/NGO sponsor
    public decimal MaxCoverageCapInr { get; set; } = 0m; // 0 = no cap
    public decimal DoctorSharePercent { get; set; } = 65m;
    public decimal HospitalSharePercent { get; set; } = 20m;
    public decimal DiagnosticCentreSharePercent { get; set; } = 5m;
    public decimal PlatformFeePercent { get; set; } = 10m;
    public bool AppliesToConsultations { get; set; } = true;
    public bool AppliesToDiagnosticTests { get; set; } = true;
    public bool AppliesToTherapies { get; set; } = true;
    public bool IsActive { get; set; } = true;
    public string Notes { get; set; } = "";
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
}

public class PatientSchemeApproval
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid? PatientUserId { get; set; }
    public string PatientEmail { get; set; } = "";
    public string PatientName { get; set; } = "";
    public Guid SchemeId { get; set; }
    public string BeneficiaryIdNumber { get; set; } = "";
    public string ApprovalStatus { get; set; } = "Approved"; // Approved | Pending | Revoked
    public string ApprovedByEmail { get; set; } = "";
    public string Notes { get; set; } = "";
    public DateTime ApprovedAtUtc { get; set; } = DateTime.UtcNow;
}

public static class SponsorSchemeStore
{
    private static readonly object StoreLock = new();
    private static readonly string SchemesPath = Path.Combine(AppContext.BaseDirectory, "sponsor_schemes.json");
    private static readonly string ApprovalsPath = Path.Combine(AppContext.BaseDirectory, "patient_scheme_approvals.json");

    private static readonly HashSet<string> ValidCategories = new(StringComparer.OrdinalIgnoreCase)
    {
        "GovtScheme", "NGOScheme", "CorporateCSR", "InsuranceGrant", "ClinicCharity"
    };

    private static readonly HashSet<string> ValidStatuses = new(StringComparer.OrdinalIgnoreCase)
    {
        "Approved", "Pending", "Revoked"
    };

    public static List<SponsorScheme> GetAllSchemes()
    {
        lock (StoreLock)
        {
            return LoadSchemesUnlocked();
        }
    }

    public static List<SponsorScheme> GetActiveSchemes()
    {
        lock (StoreLock)
        {
            return LoadSchemesUnlocked().Where(s => s.IsActive).ToList();
        }
    }

    public static SponsorScheme? GetSchemeById(Guid id)
    {
        lock (StoreLock)
        {
            return LoadSchemesUnlocked().FirstOrDefault(s => s.Id == id);
        }
    }

    public static SponsorScheme CreateScheme(
        string schemeCode,
        string name,
        string category,
        string sponsorOrganization,
        decimal patientSubsidyPercent,
        decimal sponsorPaymentPercent,
        decimal maxCoverageCapInr,
        decimal doctorSharePercent,
        decimal hospitalSharePercent,
        decimal diagnosticCentreSharePercent,
        decimal platformFeePercent,
        bool appliesToConsultations,
        bool appliesToDiagnosticTests,
        bool appliesToTherapies,
        bool isActive,
        string? notes)
    {
        var cleanCode = (schemeCode ?? string.Empty).Trim().ToUpperInvariant();
        var cleanName = (name ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(cleanCode) || string.IsNullOrWhiteSpace(cleanName))
            throw new ArgumentException("Scheme code and name are required.");

        ValidatePercent(patientSubsidyPercent, "Patient subsidy %");
        ValidatePercent(sponsorPaymentPercent, "Sponsor payment %");
        ValidatePercent(doctorSharePercent, "Doctor share %");
        ValidatePercent(hospitalSharePercent, "Hospital share %");
        ValidatePercent(diagnosticCentreSharePercent, "Diagnostic Centre share %");
        ValidatePercent(platformFeePercent, "Platform fee %");
        if (maxCoverageCapInr < 0)
            throw new ArgumentException("Max coverage cap cannot be negative.");

        lock (StoreLock)
        {
            var list = LoadSchemesUnlocked();
            if (list.Any(s => s.SchemeCode.Equals(cleanCode, StringComparison.OrdinalIgnoreCase)))
                throw new ArgumentException($"Scheme code '{cleanCode}' already exists.");

            var scheme = new SponsorScheme
            {
                Id = Guid.NewGuid(),
                SchemeCode = cleanCode,
                Name = cleanName,
                Category = NormalizeCategory(category),
                SponsorOrganization = string.IsNullOrWhiteSpace(sponsorOrganization) ? cleanName : sponsorOrganization.Trim(),
                PatientSubsidyPercent = Math.Round(patientSubsidyPercent, 2),
                SponsorPaymentPercent = Math.Round(sponsorPaymentPercent, 2),
                MaxCoverageCapInr = Math.Round(maxCoverageCapInr, 2),
                DoctorSharePercent = Math.Round(doctorSharePercent, 2),
                HospitalSharePercent = Math.Round(hospitalSharePercent, 2),
                DiagnosticCentreSharePercent = Math.Round(diagnosticCentreSharePercent, 2),
                PlatformFeePercent = Math.Round(platformFeePercent, 2),
                AppliesToConsultations = appliesToConsultations,
                AppliesToDiagnosticTests = appliesToDiagnosticTests,
                AppliesToTherapies = appliesToTherapies,
                IsActive = isActive,
                Notes = (notes ?? string.Empty).Trim(),
                UpdatedAtUtc = DateTime.UtcNow
            };

            list.Add(scheme);
            SaveSchemesUnlocked(list);
            return scheme;
        }
    }

    public static SponsorScheme? UpdateScheme(
        Guid id,
        string schemeCode,
        string name,
        string category,
        string sponsorOrganization,
        decimal patientSubsidyPercent,
        decimal sponsorPaymentPercent,
        decimal maxCoverageCapInr,
        decimal doctorSharePercent,
        decimal hospitalSharePercent,
        decimal diagnosticCentreSharePercent,
        decimal platformFeePercent,
        bool appliesToConsultations,
        bool appliesToDiagnosticTests,
        bool appliesToTherapies,
        bool isActive,
        string? notes)
    {
        var cleanCode = (schemeCode ?? string.Empty).Trim().ToUpperInvariant();
        var cleanName = (name ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(cleanCode) || string.IsNullOrWhiteSpace(cleanName))
            throw new ArgumentException("Scheme code and name are required.");

        ValidatePercent(patientSubsidyPercent, "Patient subsidy %");
        ValidatePercent(sponsorPaymentPercent, "Sponsor payment %");
        ValidatePercent(doctorSharePercent, "Doctor share %");
        ValidatePercent(hospitalSharePercent, "Hospital share %");
        ValidatePercent(diagnosticCentreSharePercent, "Diagnostic Centre share %");
        ValidatePercent(platformFeePercent, "Platform fee %");
        if (maxCoverageCapInr < 0)
            throw new ArgumentException("Max coverage cap cannot be negative.");

        lock (StoreLock)
        {
            var list = LoadSchemesUnlocked();
            var existing = list.FirstOrDefault(s => s.Id == id);
            if (existing == null) return null;

            if (list.Any(s => s.Id != id && s.SchemeCode.Equals(cleanCode, StringComparison.OrdinalIgnoreCase)))
                throw new ArgumentException($"Another scheme already uses code '{cleanCode}'.");

            existing.SchemeCode = cleanCode;
            existing.Name = cleanName;
            existing.Category = NormalizeCategory(category);
            existing.SponsorOrganization = string.IsNullOrWhiteSpace(sponsorOrganization) ? cleanName : sponsorOrganization.Trim();
            existing.PatientSubsidyPercent = Math.Round(patientSubsidyPercent, 2);
            existing.SponsorPaymentPercent = Math.Round(sponsorPaymentPercent, 2);
            existing.MaxCoverageCapInr = Math.Round(maxCoverageCapInr, 2);
            existing.DoctorSharePercent = Math.Round(doctorSharePercent, 2);
            existing.HospitalSharePercent = Math.Round(hospitalSharePercent, 2);
            existing.DiagnosticCentreSharePercent = Math.Round(diagnosticCentreSharePercent, 2);
            existing.PlatformFeePercent = Math.Round(platformFeePercent, 2);
            existing.AppliesToConsultations = appliesToConsultations;
            existing.AppliesToDiagnosticTests = appliesToDiagnosticTests;
            existing.AppliesToTherapies = appliesToTherapies;
            existing.IsActive = isActive;
            existing.Notes = (notes ?? string.Empty).Trim();
            existing.UpdatedAtUtc = DateTime.UtcNow;

            SaveSchemesUnlocked(list);
            return existing;
        }
    }

    public static SponsorScheme? DeleteScheme(Guid id)
    {
        lock (StoreLock)
        {
            var list = LoadSchemesUnlocked();
            var existing = list.FirstOrDefault(s => s.Id == id);
            if (existing == null) return null;

            list.Remove(existing);
            SaveSchemesUnlocked(list);

            // Clean up orphaned approvals referencing this deleted scheme
            var approvals = LoadApprovalsUnlocked();
            if (approvals.RemoveAll(a => a.SchemeId == id) > 0)
                SaveApprovalsUnlocked(approvals);

            return existing;
        }
    }

    public static List<PatientSchemeApproval> GetAllApprovals()
    {
        lock (StoreLock)
        {
            return LoadApprovalsUnlocked();
        }
    }

    public static List<object> GetApprovedSchemesForPatient(Guid userId, string? email)
    {
        lock (StoreLock)
        {
            var schemes = LoadSchemesUnlocked().Where(s => s.IsActive).ToDictionary(s => s.Id);
            var approvals = LoadApprovalsUnlocked();
            var cleanEmail = (email ?? string.Empty).Trim().ToLowerInvariant();

            return approvals
                .Where(a =>
                    a.ApprovalStatus.Equals("Approved", StringComparison.OrdinalIgnoreCase) &&
                    ((userId != Guid.Empty && a.PatientUserId == userId) ||
                     (!string.IsNullOrWhiteSpace(cleanEmail) && a.PatientEmail.Equals(cleanEmail, StringComparison.OrdinalIgnoreCase))))
                .Select(a => schemes.TryGetValue(a.SchemeId, out var sc) ? new { Approval = a, Scheme = sc } : null)
                .Where(x => x != null)
                .Select(x => (object)new
                {
                    ApprovalId = x!.Approval.Id,
                    x.Approval.BeneficiaryIdNumber,
                    x.Approval.ApprovalStatus,
                    x.Approval.ApprovedAtUtc,
                    Scheme = x.Scheme
                })
                .ToList();
        }
    }

    public static PatientSchemeApproval UpsertPatientApproval(
        Guid? patientUserId,
        string patientEmail,
        string patientName,
        Guid schemeId,
        string beneficiaryIdNumber,
        string approvalStatus,
        string approvedByEmail,
        string? notes)
    {
        var cleanEmail = (patientEmail ?? string.Empty).Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(cleanEmail))
            throw new ArgumentException("Patient email is required.");

        lock (StoreLock)
        {
            var schemes = LoadSchemesUnlocked();
            if (!schemes.Any(s => s.Id == schemeId))
                throw new ArgumentException("Selected scheme does not exist.");

            var approvals = LoadApprovalsUnlocked();
            var normStatus = NormalizeStatus(approvalStatus);
            var cleanBenId = string.IsNullOrWhiteSpace(beneficiaryIdNumber)
                ? $"BEN-{Random.Shared.Next(100000, 999999)}"
                : beneficiaryIdNumber.Trim().ToUpperInvariant();

            var existing = approvals.FirstOrDefault(a =>
                a.SchemeId == schemeId &&
                ((patientUserId.HasValue && patientUserId != Guid.Empty && a.PatientUserId == patientUserId) ||
                 a.PatientEmail.Equals(cleanEmail, StringComparison.OrdinalIgnoreCase)));

            if (existing != null)
            {
                existing.PatientUserId = patientUserId ?? existing.PatientUserId;
                existing.PatientName = string.IsNullOrWhiteSpace(patientName) ? existing.PatientName : patientName.Trim();
                existing.BeneficiaryIdNumber = cleanBenId;
                existing.ApprovalStatus = normStatus;
                existing.ApprovedByEmail = approvedByEmail;
                existing.Notes = (notes ?? string.Empty).Trim();
                existing.ApprovedAtUtc = DateTime.UtcNow;
                SaveApprovalsUnlocked(approvals);
                return existing;
            }

            var created = new PatientSchemeApproval
            {
                Id = Guid.NewGuid(),
                PatientUserId = patientUserId,
                PatientEmail = cleanEmail,
                PatientName = string.IsNullOrWhiteSpace(patientName) ? cleanEmail : patientName.Trim(),
                SchemeId = schemeId,
                BeneficiaryIdNumber = cleanBenId,
                ApprovalStatus = normStatus,
                ApprovedByEmail = approvedByEmail,
                Notes = (notes ?? string.Empty).Trim(),
                ApprovedAtUtc = DateTime.UtcNow
            };
            approvals.Insert(0, created);
            SaveApprovalsUnlocked(approvals);
            return created;
        }
    }

    public static PatientSchemeApproval? UpdateApprovalStatus(Guid id, string status, string? beneficiaryIdNumber, string? notes)
    {
        lock (StoreLock)
        {
            var approvals = LoadApprovalsUnlocked();
            var existing = approvals.FirstOrDefault(a => a.Id == id);
            if (existing == null) return null;

            existing.ApprovalStatus = NormalizeStatus(status);
            if (!string.IsNullOrWhiteSpace(beneficiaryIdNumber))
                existing.BeneficiaryIdNumber = beneficiaryIdNumber.Trim().ToUpperInvariant();
            if (notes != null)
                existing.Notes = notes.Trim();
            existing.ApprovedAtUtc = DateTime.UtcNow;

            SaveApprovalsUnlocked(approvals);
            return existing;
        }
    }

    public static PatientSchemeApproval? DeleteApproval(Guid id)
    {
        lock (StoreLock)
        {
            var approvals = LoadApprovalsUnlocked();
            var existing = approvals.FirstOrDefault(a => a.Id == id);
            if (existing == null) return null;
            approvals.Remove(existing);
            SaveApprovalsUnlocked(approvals);
            return existing;
        }
    }

    private static string NormalizeCategory(string? val)
    {
        var s = (val ?? string.Empty).Trim();
        return ValidCategories.FirstOrDefault(v => v.Equals(s, StringComparison.OrdinalIgnoreCase)) ?? "GovtScheme";
    }

    private static string NormalizeStatus(string? val)
    {
        var s = (val ?? string.Empty).Trim();
        return ValidStatuses.FirstOrDefault(v => v.Equals(s, StringComparison.OrdinalIgnoreCase)) ?? "Approved";
    }

    private static void ValidatePercent(decimal value, string field)
    {
        if (value < 0 || value > 100)
            throw new ArgumentException($"{field} must be between 0 and 100.");
    }

    private static List<SponsorScheme> LoadSchemesUnlocked()
    {
        try
        {
            if (File.Exists(SchemesPath))
            {
                var json = File.ReadAllText(SchemesPath);
                var data = JsonSerializer.Deserialize<List<SponsorScheme>>(json, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });
                if (data != null && data.Count > 0)
                    return data;
            }
        }
        catch { }

        var seeded = GetDefaultSchemes();
        SaveSchemesUnlocked(seeded);
        return seeded;
    }

    private static void SaveSchemesUnlocked(List<SponsorScheme> list)
    {
        File.WriteAllText(SchemesPath, JsonSerializer.Serialize(list, new JsonSerializerOptions { WriteIndented = true }));
    }

    private static List<PatientSchemeApproval> LoadApprovalsUnlocked()
    {
        try
        {
            if (File.Exists(ApprovalsPath))
            {
                var json = File.ReadAllText(ApprovalsPath);
                var data = JsonSerializer.Deserialize<List<PatientSchemeApproval>>(json, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });
                if (data != null)
                    return data;
            }
        }
        catch { }

        return new List<PatientSchemeApproval>();
    }

    private static void SaveApprovalsUnlocked(List<PatientSchemeApproval> list)
    {
        File.WriteAllText(ApprovalsPath, JsonSerializer.Serialize(list, new JsonSerializerOptions { WriteIndented = true }));
    }

    private static List<SponsorScheme> GetDefaultSchemes()
    {
        var now = DateTime.UtcNow;
        return new List<SponsorScheme>
        {
            new()
            {
                Id = Guid.Parse("22222222-2222-2222-2222-222222222201"),
                SchemeCode = "GOVT-TELEMANAS-100",
                Name = "Govt Tele-MANAS / State Mental Health Free Scheme",
                Category = "GovtScheme",
                SponsorOrganization = "Ministry of Health & Family Welfare (Tele-MANAS)",
                PatientSubsidyPercent = 100m,
                SponsorPaymentPercent = 85m,
                MaxCoverageCapInr = 2500m,
                DoctorSharePercent = 65m,
                HospitalSharePercent = 20m,
                DiagnosticCentreSharePercent = 5m,
                PlatformFeePercent = 10m,
                AppliesToConsultations = true,
                AppliesToDiagnosticTests = true,
                AppliesToTherapies = true,
                IsActive = true,
                Notes = "100% Free for Govt-approved beneficiaries; State Health Authority reimburses 85% of tariff settled across Doctor (65%), Hospital (20%), Diagnostic Centres (5%), and Platform Fee (10%).",
                UpdatedAtUtc = now
            },
            new()
            {
                Id = Guid.Parse("22222222-2222-2222-2222-222222222202"),
                SchemeCode = "NGO-CARE-100",
                Name = "NGO Care Fund 100% Free Detox Scheme",
                Category = "NGOScheme",
                SponsorOrganization = "Digital Wellness & Behavioral Health Trust (80G)",
                PatientSubsidyPercent = 100m,
                SponsorPaymentPercent = 100m,
                MaxCoverageCapInr = 0m,
                DoctorSharePercent = 60m,
                HospitalSharePercent = 20m,
                DiagnosticCentreSharePercent = 10m,
                PlatformFeePercent = 10m,
                AppliesToConsultations = true,
                AppliesToDiagnosticTests = true,
                AppliesToTherapies = true,
                IsActive = true,
                Notes = "100% Free for underprivileged students & NGO-approved families; NGO Trust settles 100% tariff split Doctor (60%), Hospital (20%), Diagnostic Centres (10%), Platform Fee (10%).",
                UpdatedAtUtc = now
            },
            new()
            {
                Id = Guid.Parse("22222222-2222-2222-2222-222222222203"),
                SchemeCode = "GOVT-PMJAY-80",
                Name = "Govt PM-JAY Behavioral Health 80% Subsidy Scheme",
                Category = "GovtScheme",
                SponsorOrganization = "National Health Authority (AB-PMJAY)",
                PatientSubsidyPercent = 80m,
                SponsorPaymentPercent = 80m,
                MaxCoverageCapInr = 3000m,
                DoctorSharePercent = 65m,
                HospitalSharePercent = 20m,
                DiagnosticCentreSharePercent = 5m,
                PlatformFeePercent = 10m,
                AppliesToConsultations = true,
                AppliesToDiagnosticTests = true,
                AppliesToTherapies = false,
                IsActive = true,
                Notes = "Patient pays only 20% co-pay; AB-PMJAY reimburses 80% up to ₹3,000 per episode.",
                UpdatedAtUtc = now
            }
        };
    }
}
