using System.Text.Json;

namespace PhoneDeAddiction.WebAPI.Services;

public class LabParameterDefinition
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string ParameterCode { get; set; } = "";
    public string ParameterName { get; set; } = "";
    public string ResultType { get; set; } = "NumericRange"; // NumericRange | Qualitative
    public string Unit { get; set; } = "";
    public decimal? NormalMin { get; set; }
    public decimal? NormalMax { get; set; }
    public string ExpectedNegativeValue { get; set; } = "Negative";
    public decimal? CriticalLow { get; set; }
    public decimal? CriticalHigh { get; set; }
    public string DisplayNote { get; set; } = "";
}

public class MedicalLabTestDefinition
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string TestCode { get; set; } = "";
    public string Name { get; set; } = "";
    public string Department { get; set; } = "Biochemistry";
    public string SampleType { get; set; } = "Serum";
    public string TurnaroundTime { get; set; } = "Same Day (6 Hours)";
    public string Description { get; set; } = "";
    public decimal PriceInr { get; set; } = 500m;
    public decimal DoctorSharePercent { get; set; } = 15m;
    public decimal ClinicLabSharePercent { get; set; } = 55m;
    public decimal HospitalSharePercent { get; set; } = 20m;
    public decimal PlatformFeePercent { get; set; } = 10m;
    public bool IsActive { get; set; } = true;
    public List<LabParameterDefinition> Parameters { get; set; } = new();
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
}

public class LabOrderParameterResult
{
    public string ParameterId { get; set; } = "";
    public string ParameterCode { get; set; } = "";
    public string ParameterName { get; set; } = "";
    public string ResultType { get; set; } = "NumericRange";
    public string Unit { get; set; } = "";
    public decimal? NormalMin { get; set; }
    public decimal? NormalMax { get; set; }
    public string ExpectedNegativeValue { get; set; } = "Negative";
    public decimal? CriticalLow { get; set; }
    public decimal? CriticalHigh { get; set; }
    public decimal? ObservedValue { get; set; }
    public string ObservedText { get; set; } = "";
    public string Flag { get; set; } = "Pending"; // Normal | Negative | Low | High | Positive | Critical | Pending
}

public class LabTestOrderRecord
{
    public string Id { get; set; } = "";
    public string ConsultationId { get; set; } = "";
    public string PatientUserId { get; set; } = "";
    public string PatientName { get; set; } = "";
    public string PatientId { get; set; } = "";
    public string PatientEmail { get; set; } = "";
    public int PatientAge { get; set; } = 28;
    public string PatientGender { get; set; } = "Adult";
    public string LabTestId { get; set; } = "";
    public string TestCode { get; set; } = "";
    public string TestName { get; set; } = "";
    public string Department { get; set; } = "";
    public string SampleType { get; set; } = "";
    public string TurnaroundTime { get; set; } = "";
    public decimal PriceInr { get; set; }
    public decimal DoctorSharePercent { get; set; }
    public decimal ClinicLabSharePercent { get; set; }
    public decimal HospitalSharePercent { get; set; }
    public decimal PlatformFeePercent { get; set; }
    public string OrderedByDoctorUserId { get; set; } = "";
    public string OrderedByDoctorName { get; set; } = "";
    public string OrderedByDoctorSpecialty { get; set; } = "";
    public string OrderedAt { get; set; } = "";
    public string? ClinicalNotes { get; set; }
    public string Status { get; set; } = "Pending"; // Pending | Sample Collected | In Processing | Completed
    public string? SpecimenBarcode { get; set; }
    public string? CollectedAt { get; set; }
    public string? ProcessedByLabName { get; set; }
    public string? CompletedAt { get; set; }
    public string? LabReportNumber { get; set; }
    public string? OverallSummaryFlag { get; set; }
    public string? PathologistImpression { get; set; }
    public List<LabOrderParameterResult> Results { get; set; } = new();
}

public static class MedicalLabTestStore
{
    private static readonly object StoreLock = new();
    private static readonly string StorePath = Path.Combine(AppContext.BaseDirectory, "medical_lab_tests.json");
    private static readonly string OrdersPath = Path.Combine(AppContext.BaseDirectory, "lab_test_orders.json");

    public static List<MedicalLabTestDefinition> GetAll()
    {
        lock (StoreLock)
        {
            return LoadUnlocked();
        }
    }

    public static List<MedicalLabTestDefinition> GetActive()
    {
        lock (StoreLock)
        {
            return LoadUnlocked().Where(t => t.IsActive).ToList();
        }
    }

    public static MedicalLabTestDefinition Create(MedicalLabTestDefinition input)
    {
        ValidateTest(input);
        var cleanCode = input.TestCode.Trim().ToUpperInvariant();

        lock (StoreLock)
        {
            var list = LoadUnlocked();
            if (list.Any(t => t.TestCode.Equals(cleanCode, StringComparison.OrdinalIgnoreCase)))
                throw new ArgumentException($"Clinical lab test code '{cleanCode}' already exists.");

            var created = NormalizeTest(input, Guid.NewGuid());
            list.Add(created);
            SaveUnlocked(list);
            return created;
        }
    }

    public static MedicalLabTestDefinition? Update(Guid id, MedicalLabTestDefinition input)
    {
        ValidateTest(input);
        var cleanCode = input.TestCode.Trim().ToUpperInvariant();

        lock (StoreLock)
        {
            var list = LoadUnlocked();
            var idx = list.FindIndex(t => t.Id == id);
            if (idx < 0) return null;

            if (list.Any(t => t.Id != id && t.TestCode.Equals(cleanCode, StringComparison.OrdinalIgnoreCase)))
                throw new ArgumentException($"Another lab test already uses code '{cleanCode}'.");

            var updated = NormalizeTest(input, id);
            list[idx] = updated;
            SaveUnlocked(list);
            return updated;
        }
    }

    public static MedicalLabTestDefinition? Delete(Guid id)
    {
        lock (StoreLock)
        {
            var list = LoadUnlocked();
            var existing = list.FirstOrDefault(t => t.Id == id);
            if (existing == null) return null;
            list.Remove(existing);
            SaveUnlocked(list);
            return existing;
        }
    }

    private static void ValidateTest(MedicalLabTestDefinition input)
    {
        if (string.IsNullOrWhiteSpace(input.TestCode) || string.IsNullOrWhiteSpace(input.Name))
            throw new ArgumentException("Test code and test name are required.");
        if (input.PriceInr < 0)
            throw new ArgumentException("Price (INR) cannot be negative.");
        ValidatePercent(input.DoctorSharePercent, "Doctor share %");
        ValidatePercent(input.ClinicLabSharePercent, "Clinic / Lab share %");
        ValidatePercent(input.HospitalSharePercent, "Hospital share %");
        ValidatePercent(input.PlatformFeePercent, "Platform fee %");
        if (input.Parameters == null || input.Parameters.Count == 0)
            throw new ArgumentException("At least one parameter/reference range is required.");
    }

    private static void ValidatePercent(decimal val, string label)
    {
        if (val < 0 || val > 100)
            throw new ArgumentException($"{label} must be between 0 and 100.");
    }

    private static MedicalLabTestDefinition NormalizeTest(MedicalLabTestDefinition input, Guid id)
    {
        return new MedicalLabTestDefinition
        {
            Id = id,
            TestCode = input.TestCode.Trim().ToUpperInvariant(),
            Name = input.Name.Trim(),
            Department = string.IsNullOrWhiteSpace(input.Department) ? "Biochemistry" : input.Department.Trim(),
            SampleType = string.IsNullOrWhiteSpace(input.SampleType) ? "Serum" : input.SampleType.Trim(),
            TurnaroundTime = string.IsNullOrWhiteSpace(input.TurnaroundTime) ? "Same Day (6 Hours)" : input.TurnaroundTime.Trim(),
            Description = (input.Description ?? string.Empty).Trim(),
            PriceInr = Math.Round(input.PriceInr, 2),
            DoctorSharePercent = Math.Round(input.DoctorSharePercent, 2),
            ClinicLabSharePercent = Math.Round(input.ClinicLabSharePercent, 2),
            HospitalSharePercent = Math.Round(input.HospitalSharePercent, 2),
            PlatformFeePercent = Math.Round(input.PlatformFeePercent, 2),
            IsActive = input.IsActive,
            UpdatedAtUtc = DateTime.UtcNow,
            Parameters = input.Parameters.Select((p, idx) => new LabParameterDefinition
            {
                Id = p.Id == Guid.Empty ? Guid.NewGuid() : p.Id,
                ParameterCode = string.IsNullOrWhiteSpace(p.ParameterCode)
                    ? $"PRM_{idx + 1}"
                    : p.ParameterCode.Trim().ToUpperInvariant(),
                ParameterName = p.ParameterName.Trim(),
                ResultType = string.Equals(p.ResultType, "Qualitative", StringComparison.OrdinalIgnoreCase)
                    ? "Qualitative"
                    : "NumericRange",
                Unit = (p.Unit ?? string.Empty).Trim(),
                NormalMin = p.NormalMin,
                NormalMax = p.NormalMax,
                ExpectedNegativeValue = string.IsNullOrWhiteSpace(p.ExpectedNegativeValue)
                    ? "Negative"
                    : p.ExpectedNegativeValue.Trim(),
                CriticalLow = p.CriticalLow,
                CriticalHigh = p.CriticalHigh,
                DisplayNote = (p.DisplayNote ?? string.Empty).Trim()
            }).ToList()
        };
    }

    private static List<MedicalLabTestDefinition> LoadUnlocked()
    {
        try
        {
            if (File.Exists(StorePath))
            {
                var json = File.ReadAllText(StorePath);
                var data = JsonSerializer.Deserialize<List<MedicalLabTestDefinition>>(json, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });
                if (data != null && data.Count > 0)
                    return data;
            }
        }
        catch { }

        var seeded = GetDefaultDemoTests();
        SaveUnlocked(seeded);
        return seeded;
    }

    private static void SaveUnlocked(List<MedicalLabTestDefinition> list)
    {
        File.WriteAllText(StorePath, JsonSerializer.Serialize(list, new JsonSerializerOptions { WriteIndented = true }));
    }

    private static List<MedicalLabTestDefinition> GetDefaultDemoTests()
    {
        var now = DateTime.UtcNow;
        return new List<MedicalLabTestDefinition>
        {
            new()
            {
                Id = Guid.Parse("33333333-3333-3333-3333-333333333301"),
                TestCode = "LAB-CBC-01",
                Name = "Complete Blood Count (CBC)",
                Department = "Hematology",
                SampleType = "Whole Blood (EDTA)",
                TurnaroundTime = "4 Hours",
                Description = "Baseline hematological profile evaluating anemia, fatigue, and somatic overlap with chronic screen sleep deprivation.",
                PriceInr = 450m,
                DoctorSharePercent = 15m,
                ClinicLabSharePercent = 55m,
                HospitalSharePercent = 20m,
                PlatformFeePercent = 10m,
                IsActive = true,
                UpdatedAtUtc = now,
                Parameters = new()
                {
                    new() { ParameterCode = "HB", ParameterName = "Hemoglobin (Hb)", ResultType = "NumericRange", Unit = "g/dL", NormalMin = 12.5m, NormalMax = 17.0m, CriticalLow = 7.0m, CriticalHigh = 20.0m, DisplayNote = "Adult combined clinical reference" },
                    new() { ParameterCode = "WBC", ParameterName = "Total Leukocyte (WBC) Count", ResultType = "NumericRange", Unit = "/µL", NormalMin = 4000m, NormalMax = 11000m, CriticalLow = 2000m, CriticalHigh = 25000m },
                    new() { ParameterCode = "PLT", ParameterName = "Platelet Count", ResultType = "NumericRange", Unit = "/µL", NormalMin = 150000m, NormalMax = 450000m, CriticalLow = 50000m }
                }
            },
            new()
            {
                Id = Guid.Parse("33333333-3333-3333-3333-333333333302"),
                TestCode = "LAB-VITD-02",
                Name = "25-OH Vitamin D & Vitamin B12 Panel",
                Department = "Biochemistry",
                SampleType = "Serum (Fasting Preferred)",
                TurnaroundTime = "Same Day (8 Hours)",
                Description = "Neuro-nutritional screen for lethargy, low mood, cognitive fog, and indoor screen-bound lifestyle deficiency.",
                PriceInr = 1200m,
                DoctorSharePercent = 15m,
                ClinicLabSharePercent = 55m,
                HospitalSharePercent = 20m,
                PlatformFeePercent = 10m,
                IsActive = true,
                UpdatedAtUtc = now,
                Parameters = new()
                {
                    new() { ParameterCode = "VITD", ParameterName = "25-Hydroxy Vitamin D", ResultType = "NumericRange", Unit = "ng/mL", NormalMin = 30.0m, NormalMax = 100.0m, CriticalLow = 10.0m, DisplayNote = "< 20 deficient, 20-29 insufficient" },
                    new() { ParameterCode = "B12", ParameterName = "Serum Vitamin B12", ResultType = "NumericRange", Unit = "pg/mL", NormalMin = 211.0m, NormalMax = 911.0m, CriticalLow = 120.0m }
                }
            },
            new()
            {
                Id = Guid.Parse("33333333-3333-3333-3333-333333333303"),
                TestCode = "LAB-TSH-03",
                Name = "Thyroid Profile (TSH & Free T4)",
                Department = "Endocrinology",
                SampleType = "Serum",
                TurnaroundTime = "6 Hours",
                Description = "Rules out hypothyroidism/hyperthyroidism mimicking anxiety, restlessness, insomnia, or depressive exhaustion.",
                PriceInr = 650m,
                DoctorSharePercent = 15m,
                ClinicLabSharePercent = 55m,
                HospitalSharePercent = 20m,
                PlatformFeePercent = 10m,
                IsActive = true,
                UpdatedAtUtc = now,
                Parameters = new()
                {
                    new() { ParameterCode = "TSH", ParameterName = "TSH (Ultrasensitive)", ResultType = "NumericRange", Unit = "mIU/L", NormalMin = 0.40m, NormalMax = 4.20m, CriticalHigh = 20.0m },
                    new() { ParameterCode = "FT4", ParameterName = "Free Thyroxine (FT4)", ResultType = "NumericRange", Unit = "ng/dL", NormalMin = 0.80m, NormalMax = 1.80m }
                }
            },
            new()
            {
                Id = Guid.Parse("33333333-3333-3333-3333-333333333304"),
                TestCode = "LAB-CORT-04",
                Name = "Morning Serum Cortisol (8 AM Stress Axis)",
                Department = "Endocrinology",
                SampleType = "Serum (8:00 AM Draw)",
                TurnaroundTime = "Next Morning",
                Description = "Measures HPA-axis dysregulation caused by chronic nocturnal blue-light exposure and dopamine hyper-stimulation.",
                PriceInr = 800m,
                DoctorSharePercent = 20m,
                ClinicLabSharePercent = 50m,
                HospitalSharePercent = 20m,
                PlatformFeePercent = 10m,
                IsActive = true,
                UpdatedAtUtc = now,
                Parameters = new()
                {
                    new() { ParameterCode = "CORT_AM", ParameterName = "Serum Cortisol (8 AM)", ResultType = "NumericRange", Unit = "µg/dL", NormalMin = 6.2m, NormalMax = 19.4m, CriticalLow = 2.0m, CriticalHigh = 35.0m }
                }
            },
            new()
            {
                Id = Guid.Parse("33333333-3333-3333-3333-333333333305"),
                TestCode = "LAB-LFT-05",
                Name = "Liver Function Test (LFT — Rx Safety Baseline)",
                Department = "Biochemistry",
                SampleType = "Serum",
                TurnaroundTime = "6 Hours",
                Description = "Pre-medication hepatic safety clearance prior to initiating psychiatric or sleep pharmacotherapy.",
                PriceInr = 750m,
                DoctorSharePercent = 15m,
                ClinicLabSharePercent = 55m,
                HospitalSharePercent = 20m,
                PlatformFeePercent = 10m,
                IsActive = true,
                UpdatedAtUtc = now,
                Parameters = new()
                {
                    new() { ParameterCode = "SGOT", ParameterName = "SGOT / AST", ResultType = "NumericRange", Unit = "U/L", NormalMin = 5m, NormalMax = 40m, CriticalHigh = 200m },
                    new() { ParameterCode = "SGPT", ParameterName = "SGPT / ALT", ResultType = "NumericRange", Unit = "U/L", NormalMin = 7m, NormalMax = 56m, CriticalHigh = 200m },
                    new() { ParameterCode = "TBIL", ParameterName = "Total Bilirubin", ResultType = "NumericRange", Unit = "mg/dL", NormalMin = 0.2m, NormalMax = 1.2m, CriticalHigh = 5.0m }
                }
            },
            new()
            {
                Id = Guid.Parse("33333333-3333-3333-3333-333333333306"),
                TestCode = "LAB-UTOX-06",
                Name = "Urine Toxicology & Nicotine Co-Dependency Screen",
                Department = "Toxicology",
                SampleType = "Spot Urine Sample",
                TurnaroundTime = "2 Hours (Rapid CLIA)",
                Description = "Qualitative toxicology screen ruling out co-occurring stimulant, nicotine/vape, sedative, or cannabis misuse.",
                PriceInr = 950m,
                DoctorSharePercent = 15m,
                ClinicLabSharePercent = 55m,
                HospitalSharePercent = 20m,
                PlatformFeePercent = 10m,
                IsActive = true,
                UpdatedAtUtc = now,
                Parameters = new()
                {
                    new() { ParameterCode = "COT", ParameterName = "Nicotine / Cotinine Screen", ResultType = "Qualitative", Unit = "Qualitative", ExpectedNegativeValue = "Negative" },
                    new() { ParameterCode = "AMP", ParameterName = "Amphetamines / Stimulants", ResultType = "Qualitative", Unit = "Qualitative", ExpectedNegativeValue = "Negative" },
                    new() { ParameterCode = "THC", ParameterName = "Cannabinoids (THC)", ResultType = "Qualitative", Unit = "Qualitative", ExpectedNegativeValue = "Negative" },
                    new() { ParameterCode = "BZO", ParameterName = "Benzodiazepines", ResultType = "Qualitative", Unit = "Qualitative", ExpectedNegativeValue = "Negative" }
                }
            },
            new()
            {
                Id = Guid.Parse("33333333-3333-3333-3333-333333333307"),
                TestCode = "LAB-CRP-07",
                Name = "hs-CRP & HbA1c Metabolic Risk Panel",
                Department = "Biochemistry",
                SampleType = "Whole Blood + Serum",
                TurnaroundTime = "Same Day",
                Description = "Evaluates sedentary screen-addiction inflammation (hs-CRP) and glycemic variability (HbA1c).",
                PriceInr = 900m,
                DoctorSharePercent = 15m,
                ClinicLabSharePercent = 55m,
                HospitalSharePercent = 20m,
                PlatformFeePercent = 10m,
                IsActive = true,
                UpdatedAtUtc = now,
                Parameters = new()
                {
                    new() { ParameterCode = "HSCRP", ParameterName = "High-Sensitivity CRP", ResultType = "NumericRange", Unit = "mg/L", NormalMin = 0.0m, NormalMax = 3.0m, CriticalHigh = 10.0m },
                    new() { ParameterCode = "HBA1C", ParameterName = "Glycated Hemoglobin (HbA1c)", ResultType = "NumericRange", Unit = "%", NormalMin = 4.0m, NormalMax = 5.6m, DisplayNote = "5.7-6.4% pre-diabetic" }
                }
            }
        };
    }

    // ──────────────────────────────────────────────────────────────────────────
    // CLINICAL LABORATORY TEST ORDERS & RESULTS WORKFLOW (Server-Persisted)
    // ──────────────────────────────────────────────────────────────────────────

    public static List<LabTestOrderRecord> GetAllOrders()
    {
        lock (StoreLock)
        {
            return LoadOrdersUnlocked();
        }
    }

    public static List<LabTestOrderRecord> CreateOrders(List<LabTestOrderRecord> incoming)
    {
        if (incoming == null || incoming.Count == 0) return new();

        lock (StoreLock)
        {
            var orders = LoadOrdersUnlocked();
            var created = new List<LabTestOrderRecord>();
            foreach (var item in incoming)
            {
                if (string.IsNullOrWhiteSpace(item.ConsultationId) || string.IsNullOrWhiteSpace(item.TestCode))
                    continue;
                if (orders.Any(o =>
                    o.ConsultationId.Equals(item.ConsultationId, StringComparison.OrdinalIgnoreCase) &&
                    o.TestCode.Equals(item.TestCode, StringComparison.OrdinalIgnoreCase)))
                    continue;

                if (string.IsNullOrWhiteSpace(item.Id))
                    item.Id = $"lab-{item.ConsultationId}-{item.TestCode}-{Guid.NewGuid().ToString("N")[..8]}";
                if (string.IsNullOrWhiteSpace(item.OrderedAt))
                    item.OrderedAt = DateTime.UtcNow.ToString("o");
                if (string.IsNullOrWhiteSpace(item.Status))
                    item.Status = "Pending";

                orders.Insert(0, item);
                created.Add(item);
            }
            SaveOrdersUnlocked(orders);
            return created;
        }
    }

    public static LabTestOrderRecord? UpdateOrderStatus(string id, string nextStatus, string? specimenBarcode, string? labTechName)
    {
        lock (StoreLock)
        {
            var orders = LoadOrdersUnlocked();
            var existing = orders.FirstOrDefault(o => o.Id == id);
            if (existing == null) return null;

            existing.Status = string.IsNullOrWhiteSpace(nextStatus) ? "Sample Collected" : nextStatus.Trim();
            if (!string.IsNullOrWhiteSpace(specimenBarcode))
                existing.SpecimenBarcode = specimenBarcode.Trim().ToUpperInvariant();
            else if (string.IsNullOrWhiteSpace(existing.SpecimenBarcode))
                existing.SpecimenBarcode = $"SPEC-{Random.Shared.Next(100000, 999999)}";

            if (string.IsNullOrWhiteSpace(existing.CollectedAt))
                existing.CollectedAt = DateTime.UtcNow.ToString("o");
            if (!string.IsNullOrWhiteSpace(labTechName))
                existing.ProcessedByLabName = labTechName.Trim();

            SaveOrdersUnlocked(orders);
            return existing;
        }
    }

    public static LabTestOrderRecord? RecordOrderResults(
        string id,
        List<LabOrderParameterResult> incomingResults,
        string? impression,
        string? specimenBarcode,
        string? labTechName)
    {
        lock (StoreLock)
        {
            var orders = LoadOrdersUnlocked();
            var existing = orders.FirstOrDefault(o => o.Id == id);
            if (existing == null) return null;

            foreach (var r in existing.Results)
            {
                var entry = incomingResults.FirstOrDefault(x =>
                    (!string.IsNullOrWhiteSpace(x.ParameterId) && x.ParameterId == r.ParameterId) ||
                    (!string.IsNullOrWhiteSpace(x.ParameterCode) && x.ParameterCode.Equals(r.ParameterCode, StringComparison.OrdinalIgnoreCase)));
                if (entry != null)
                {
                    r.ObservedValue = entry.ObservedValue;
                    r.ObservedText = entry.ObservedText ?? string.Empty;
                }
                r.Flag = EvaluateFlag(r);
            }

            var hasCritical = existing.Results.Any(r => r.Flag == "Critical");
            var hasAbnormal = existing.Results.Any(r => r.Flag == "Low" || r.Flag == "High" || r.Flag == "Positive");
            existing.OverallSummaryFlag = hasCritical
                ? "Critical Alert"
                : hasAbnormal
                ? "Abnormal / Review Required"
                : "Normal / Negative";

            existing.Status = "Completed";
            existing.CompletedAt = DateTime.UtcNow.ToString("o");
            if (string.IsNullOrWhiteSpace(existing.CollectedAt))
                existing.CollectedAt = existing.CompletedAt;
            if (string.IsNullOrWhiteSpace(existing.SpecimenBarcode))
                existing.SpecimenBarcode = string.IsNullOrWhiteSpace(specimenBarcode)
                    ? $"SPEC-{Random.Shared.Next(100000, 999999)}"
                    : specimenBarcode.Trim().ToUpperInvariant();
            if (string.IsNullOrWhiteSpace(existing.LabReportNumber))
                existing.LabReportNumber = $"LAB-RPT-2026-{Random.Shared.Next(1000, 9999)}";
            if (!string.IsNullOrWhiteSpace(impression))
                existing.PathologistImpression = impression.Trim();
            if (!string.IsNullOrWhiteSpace(labTechName))
                existing.ProcessedByLabName = labTechName.Trim();

            SaveOrdersUnlocked(orders);
            return existing;
        }
    }

    public static bool DeleteOrder(string id)
    {
        lock (StoreLock)
        {
            var orders = LoadOrdersUnlocked();
            var removed = orders.RemoveAll(o => o.Id == id);
            if (removed == 0) return false;
            SaveOrdersUnlocked(orders);
            return true;
        }
    }

    private static string EvaluateFlag(LabOrderParameterResult r)
    {
        if (string.Equals(r.ResultType, "Qualitative", StringComparison.OrdinalIgnoreCase))
        {
            var txt = (r.ObservedText ?? string.Empty).Trim();
            if (string.IsNullOrWhiteSpace(txt)) return "Pending";
            var expected = (r.ExpectedNegativeValue ?? "Negative").Trim();
            return txt.Equals(expected, StringComparison.OrdinalIgnoreCase) ||
                   txt.Equals("Negative", StringComparison.OrdinalIgnoreCase) ||
                   txt.Equals("Normal", StringComparison.OrdinalIgnoreCase) ||
                   txt.Equals("Non-Reactive", StringComparison.OrdinalIgnoreCase)
                ? "Negative"
                : "Positive";
        }

        if (!r.ObservedValue.HasValue) return "Pending";
        var v = r.ObservedValue.Value;
        if (r.CriticalLow.HasValue && v < r.CriticalLow.Value) return "Critical";
        if (r.CriticalHigh.HasValue && v > r.CriticalHigh.Value) return "Critical";
        if (r.NormalMin.HasValue && v < r.NormalMin.Value) return "Low";
        if (r.NormalMax.HasValue && v > r.NormalMax.Value) return "High";
        return "Normal";
    }

    private static List<LabTestOrderRecord> LoadOrdersUnlocked()
    {
        try
        {
            if (File.Exists(OrdersPath))
            {
                var json = File.ReadAllText(OrdersPath);
                var data = JsonSerializer.Deserialize<List<LabTestOrderRecord>>(json, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });
                if (data != null && data.Count > 0)
                    return data;
            }
        }
        catch { }

        var seeded = GetDefaultSeededOrders();
        SaveOrdersUnlocked(seeded);
        return seeded;
    }

    private static void SaveOrdersUnlocked(List<LabTestOrderRecord> orders)
    {
        File.WriteAllText(OrdersPath, JsonSerializer.Serialize(orders, new JsonSerializerOptions { WriteIndented = true }));
    }

    private static List<LabTestOrderRecord> GetDefaultSeededOrders()
    {
        var now = DateTime.UtcNow.ToString("o");
        return new List<LabTestOrderRecord>
        {
            new()
            {
                Id = "lab-aditya-vitd",
                ConsultationId = "CONS-2026-881",
                PatientUserId = "seed-adult-aditya",
                PatientName = "Aditya Verma",
                PatientId = "PAT-48201",
                PatientEmail = "adult@example.com",
                PatientAge = 24,
                PatientGender = "Male",
                LabTestId = "33333333-3333-3333-3333-333333333302",
                TestCode = "LAB-VITD-02",
                TestName = "25-OH Vitamin D & Vitamin B12 Panel",
                Department = "Biochemistry",
                SampleType = "Serum (Fasting Preferred)",
                TurnaroundTime = "Same Day (8 Hours)",
                PriceInr = 1200m,
                DoctorSharePercent = 15m,
                ClinicLabSharePercent = 55m,
                HospitalSharePercent = 20m,
                PlatformFeePercent = 10m,
                OrderedByDoctorName = "Dr. Ananya Sharma",
                OrderedByDoctorSpecialty = "Clinical Psychologist & Tele-Psychiatry",
                OrderedAt = "2026-11-28T10:50:00Z",
                ClinicalNotes = "Rule out nutritional deficiency contributing to morning cognitive fog & sleep fatigue.",
                Status = "Completed",
                SpecimenBarcode = "SPEC-881204",
                CollectedAt = "2026-11-28T12:15:00Z",
                ProcessedByLabName = "Clinical Lab Technician",
                CompletedAt = "2026-11-28T16:15:00Z",
                LabReportNumber = "LAB-RPT-2026-8811",
                OverallSummaryFlag = "Abnormal / Review Required",
                PathologistImpression = "Vitamin D insufficient (18.4 ng/mL, low vs 30-100 ng/mL range); Vitamin B12 within normal reference interval.",
                Results = new()
                {
                    new() { ParameterId = "p-vitd", ParameterCode = "VITD", ParameterName = "25-Hydroxy Vitamin D", ResultType = "NumericRange", Unit = "ng/mL", NormalMin = 30m, NormalMax = 100m, CriticalLow = 10m, ObservedValue = 18.4m, Flag = "Low" },
                    new() { ParameterId = "p-b12", ParameterCode = "B12", ParameterName = "Serum Vitamin B12", ResultType = "NumericRange", Unit = "pg/mL", NormalMin = 211m, NormalMax = 911m, CriticalLow = 120m, ObservedValue = 412m, Flag = "Normal" }
                }
            },
            new()
            {
                Id = "lab-aditya-utox",
                ConsultationId = "CONS-2026-881",
                PatientUserId = "seed-adult-aditya",
                PatientName = "Aditya Verma",
                PatientId = "PAT-48201",
                PatientEmail = "adult@example.com",
                PatientAge = 24,
                PatientGender = "Male",
                LabTestId = "33333333-3333-3333-3333-333333333306",
                TestCode = "LAB-UTOX-06",
                TestName = "Urine Toxicology & Nicotine Co-Dependency Screen",
                Department = "Toxicology",
                SampleType = "Spot Urine Sample",
                TurnaroundTime = "2 Hours (Rapid CLIA)",
                PriceInr = 950m,
                DoctorSharePercent = 15m,
                ClinicLabSharePercent = 55m,
                HospitalSharePercent = 20m,
                PlatformFeePercent = 10m,
                OrderedByDoctorName = "Dr. Ananya Sharma",
                OrderedByDoctorSpecialty = "Clinical Psychologist & Tele-Psychiatry",
                OrderedAt = "2026-11-28T10:50:00Z",
                ClinicalNotes = "Baseline substance exclusion screen.",
                Status = "Completed",
                SpecimenBarcode = "SPEC-881205",
                CollectedAt = "2026-11-28T11:30:00Z",
                ProcessedByLabName = "Clinical Lab Technician",
                CompletedAt = "2026-11-28T13:10:00Z",
                LabReportNumber = "LAB-RPT-2026-8812",
                OverallSummaryFlag = "Normal / Negative",
                PathologistImpression = "All screened nicotine, stimulant, cannabinoid, and benzodiazepine analytes are Negative.",
                Results = new()
                {
                    new() { ParameterId = "p-cot", ParameterCode = "COT", ParameterName = "Nicotine / Cotinine Screen", ResultType = "Qualitative", Unit = "Qualitative", ExpectedNegativeValue = "Negative", ObservedText = "Negative", Flag = "Negative" },
                    new() { ParameterId = "p-amp", ParameterCode = "AMP", ParameterName = "Amphetamines / Stimulants", ResultType = "Qualitative", Unit = "Qualitative", ExpectedNegativeValue = "Negative", ObservedText = "Negative", Flag = "Negative" },
                    new() { ParameterId = "p-thc", ParameterCode = "THC", ParameterName = "Cannabinoids (THC)", ResultType = "Qualitative", Unit = "Qualitative", ExpectedNegativeValue = "Negative", ObservedText = "Negative", Flag = "Negative" },
                    new() { ParameterId = "p-bzo", ParameterCode = "BZO", ParameterName = "Benzodiazepines", ResultType = "Qualitative", Unit = "Qualitative", ExpectedNegativeValue = "Negative", ObservedText = "Negative", Flag = "Negative" }
                }
            },
            new()
            {
                Id = "lab-rohan-cbc",
                ConsultationId = "CONS-2026-8904",
                PatientName = "Rohan Mehta",
                PatientId = "PAT-73311",
                PatientEmail = "adult@example.com",
                PatientAge = 27,
                PatientGender = "Male",
                LabTestId = "33333333-3333-3333-3333-333333333301",
                TestCode = "LAB-CBC-01",
                TestName = "Complete Blood Count (CBC)",
                Department = "Hematology",
                SampleType = "Whole Blood (EDTA)",
                TurnaroundTime = "4 Hours",
                PriceInr = 450m,
                DoctorSharePercent = 15m,
                ClinicLabSharePercent = 55m,
                HospitalSharePercent = 20m,
                PlatformFeePercent = 10m,
                OrderedByDoctorName = "Dr. Vikram Kapoor, MD",
                OrderedByDoctorSpecialty = "Psychiatrist",
                OrderedAt = now,
                ClinicalNotes = "Pre-consultation hematology workup ordered by Dr. Vikram Kapoor, MD.",
                Status = "Pending",
                Results = new()
                {
                    new() { ParameterId = "p-hb", ParameterCode = "HB", ParameterName = "Hemoglobin (Hb)", ResultType = "NumericRange", Unit = "g/dL", NormalMin = 12.5m, NormalMax = 17.0m, CriticalLow = 7.0m, CriticalHigh = 20.0m, Flag = "Pending" },
                    new() { ParameterId = "p-wbc", ParameterCode = "WBC", ParameterName = "Total Leukocyte (WBC) Count", ResultType = "NumericRange", Unit = "/µL", NormalMin = 4000m, NormalMax = 11000m, CriticalLow = 2000m, CriticalHigh = 25000m, Flag = "Pending" },
                    new() { ParameterId = "p-plt", ParameterCode = "PLT", ParameterName = "Platelet Count", ResultType = "NumericRange", Unit = "/µL", NormalMin = 150000m, NormalMax = 450000m, CriticalLow = 50000m, Flag = "Pending" }
                }
            }
        };
    }
}
