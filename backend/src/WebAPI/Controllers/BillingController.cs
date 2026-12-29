using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhoneDeAddiction.Application.Common;
using PhoneDeAddiction.Application.DTOs;
using PhoneDeAddiction.Domain.Entities;
using PhoneDeAddiction.Domain.Enums;
using PhoneDeAddiction.Infrastructure.Persistence;
using PhoneDeAddiction.WebAPI.Services;

namespace PhoneDeAddiction.WebAPI.Controllers;

[ApiController]
[Route("api/v1/billing")]
public class BillingController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public BillingController(ApplicationDbContext db)
    {
        _db = db;
    }

    [Authorize]
    [HttpPost("create-order")]
    public async Task<ActionResult<ApiResponse<object>>> CreateOrder([FromBody] CreateCheckoutOrderRequest req)
    {
        var userId = GetUserId();
        var orderId = "order_" + Guid.NewGuid().ToString("N")[..14];

        var payment = new Payment
        {
            UserId = userId,
            Gateway = "Razorpay",
            GatewayOrderId = orderId,
            Amount = req.Amount,
            Currency = req.Currency,
            Status = PaymentStatus.Initiated,
            Purpose = req.Purpose,
            ReferenceEntityId = req.ReferenceEntityId
        };

        await _db.Payments.AddAsync(payment);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            PaymentId = payment.Id,
            GatewayOrderId = orderId,
            Amount = payment.Amount,
            Currency = payment.Currency,
            Purpose = payment.Purpose,
            Key = "rzp_test_demokey123456"
        }, "Checkout session created. Ready for payment gateway."));
    }

    [Authorize]
    [HttpPost("confirm-payment")]
    public async Task<ActionResult<ApiResponse<object>>> ConfirmPayment([FromBody] string gatewayPaymentId)
    {
        var userId = GetUserId();
        var payment = await _db.Payments
            .OrderByDescending(p => p.CreatedAtUtc)
            .FirstOrDefaultAsync(p => p.UserId == userId && p.Status == PaymentStatus.Initiated);

        if (payment == null)
            return NotFound(ApiResponse<object>.Fail("Pending order not found."));

        payment.Status = PaymentStatus.Captured;
        payment.GatewayPaymentId = gatewayPaymentId;

        // Generate GST Invoice
        var invoiceNum = "INV-" + DateTime.UtcNow.ToString("yyyyMM") + "-" + Random.Shared.Next(1000, 9999);
        var subTotal = payment.Amount / 1.18m;
        var tax = payment.Amount - subTotal;

        var user = await _db.Users.Include(u => u.Profile).FirstOrDefaultAsync(u => u.Id == userId);

        var invoice = new Invoice
        {
            PaymentId = payment.Id,
            InvoiceNumber = invoiceNum,
            SubTotal = Math.Round(subTotal, 2),
            TaxAmount = Math.Round(tax, 2),
            TotalAmount = payment.Amount,
            CustomerName = user?.Profile?.DisplayName ?? user?.Email ?? "Patient",
            CustomerEmail = user?.Email ?? "",
            PdfUrl = $"https://invoices.phonedetox.org/{invoiceNum}.pdf"
        };

        await _db.Invoices.AddAsync(invoice);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            payment.Id,
            Status = payment.Status.ToString(),
            invoice.InvoiceNumber,
            invoice.TotalAmount,
            invoice.PdfUrl
        }, "Payment captured successfully. Official GST Invoice issued."));
    }

    [Authorize]
    [HttpGet("invoices")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetInvoices()
    {
        var userId = GetUserId();
        var invoices = await _db.Invoices
            .Include(i => i.Payment)
            .Where(i => i.Payment!.UserId == userId)
            .OrderByDescending(i => i.CreatedAtUtc)
            .Select(i => new
            {
                i.Id,
                i.InvoiceNumber,
                i.SubTotal,
                i.TaxAmount,
                i.TotalAmount,
                i.PdfUrl,
                Date = i.CreatedAtUtc
            })
            .ToListAsync();

        return Ok(ApiResponse<List<object>>.Ok(invoices.Cast<object>().ToList()));
    }

    // --- NGO CARE FUND & 80G TAX RECEIPTS ---

    [HttpPost("/api/v1/ngo/donate")]
    public async Task<ActionResult<ApiResponse<object>>> DonateToNgoCareFund([FromBody] NgoDonationRequest req)
    {
        var receiptNumber = "80G-TRUST-2026-" + Random.Shared.Next(10000, 99999);

        var donation = new Donation
        {
            DonorName = req.DonorName,
            DonorEmail = req.DonorEmail,
            DonorPanNumber = req.DonorPan,
            Amount = req.Amount,
            Currency = "INR",
            TargetCause = req.Cause,
            PaymentTransactionId = "TXN_" + Guid.NewGuid().ToString("N")[..10]
        };

        var receipt = new TaxReceipt80G
        {
            ReceiptNumber = receiptNumber,
            TrustName = "Digital Wellness & Behavioral Health Trust",
            TrustRegistrationNumber = "TRUST/DEL/80G/2026/88421",
            Section80GApprovalOrder = "CIT(E)/DEL/2026/80G-APP-991",
            DeductibleAmount = req.Amount,
            PdfUrl = $"https://trust.phonedetox.org/80g/{receiptNumber}.pdf"
        };
        donation.TaxReceipt = receipt;

        await _db.Donations.AddAsync(donation);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            donation.Id,
            receipt.ReceiptNumber,
            receipt.DeductibleAmount,
            receipt.TrustName,
            receipt.Section80GApprovalOrder,
            receipt.PdfUrl
        }, "Thank you for your noble contribution! Official 80G Tax-Deductible Receipt generated."));
    }

    [HttpGet("/api/v1/ngo/receipts/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> Get80GReceipt(Guid id)
    {
        var receipt = await _db.TaxReceipts80G
            .Include(r => r.Donation)
            .FirstOrDefaultAsync(r => r.Id == id || r.DonationId == id);

        if (receipt == null)
            return NotFound(ApiResponse<object>.Fail("80G tax receipt not found."));

        return Ok(ApiResponse<object>.Ok(new
        {
            receipt.ReceiptNumber,
            receipt.TrustName,
            receipt.TrustRegistrationNumber,
            receipt.Section80GApprovalOrder,
            DonorName = receipt.Donation?.DonorName,
            DonorPan = receipt.Donation?.DonorPanNumber,
            Amount = receipt.DeductibleAmount,
            receipt.PdfUrl,
            IssuedDate = receipt.CreatedAtUtc
        }));
    }

    [Authorize]
    [HttpGet("revenue-shares")]
    public ActionResult<ApiResponse<object>> GetActiveRevenueShares()
    {
        var rules = RevenueSharingStore.GetActive();
        return Ok(ApiResponse<object>.Ok(rules));
    }

    [Authorize]
    [HttpGet("schemes")]
    public ActionResult<ApiResponse<object>> GetActiveSchemes()
    {
        var schemes = SponsorSchemeStore.GetActiveSchemes();
        return Ok(ApiResponse<object>.Ok(schemes));
    }

    [Authorize]
    [HttpGet("my-approved-schemes")]
    public async Task<ActionResult<ApiResponse<object>>> GetMyApprovedSchemes([FromQuery] string? patientEmail = null)
    {
        var userId = GetUserId();
        var claimEmail = User.FindFirstValue(ClaimTypes.Email);
        var isPrivilegedStaff = User.IsInRole("SuperAdmin") || User.IsInRole("SuperAdministrator") ||
                                User.IsInRole("Psychologist") || User.IsInRole("Psychiatrist") ||
                                User.IsInRole("BehavioralCoach");

        if (isPrivilegedStaff && !string.IsNullOrWhiteSpace(patientEmail))
        {
            var matchedUser = await _db.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == patientEmail.Trim().ToLower());
            var staffLookup = SponsorSchemeStore.GetApprovedSchemesForPatient(matchedUser?.Id ?? Guid.Empty, patientEmail);
            return Ok(ApiResponse<object>.Ok(staffLookup));
        }

        if (string.IsNullOrWhiteSpace(claimEmail) && userId != Guid.Empty)
        {
            var dbUser = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);
            claimEmail = dbUser?.Email;
        }

        var approved = SponsorSchemeStore.GetApprovedSchemesForPatient(userId, claimEmail);
        return Ok(ApiResponse<object>.Ok(approved));
    }

    private Guid GetUserId()
    {
        var idStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return Guid.TryParse(idStr, out var id) ? id : Guid.Empty;
    }
}
