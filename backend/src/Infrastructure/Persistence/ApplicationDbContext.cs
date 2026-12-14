using Microsoft.EntityFrameworkCore;
using PhoneDeAddiction.Domain.Entities;

namespace PhoneDeAddiction.Infrastructure.Persistence;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<UserProfile> UserProfiles => Set<UserProfile>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Permission> Permissions => Set<Permission>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<RolePermission> RolePermissions => Set<RolePermission>();
    public DbSet<UserConsent> UserConsents => Set<UserConsent>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    public DbSet<ParentChildLink> ParentChildLinks => Set<ParentChildLink>();
    public DbSet<FamilyPact> FamilyPacts => Set<FamilyPact>();
    public DbSet<ScreenTimeRequest> ScreenTimeRequests => Set<ScreenTimeRequest>();
    public DbSet<BehavioralIncident> BehavioralIncidents => Set<BehavioralIncident>();

    public DbSet<Assessment> Assessments => Set<Assessment>();
    public DbSet<AssessmentVersion> AssessmentVersions => Set<AssessmentVersion>();
    public DbSet<AssessmentQuestion> AssessmentQuestions => Set<AssessmentQuestion>();
    public DbSet<QuestionOption> QuestionOptions => Set<QuestionOption>();
    public DbSet<AssessmentSession> AssessmentSessions => Set<AssessmentSession>();
    public DbSet<AssessmentResponse> AssessmentResponses => Set<AssessmentResponse>();
    public DbSet<AssessmentResult> AssessmentResults => Set<AssessmentResult>();
    public DbSet<ClinicalEscalation> ClinicalEscalations => Set<ClinicalEscalation>();

    public DbSet<Practitioner> Practitioners => Set<Practitioner>();
    public DbSet<PractitionerAvailability> PractitionerAvailabilities => Set<PractitionerAvailability>();
    public DbSet<ClinicalCase> ClinicalCases => Set<ClinicalCase>();
    public DbSet<ClinicalNote> ClinicalNotes => Set<ClinicalNote>();
    public DbSet<Prescription> Prescriptions => Set<Prescription>();
    public DbSet<Appointment> Appointments => Set<Appointment>();
    public DbSet<ConsultationSession> ConsultationSessions => Set<ConsultationSession>();

    public DbSet<CBTModule> CBTModules => Set<CBTModule>();
    public DbSet<CBTProgress> CBTProgresses => Set<CBTProgress>();
    public DbSet<UrgeSurfingLog> UrgeSurfingLogs => Set<UrgeSurfingLog>();
    public DbSet<FocusSession> FocusSessions => Set<FocusSession>();
    public DbSet<ScreenTimeLog> ScreenTimeLogs => Set<ScreenTimeLog>();
    public DbSet<UserStreak> UserStreaks => Set<UserStreak>();
    public DbSet<RewardTransaction> RewardTransactions => Set<RewardTransaction>();
    public DbSet<VirtualForest> VirtualForests => Set<VirtualForest>();
    public DbSet<RealTreePledge> RealTreePledges => Set<RealTreePledge>();

    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<Invoice> Invoices => Set<Invoice>();
    public DbSet<Donation> Donations => Set<Donation>();
    public DbSet<TaxReceipt80G> TaxReceipts80G => Set<TaxReceipt80G>();
    public DbSet<PractitionerPayout> PractitionerPayouts => Set<PractitionerPayout>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User indexes
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<User>()
            .HasOne(u => u.Profile)
            .WithOne(p => p.User)
            .HasForeignKey<UserProfile>(p => p.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        // Assessment relations
        modelBuilder.Entity<AssessmentSession>()
            .HasOne(s => s.Result)
            .WithOne(r => r.AssessmentSession)
            .HasForeignKey<AssessmentResult>(r => r.AssessmentSessionId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<AssessmentResult>()
            .HasOne(r => r.ClinicalEscalation)
            .WithOne(e => e.AssessmentResult)
            .HasForeignKey<ClinicalEscalation>(e => e.AssessmentResultId)
            .OnDelete(DeleteBehavior.Cascade);

        // Clinical notes & cases
        modelBuilder.Entity<ClinicalCase>()
            .HasOne(c => c.PatientUser)
            .WithMany()
            .HasForeignKey(c => c.PatientUserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Appointment>()
            .HasOne(a => a.Session)
            .WithOne(s => s.Appointment)
            .HasForeignKey<ConsultationSession>(s => s.AppointmentId)
            .OnDelete(DeleteBehavior.Cascade);

        // Parent Child Links
        modelBuilder.Entity<ParentChildLink>()
            .HasOne(l => l.ParentUser)
            .WithMany()
            .HasForeignKey(l => l.ParentUserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<ParentChildLink>()
            .HasOne(l => l.ChildUser)
            .WithMany()
            .HasForeignKey(l => l.ChildUserId)
            .OnDelete(DeleteBehavior.Restrict);

        // Soft delete query filters
        modelBuilder.Entity<User>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Assessment>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Practitioner>().HasQueryFilter(e => !e.IsDeleted);
    }
}
