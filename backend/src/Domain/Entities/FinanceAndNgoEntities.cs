using PhoneDeAddiction.Domain.Common;
using PhoneDeAddiction.Domain.Enums;

namespace PhoneDeAddiction.Domain.Entities;

public class Payment : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public string Gateway { get; set; } = "Razorpay";
    public string GatewayOrderId { get; set; } = string.Empty;
    public string? GatewayPaymentId { get; set; }
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "INR";
    public PaymentStatus Status { get; set; } = PaymentStatus.Initiated;
    public string Purpose { get; set; } = "ConsultationSession"; // ConsultationSession, Subscription, CareFundDonation
    public Guid? ReferenceEntityId { get; set; }

    public Invoice? Invoice { get; set; }
}

public class Invoice : BaseEntity
{
    public Guid PaymentId { get; set; }
    public Payment? Payment { get; set; }

    public string InvoiceNumber { get; set; } = string.Empty;
    public decimal SubTotal { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public string PdfUrl { get; set; } = string.Empty;
}

public class Donation : BaseEntity
{
    public Guid? DonorUserId { get; set; }
    public User? DonorUser { get; set; }

    public string DonorName { get; set; } = string.Empty;
    public string DonorEmail { get; set; } = string.Empty;
    public string DonorPanNumber { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "INR";
    public string TargetCause { get; set; } = "Sponsor a Detox Session for Underprivileged Child";
    public string PaymentTransactionId { get; set; } = string.Empty;

    public TaxReceipt80G? TaxReceipt { get; set; }
}

public class TaxReceipt80G : BaseEntity
{
    public Guid DonationId { get; set; }
    public Donation? Donation { get; set; }

    public string ReceiptNumber { get; set; } = string.Empty;
    public string TrustName { get; set; } = "Digital Wellness & Behavioral Health Trust";
    public string TrustRegistrationNumber { get; set; } = "TRUST/DEL/80G/2026/88421";
    public string Section80GApprovalOrder { get; set; } = "CIT(E)/DEL/2026/80G-APP-991";
    public decimal DeductibleAmount { get; set; }
    public string PdfUrl { get; set; } = string.Empty;
}

public class PractitionerPayout : BaseEntity
{
    public Guid PractitionerId { get; set; }
    public Practitioner? Practitioner { get; set; }

    public decimal GrossEarnings { get; set; }
    public decimal PlatformCommission { get; set; }
    public decimal TaxDeductedAtSource { get; set; }
    public decimal NetPayoutAmount { get; set; }
    public string Status { get; set; } = "Processed"; // Pending, Processed, Transferred
    public string? PayoutReferenceNumber { get; set; }
    public DateTime PayoutDateUtc { get; set; } = DateTime.UtcNow;
}
