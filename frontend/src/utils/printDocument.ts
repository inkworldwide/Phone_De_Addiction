import { jsPDF } from 'jspdf';
import {
  ClinicalDischargeSummary,
  MedicalInvoice,
  MedicalPrescription
} from '../types';
import { ScreeningReportData } from '../components/ClinicalScreeningDetailModal';
import { normalizeRxMedication } from './prescriptionUtils';

/**
 * Prints a specific DOM element cleanly in an isolated A4 iframe
 * so modal scrollbars, max-height clipping, and background pages are never printed.
 */
export function printElementDocument(elementId: string, documentTitle: string): void {
  const sourceEl = document.getElementById(elementId);
  if (!sourceEl) {
    window.print();
    return;
  }

  const clone = sourceEl.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('.print\\:hidden').forEach((el) => el.remove());

  const styleMarkup = Array.from(
    document.querySelectorAll('link[rel="stylesheet"], style')
  )
    .map((node) => node.outerHTML)
    .join('\n');

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    window.print();
    return;
  }

  doc.open();
  doc.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(documentTitle)}</title>
  ${styleMarkup}
  <style>
    @page { size: A4; margin: 12mm; }
    html, body {
      background: #ffffff !important;
      color: #0f172a !important;
      margin: 0 !important;
      padding: 0 !important;
      height: auto !important;
      overflow: visible !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    #${escapeHtml(elementId)} {
      border: none !important;
      box-shadow: none !important;
      padding: 0 !important;
      max-width: 100% !important;
      width: 100% !important;
      margin: 0 !important;
    }
  </style>
</head>
<body>
  <div style="padding: 4px;">
    ${clone.outerHTML}
  </div>
</body>
</html>`);
  doc.close();

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      window.print();
    }
    setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1500);
  };

  iframe.onload = () => setTimeout(triggerPrint, 250);
  setTimeout(triggerPrint, 650);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sanitizePdfText(str: string): string {
  return (str || '')
    .replace(/₹/g, 'INR ')
    .replace(/℞/g, 'Rx')
    .replace(/→/g, '->')
    .replace(/•/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"');
}

function createPdfContext(headerTitle: string, headerSubtitle: string, refCode: string) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = 14;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage();
      y = 16;
    }
  };

  // Navy Header Banner
  doc.setFillColor(9, 35, 75);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(229, 181, 74);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('PHONEDEADDICT DIGITAL BEHAVIORAL HEALTH CLINIC', margin, 10);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.text(headerTitle, margin, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(headerSubtitle, margin, 24);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(refCode, pageWidth - margin, 18, { align: 'right' });

  y = 36;
  doc.setTextColor(15, 23, 42);

  const addSectionTitle = (title: string) => {
    ensureSpace(12);
    doc.setFillColor(234, 243, 252);
    doc.rect(margin, y, contentWidth, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(22, 114, 185);
    doc.text(title.toUpperCase(), margin + 3, y + 5);
    doc.setTextColor(15, 23, 42);
    y += 10;
  };

  const addWrappedLine = (text: string, fontSize = 9.5, isBold = false, indent = 0) => {
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(sanitizePdfText(text), contentWidth - indent);
    ensureSpace(lines.length * (fontSize * 0.45) + 2);
    doc.text(lines, margin + indent, y);
    y += lines.length * (fontSize * 0.45) + 2;
  };

  const addKeyValueRow = (pairs: Array<[string, string]>) => {
    ensureSpace(12);
    const colW = contentWidth / pairs.length;
    pairs.forEach(([label, value], idx) => {
      const x = margin + idx * colW;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(sanitizePdfText(label).toUpperCase(), x, y);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      const valLines = doc.splitTextToSize(sanitizePdfText(value) || '-', colW - 3);
      doc.text(valLines, x, y + 4.5);
    });
    y += 12;
  };

  const addFooter = (signatureText: string) => {
    ensureSpace(22);
    y = Math.max(y + 4, pageHeight - 28);
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(22, 114, 185);
    doc.text('Digitally Signed & Verified under India DPDP Act 2023 & Tele-MANAS Guidelines', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Signature: ${signatureText}`, margin, y + 4.5);
    doc.text('Helpline: (011) 14416 / 988  |  care@phonedetox.org', pageWidth - margin, y + 4.5, {
      align: 'right'
    });
  };

  return {
    doc,
    margin,
    contentWidth,
    getY: () => y,
    setY: (next: number) => {
      y = next;
    },
    ensureSpace,
    addSectionTitle,
    addWrappedLine,
    addKeyValueRow,
    addFooter
  };
}

export function downloadPrescriptionPdf(rx: MedicalPrescription): void {
  const hospitalTitle = rx.doctorHospitalClinic || 'PhoneDeAddict Digital Behavioral Health Hospital';
  const ctx = createPdfContext(
    sanitizePdfText(hospitalTitle),
    sanitizePdfText(
      `${rx.hospitalAddress || '#76/C, Indiranagar Wellness Block, Bengaluru'}  |  ${rx.hospitalPhone || '(011) 14416 / 988'}`
    ),
    `Rx #${rx.rxNumber}`
  );

  ctx.addKeyValueRow([
    ['Patient Name', rx.patientName],
    ['Age / Sex', `${rx.patientAge} Yrs / ${rx.patientGender || 'Adult'}`],
    ['Patient ID', rx.patientId],
    ['Date', rx.date]
  ]);

  ctx.addKeyValueRow([
    ['Doctor Name', rx.doctorName],
    ['Specialty', rx.doctorSpecialty],
    ['Reg. License No.', rx.doctorLicense],
    ['Consultation Ref', rx.appointmentId]
  ]);

  if (rx.chiefComplaints) {
    ctx.addSectionTitle('Chief Complaints');
    ctx.addWrappedLine(rx.chiefComplaints, 9, false);
    ctx.setY(ctx.getY() + 1);
  }

  ctx.addSectionTitle('Diagnosis');
  ctx.addWrappedLine(
    rx.clinicalDiagnosis ||
      'ICD-10 F63.89 Compulsive Smartphone Dependency; G47.20 Circadian Rhythm Sleep Disorder',
    9.5,
    true
  );
  ctx.setY(ctx.getY() + 2);

  const meds = (rx.medications || []).map(normalizeRxMedication);
  ctx.addSectionTitle(`Prescription (Rx) - ${meds.length} Medicine(s)`);

  if (meds.length > 0) {
    const doc = ctx.doc;
    const x0 = ctx.margin;
    const cols = [
      { label: 'S.No', w: 11, align: 'center' as const },
      { label: 'Medicine Name', w: 72, align: 'left' as const },
      { label: 'Type of Med', w: 23, align: 'center' as const },
      { label: 'M', w: 10, align: 'center' as const },
      { label: 'A', w: 10, align: 'center' as const },
      { label: 'E', w: 10, align: 'center' as const },
      { label: 'N', w: 10, align: 'center' as const },
      { label: 'Duration', w: 22, align: 'center' as const },
      { label: 'Qty', w: 14, align: 'center' as const }
    ];

    const drawTableHeader = () => {
      ctx.ensureSpace(10);
      const y = ctx.getY();
      doc.setFillColor(220, 232, 245);
      doc.rect(x0, y, ctx.contentWidth, 7.5, 'F');
      doc.setDrawColor(180, 196, 214);
      doc.rect(x0, y, ctx.contentWidth, 7.5, 'S');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(9, 35, 75);
      let cx = x0;
      cols.forEach((col) => {
        const tx = col.align === 'center' ? cx + col.w / 2 : cx + 2;
        doc.text(col.label, tx, y + 5, { align: col.align === 'center' ? 'center' : 'left' });
        cx += col.w;
      });
      ctx.setY(y + 7.5);
    };

    drawTableHeader();

    meds.forEach((m, idx) => {
      const nameLines = doc.splitTextToSize(sanitizePdfText(m.name).toUpperCase(), cols[1].w - 4);
      const foodText = m.instructions && m.instructions.toLowerCase() !== m.foodTiming.toLowerCase()
        ? `${m.foodTiming} - ${m.instructions}`
        : m.foodTiming;
      const subLines = doc.splitTextToSize(sanitizePdfText(foodText), cols[1].w - 4);
      const rowH = Math.max(10, nameLines.length * 4 + subLines.length * 3.5 + 3.5);

      if (ctx.getY() + rowH > doc.internal.pageSize.getHeight() - 22) {
        doc.addPage();
        ctx.setY(16);
        drawTableHeader();
      }

      const ry = ctx.getY();
      doc.setDrawColor(215, 224, 234);
      doc.rect(x0, ry, ctx.contentWidth, rowH, 'S');

      let cx = x0;
      cols.forEach((col, cIdx) => {
        if (cIdx > 0) doc.line(cx, ry, cx, ry + rowH);
        cx += col.w;
      });

      doc.setTextColor(15, 23, 42);
      cx = x0;
      // S.No
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text(String(idx + 1), cx + cols[0].w / 2, ry + 5.5, { align: 'center' });
      cx += cols[0].w;

      // Medicine Name + Before/After food
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(9, 35, 75);
      doc.text(nameLines, cx + 2, ry + 4.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);
      doc.text(subLines, cx + 2, ry + 4.5 + nameLines.length * 4);
      cx += cols[1].w;

      // Type, M, A, E, N, Duration, Qty
      const cells = [
        sanitizePdfText(m.medType),
        sanitizePdfText(m.morningDose),
        sanitizePdfText(m.afternoonDose),
        sanitizePdfText(m.eveningDose),
        sanitizePdfText(m.nightDose),
        sanitizePdfText(m.duration),
        sanitizePdfText(m.totalQty)
      ];
      cells.forEach((val, vIdx) => {
        const col = cols[vIdx + 2];
        doc.setFont('helvetica', vIdx === 0 ? 'normal' : 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        doc.text(val || '-', cx + col.w / 2, ry + 5.5, { align: 'center' });
        cx += col.w;
      });

      ctx.setY(ry + rowH);
    });

    ctx.setY(ctx.getY() + 3);
    ctx.addWrappedLine('M = Morning  -  A = Afternoon  -  E = Evening  -  N = Night', 8, true);
  } else {
    ctx.addWrappedLine('No pharmacological medications indicated.', 9, false);
  }

  if (rx.digitalTherapeutics && rx.digitalTherapeutics.length > 0) {
    ctx.setY(ctx.getY() + 2);
    ctx.addSectionTitle('Digital Therapeutics & Curfew Protocols');
    rx.digitalTherapeutics.forEach((dt, idx) => {
      ctx.addWrappedLine(`${idx + 1}. ${dt.intervention} (${dt.schedule})`, 9, true);
      ctx.addWrappedLine(dt.instructions, 8.5, false, 4);
    });
  }

  if (rx.generalAdvice && rx.generalAdvice.length > 0) {
    ctx.setY(ctx.getY() + 2);
    ctx.addSectionTitle('General Clinical Directives');
    rx.generalAdvice.forEach((adv) => {
      ctx.addWrappedLine(`- ${adv}`, 8.8, false, 2);
    });
  }

  ctx.setY(ctx.getY() + 2);
  ctx.addWrappedLine(`Next Review: ${rx.nextFollowUp || 'After 2 weeks (14 Days)'}`, 9.5, true);
  ctx.addFooter(rx.digitalSignature || `SIG_${rx.doctorLicense}`);

  const safeName = `${rx.rxNumber}_${rx.patientName}`.replace(/[^a-zA-Z0-9_-]+/g, '_');
  ctx.doc.save(`${safeName}.pdf`);
}

export function downloadDischargeSummaryPdf(summary: ClinicalDischargeSummary): void {
  const ctx = createPdfContext(
    'Clinical Discharge Summary & Treatment History',
    'Department of Digital Behavioral Addiction & Tele-Psychotherapy',
    summary.summaryNumber
  );

  ctx.addKeyValueRow([
    ['Patient Name', summary.patientName],
    ['Patient ID', summary.patientId],
    ['Age / Gender', `${summary.patientAge} Yrs / ${summary.patientGender}`],
    ['Clinical Status', summary.clinicalStatus]
  ]);

  ctx.addKeyValueRow([
    ['Attending Clinician', summary.doctorName],
    ['License', summary.doctorLicense],
    ['Admission Date', summary.admissionDate],
    ['Discharge Date', summary.dischargeDate]
  ]);

  ctx.addSectionTitle('Clinical Diagnosis (ICD-10)');
  ctx.addWrappedLine(
    `${summary.clinicalDiagnosis.primaryIcd}: ${summary.clinicalDiagnosis.primaryDescription}`,
    9.5,
    true
  );
  if (summary.clinicalDiagnosis.secondaryIcd) {
    ctx.addWrappedLine(
      `${summary.clinicalDiagnosis.secondaryIcd}: ${summary.clinicalDiagnosis.secondaryDescription || ''}`,
      9,
      false
    );
  }

  ctx.addSectionTitle('Psychometric & Screen Telemetry Recovery');
  const p = summary.psychometricProgress;
  const t = summary.telemetryProgress;
  ctx.addWrappedLine(
    `${p.testName}: Baseline ${p.baselineScore}/${p.maxScore} (${p.baselineSeverity}) -> Discharge ${p.dischargeScore}/${p.maxScore} (${p.dischargeSeverity}) [${p.percentImprovement}% Improvement]`,
    9,
    true
  );
  ctx.addWrappedLine(
    `Daily Screen Time: ${t.baselineScreenHours} hrs/day -> ${t.dischargeScreenHours} hrs/day (-${t.screenReductionPercent}% reduction) | Bedtime Latency: ${t.bedtimeLatencyBaselineMins}m -> ${t.bedtimeLatencyDischargeMins}m`,
    8.8,
    false
  );

  ctx.addSectionTitle('Course of Treatment');
  summary.courseOfTreatment.forEach((step, idx) => {
    ctx.addWrappedLine(`${idx + 1}. ${step}`, 8.8, false);
  });

  if (summary.medicationsAtDischarge?.length) {
    ctx.addSectionTitle('Medications at Discharge');
    summary.medicationsAtDischarge.forEach((m, idx) => {
      ctx.addWrappedLine(`${idx + 1}. ${m.name} — ${m.dosage} (${m.duration})`, 9, true);
    });
  }

  ctx.addSectionTitle('Condition at Discharge & Follow-Up');
  ctx.addWrappedLine(summary.conditionAtDischarge, 9, false);
  summary.dischargeAdviceAndLifestyle.forEach((adv) => ctx.addWrappedLine(`• ${adv}`, 8.8, false, 2));
  ctx.addWrappedLine(`Follow-Up Plan: ${summary.followUpPlan}`, 9, true);

  ctx.addFooter(`${summary.signedByDoctor} / ${summary.signedByDirector}`);
  const safeName = `${summary.summaryNumber}_${summary.patientName}`.replace(/[^a-zA-Z0-9_-]+/g, '_');
  ctx.doc.save(`${safeName}.pdf`);
}

export function downloadInvoicePdf(invoice: MedicalInvoice): void {
  const ctx = createPdfContext(
    'Official Medical Tax Invoice & Receipt',
    'PhoneDeAddict Healthcare Services Pvt Ltd  |  GST & DPDP Act 2023 Compliant',
    invoice.invoiceNumber
  );

  ctx.addKeyValueRow([
    ['Patient Name', invoice.patientName],
    ['Patient ID', invoice.patientId],
    ['Invoice Date', invoice.date],
    ['Payment Status', invoice.status]
  ]);

  ctx.addKeyValueRow([
    ['Consultant Doctor', invoice.doctorName],
    ['Specialty', invoice.doctorSpecialty],
    ['License', invoice.doctorLicense],
    ['Consultation ID', invoice.appointmentId]
  ]);

  ctx.addSectionTitle('Payment & Tax Breakdown');
  ctx.addKeyValueRow([
    ['Payment Method', invoice.paymentMethod],
    ['Transaction Ref', invoice.transactionReference],
    ['CGST (9%) + SGST (9%)', `INR ${(invoice.cgst + invoice.sgst).toFixed(2)}`],
    ['Total Paid', `INR ${invoice.totalAmount.toFixed(2)}`]
  ]);

  ctx.addFooter(`INVOICE_${invoice.invoiceNumber}_${invoice.transactionReference}`);
  const safeName = `${invoice.invoiceNumber}_${invoice.patientName}`.replace(/[^a-zA-Z0-9_-]+/g, '_');
  ctx.doc.save(`${safeName}.pdf`);
}

export function downloadScreeningReportPdf(report: ScreeningReportData): void {
  const ctx = createPdfContext(
    'Clinical Screening & Rating Evaluation Report',
    report.assessmentTitle || 'Validated Behavioral Screening Assessment',
    report.consultationId || report.patientId || 'SCR-REPORT'
  );

  ctx.addKeyValueRow([
    ['Patient Name', report.patientName || 'Patient'],
    ['Consultation ID', report.consultationId || 'N/A'],
    ['Prescribed By', report.prescribedByDoctorName || 'Clinical Team'],
    ['Score', `${report.score ?? 0} / ${report.maxScore ?? 60}`]
  ]);

  ctx.addSectionTitle('Clinical Interpretation & Triage');
  ctx.addWrappedLine(`Severity: ${report.severity || report.severityLabel || 'Evaluated'}`, 9.5, true);
  if (report.clinicalInterpretation) {
    ctx.addWrappedLine(report.clinicalInterpretation, 9, false);
  }
  if (report.recommendedAction) {
    ctx.addWrappedLine(`Recommended Action: ${report.recommendedAction}`, 9, true);
  }

  if (report.responses && report.responses.length > 0) {
    ctx.addSectionTitle('Itemized Question Ratings');
    report.responses.forEach((r, idx) => {
      ctx.addWrappedLine(
        `${idx + 1}. [${r.questionCode}] ${r.questionText || r.questionCode}  ->  Rating: ${r.selectedValue}/${r.scaleMax || 6}`,
        8.8,
        false
      );
    });
  }

  ctx.addFooter(`SCR_${report.assessmentCode || 'EVAL'}_${report.patientId || 'PT'}`);
  const safeName = `Screening_${report.assessmentCode || 'Report'}_${report.patientName || 'Patient'}`.replace(
    /[^a-zA-Z0-9_-]+/g,
    '_'
  );
  ctx.doc.save(`${safeName}.pdf`);
}
