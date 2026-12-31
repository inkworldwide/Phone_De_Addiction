import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE


def create_role_workflow_presentation(output_path: str) -> None:
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank = prs.slide_layouts[6]

    # Brand Palette (PhoneDeAddict Digital Behavioral Health Clinic)
    NAVY = RGBColor(9, 35, 75)           # #09234B
    BLUE = RGBColor(22, 114, 185)        # #1672B9
    ICE_BLUE = RGBColor(234, 243, 252)   # #EAF3FC
    GREEN = RGBColor(0, 168, 120)        # #00A878
    GREEN_BG = RGBColor(236, 253, 245)   # #ECFDF5
    GOLD = RGBColor(229, 181, 74)        # #E5B54A
    GOLD_BG = RGBColor(255, 251, 235)    # #FFFBEB
    INDIGO = RGBColor(79, 70, 229)       # #4F46E5
    INDIGO_BG = RGBColor(238, 242, 255)  # #EEF2FF
    AMBER = RGBColor(180, 83, 9)         # #B45309
    SLATE_DARK = RGBColor(15, 23, 42)    # #0F172A
    SLATE_MED = RGBColor(71, 85, 105)    # #475569
    SLATE_MUTED = RGBColor(100, 116, 139)# #64748B
    BG_LIGHT = RGBColor(248, 250, 252)   # #F8FAFC
    BORDER = RGBColor(226, 232, 240)     # #E2E8F0
    WHITE = RGBColor(255, 255, 255)

    TOTAL_SLIDES = 11

    def set_bg(slide, color):
        rect = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
        rect.fill.solid()
        rect.fill.fore_color.rgb = color
        rect.line.fill.background()

    def add_header(slide, badge: str, title: str, subtitle: str, badge_color=BLUE):
        # Top thin navy stripe
        top_bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, Inches(0.12))
        top_bar.fill.solid()
        top_bar.fill.fore_color.rgb = NAVY
        top_bar.line.fill.background()

        # Badge pill
        pill = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.65), Inches(0.32), Inches(3.3), Inches(0.32))
        pill.fill.solid()
        pill.fill.fore_color.rgb = badge_color
        pill.line.fill.background()
        tf_p = pill.text_frame
        tf_p.margin_left = Inches(0.1)
        tf_p.margin_right = Inches(0.1)
        tf_p.vertical_anchor = MSO_ANCHOR.MIDDLE
        p = tf_p.paragraphs[0]
        p.text = badge.upper()
        p.font.name = "Segoe UI"
        p.font.size = Pt(9.5)
        p.font.bold = True
        p.font.color.rgb = WHITE
        p.alignment = PP_ALIGN.CENTER

        # Title
        tb = slide.shapes.add_textbox(Inches(0.65), Inches(0.68), Inches(12.0), Inches(0.5))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_left = 0
        tf.margin_top = 0
        p1 = tf.paragraphs[0]
        p1.text = title
        p1.font.name = "Segoe UI"
        p1.font.size = Pt(22)
        p1.font.bold = True
        p1.font.color.rgb = NAVY

        # Subtitle
        sb = slide.shapes.add_textbox(Inches(0.65), Inches(1.16), Inches(12.0), Inches(0.32))
        sbf = sb.text_frame
        sbf.word_wrap = True
        sbf.margin_left = 0
        sbf.margin_top = 0
        p2 = sbf.paragraphs[0]
        p2.text = subtitle
        p2.font.name = "Segoe UI"
        p2.font.size = Pt(11.5)
        p2.font.color.rgb = SLATE_MED

    def add_footer(slide, slide_num: int):
        line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.65), Inches(6.95), Inches(12.03), Inches(0.015))
        line.fill.solid()
        line.fill.fore_color.rgb = BORDER
        line.line.fill.background()

        fb = slide.shapes.add_textbox(Inches(0.65), Inches(7.02), Inches(12.03), Inches(0.3))
        tf = fb.text_frame
        tf.margin_left = 0
        p = tf.paragraphs[0]
        p.text = f"PhoneDeAddict — Digital Behavioral Health Clinic  |  HIPAA & India DPDP Act 2023 Compliant  |  Slide {slide_num} of {TOTAL_SLIDES}"
        p.font.name = "Segoe UI"
        p.font.size = Pt(9.5)
        p.font.color.rgb = SLATE_MUTED

    def add_step_card(slide, x, y, w, h, step_no: str, title: str, bullets: list[str], accent=BLUE, highlight_bg=WHITE):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
        card.adjustments[0] = 0.04
        card.fill.solid()
        card.fill.fore_color.rgb = highlight_bg
        card.line.color.rgb = BORDER
        card.line.width = Pt(1.2)

        # Left accent stripe inside card top/badge
        num_badge = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x + 0.18), Inches(y + 0.18), Inches(0.92), Inches(0.30))
        num_badge.adjustments[0] = 0.3
        num_badge.fill.solid()
        num_badge.fill.fore_color.rgb = accent
        num_badge.line.fill.background()
        ntf = num_badge.text_frame
        ntf.vertical_anchor = MSO_ANCHOR.MIDDLE
        np = ntf.paragraphs[0]
        np.text = step_no
        np.font.name = "Segoe UI"
        np.font.size = Pt(9.5)
        np.font.bold = True
        np.font.color.rgb = WHITE
        np.alignment = PP_ALIGN.CENTER

        # Title
        tb = slide.shapes.add_textbox(Inches(x + 1.22), Inches(y + 0.16), Inches(w - 1.38), Inches(0.36))
        ttf = tb.text_frame
        ttf.word_wrap = True
        ttf.margin_top = 0
        ttf.margin_left = 0
        tp = ttf.paragraphs[0]
        tp.text = title
        tp.font.name = "Segoe UI"
        tp.font.size = Pt(13)
        tp.font.bold = True
        tp.font.color.rgb = NAVY

        # Bullets
        bb = slide.shapes.add_textbox(Inches(x + 0.18), Inches(y + 0.56), Inches(w - 0.34), Inches(h - 0.68))
        btf = bb.text_frame
        btf.word_wrap = True
        btf.margin_left = 0
        btf.margin_top = 0
        for idx, b in enumerate(bullets):
            p = btf.paragraphs[0] if idx == 0 else btf.add_paragraph()
            p.text = f"• {b}"
            p.font.name = "Segoe UI"
            p.font.size = Pt(10.5)
            p.font.color.rgb = SLATE_MED
            p.space_after = Pt(4.5)

    def add_credentials_strip(slide, text: str, bg_color=ICE_BLUE, border_color=BLUE):
        strip = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.65), Inches(6.35), Inches(12.03), Inches(0.45))
        strip.adjustments[0] = 0.2
        strip.fill.solid()
        strip.fill.fore_color.rgb = bg_color
        strip.line.color.rgb = border_color
        strip.line.width = Pt(1)
        tf = strip.text_frame
        tf.vertical_anchor = MSO_ANCHOR.MIDDLE
        tf.margin_left = Inches(0.18)
        p = tf.paragraphs[0]
        p.text = text
        p.font.name = "Segoe UI"
        p.font.size = Pt(10.5)
        p.font.bold = True
        p.font.color.rgb = NAVY

    # =========================================================================
    # SLIDE 1: Hero Title Slide
    # =========================================================================
    s1 = prs.slides.add_slide(blank)
    set_bg(s1, NAVY)

    # Subtle decorative blue band
    band = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, Inches(6.55), prs.slide_width, Inches(0.95))
    band.fill.solid()
    band.fill.fore_color.rgb = RGBColor(14, 52, 107)
    band.line.fill.background()

    pill1 = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.85), Inches(1.25), Inches(4.5), Inches(0.42))
    pill1.adjustments[0] = 0.4
    pill1.fill.solid()
    pill1.fill.fore_color.rgb = BLUE
    pill1.line.fill.background()
    p_tf = pill1.text_frame
    p_tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    pp = p_tf.paragraphs[0]
    pp.text = "ROLE-BY-ROLE SYSTEM WORKFLOW GUIDE"
    pp.font.name = "Segoe UI"
    pp.font.size = Pt(11)
    pp.font.bold = True
    pp.font.color.rgb = WHITE
    pp.alignment = PP_ALIGN.CENTER

    title_box = s1.shapes.add_textbox(Inches(0.85), Inches(1.9), Inches(11.6), Inches(1.7))
    t_tf = title_box.text_frame
    t_tf.word_wrap = True
    tp1 = t_tf.paragraphs[0]
    tp1.text = "PhoneDeAddict Platform\nEnd-to-End Login & Clinical Workflows"
    tp1.font.name = "Segoe UI"
    tp1.font.size = Pt(38)
    tp1.font.bold = True
    tp1.font.color.rgb = WHITE

    sub_box = s1.shapes.add_textbox(Inches(0.85), Inches(3.85), Inches(11.2), Inches(1.0))
    s_tf = sub_box.text_frame
    s_tf.word_wrap = True
    sp = s_tf.paragraphs[0]
    sp.text = (
        "Step-by-step operational manual across Super Admin, Doctors / Clinicians, "
        "Clinical Pathology Lab, Adult Patients, and Parent / Family Guardians — including Email OTP / Auto-Approve onboarding, "
        "Medical & Psychological Testing, E-Prescriptions, Govt/NGO Schemes, and Revenue Sharing."
    )
    sp.font.name = "Segoe UI"
    sp.font.size = Pt(14)
    sp.font.color.rgb = ICE_BLUE

    role_chips = [
        ("Super Admin", BLUE),
        ("Doctor / Psychiatrist", INDIGO),
        ("Clinical Lab Tech", GREEN),
        ("Adult Patient", RGBColor(14, 116, 144)),
        ("Parent / Teen Care", AMBER),
    ]
    cx = 0.85
    for r_label, r_col in role_chips:
        chip = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(cx), Inches(5.3), Inches(2.15), Inches(0.55))
        chip.adjustments[0] = 0.25
        chip.fill.solid()
        chip.fill.fore_color.rgb = RGBColor(18, 56, 115)
        chip.line.color.rgb = r_col
        chip.line.width = Pt(1.5)
        ctf = chip.text_frame
        ctf.vertical_anchor = MSO_ANCHOR.MIDDLE
        cp = ctf.paragraphs[0]
        cp.text = r_label
        cp.font.name = "Segoe UI"
        cp.font.size = Pt(11)
        cp.font.bold = True
        cp.font.color.rgb = WHITE
        cp.alignment = PP_ALIGN.CENTER
        cx += 2.32

    f1 = s1.shapes.add_textbox(Inches(0.85), Inches(6.78), Inches(11.6), Inches(0.4))
    f1p = f1.text_frame.paragraphs[0]
    f1p.text = "Production URL: https://mobiledeadiction.adbuzz.in  |  24/7 Tele-MANAS Crisis Line: 14416 / 988  |  HIPAA & DPDP Compliant"
    f1p.font.name = "Segoe UI"
    f1p.font.size = Pt(10.5)
    f1p.font.color.rgb = GOLD

    # =========================================================================
    # SLIDE 2: Platform Logins & Role Access Matrix
    # =========================================================================
    s2 = prs.slides.add_slide(blank)
    set_bg(s2, BG_LIGHT)
    add_header(
        s2,
        "ACCESS CONTROL & PORTAL DIRECTORY",
        "Platform Logins, Roles & Access Boundaries",
        "Every login authenticates via JWT (12-hour shift validity) and routes automatically to its role-isolated portal."
    )

    rows_data = [
        ("Role / Login Type", "Portal Auto-Route", "Account / Demo Login", "Key Responsibilities & Data Scope"),
        ("Super Admin\n(SuperAdmin)", "ADMIN PORTAL", "admin@phonedetox.org\n(Custom Admin Password)", "CMS, 1-Click OTP Toggle (ON/OFF Auto-Approve), SMTP & Approval Queue, Doctors/Patients/Lab Logins, Screeners, Therapies, Lab Tests, Splits & Schemes"),
        ("Clinical Psychologist /\nPsychiatrist", "CLINICIAN EMR", "dr.sharma@phonedetox.org\ndr.kapoor@phonedetox.org\n(Secret123!)", "Strict HIPAA isolation (sees ONLY own consulted patients). Prescribes Screeners, Medical Lab Tests, CBT Therapies, Medicines (PDF Rx) & Schedules"),
        ("Clinical Lab\nTechnician", "CLINICAL LAB PORTAL", "lab@phonedetox.org\n(Secret123!)", "Views Doctor-ordered Lab Queue, collects specimen barcodes (SPEC-), enters numeric & qualitative values with auto-flags & Summary Reports"),
        ("Adult Patient\n(AdultPatient)", "ADULT CBT DASHBOARD", "adult@example.com\n(Secret123!) or New Signup", "OTP Signup OR Auto-Approve (OTP OFF) -> Book Slot -> Pay or apply Govt/NGO Scheme (₹0) -> Complete Screeners, Labs, Therapies, Print Rx & Forest"),
        ("Parent / Guardian &\nChild / Teen", "FAMILY PACTS PORTAL", "parent@example.com\naarav@example.com", "Links Teen/Child profiles, enforces screen curfews, monitors NGO Forest tree rewards & tracks adolescent therapy/clinical escalations"),
    ]

    table_shape = s2.shapes.add_table(len(rows_data), 4, Inches(0.65), Inches(1.65), Inches(12.03), Inches(4.5))
    tbl = table_shape.table
    tbl.columns[0].width = Inches(2.25)
    tbl.columns[1].width = Inches(2.35)
    tbl.columns[2].width = Inches(2.75)
    tbl.columns[3].width = Inches(4.68)

    for r_idx, row in enumerate(rows_data):
        for c_idx, val in enumerate(row):
            cell = tbl.cell(r_idx, c_idx)
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            cell.margin_left = Inches(0.12)
            cell.margin_right = Inches(0.12)
            cell.margin_top = Inches(0.08)
            cell.margin_bottom = Inches(0.08)
            cell.fill.solid()
            if r_idx == 0:
                cell.fill.fore_color.rgb = NAVY
            elif r_idx % 2 == 1:
                cell.fill.fore_color.rgb = WHITE
            else:
                cell.fill.fore_color.rgb = ICE_BLUE

            p = cell.text_frame.paragraphs[0]
            p.text = val
            p.font.name = "Segoe UI"
            if r_idx == 0:
                p.font.size = Pt(10.5)
                p.font.bold = True
                p.font.color.rgb = WHITE
            else:
                p.font.size = Pt(9.8)
                p.font.bold = (c_idx in (0, 1))
                p.font.color.rgb = NAVY if c_idx == 0 else (BLUE if c_idx == 1 else SLATE_MED)

    add_credentials_strip(
        s2,
        "Security Note: Unauthenticated requests -> HTTP 401 (Session Expired). Cross-role privilege access (e.g., Patient/Doctor calling Admin endpoints) -> HTTP 403 Forbidden."
    )
    add_footer(s2, 2)

    # =========================================================================
    # SLIDE 3: End-to-End Cross-Role Clinical Journey
    # =========================================================================
    s3 = prs.slides.add_slide(blank)
    set_bg(s3, BG_LIGHT)
    add_header(
        s3,
        "MASTER CLINICAL LIFECYCLE",
        "How All Roles Connect End-to-End (6 Stages)",
        "From patient onboarding & slot checkout through lab diagnostics, therapy, e-prescribing, and stakeholder payout splits."
    )

    stages = [
        ("STAGE 1", "Onboard (OTP / Auto)", ["OTP ON: Register -> Verify OTP -> Admin Approval", "OTP OFF: Registered users auto-approved & logged in", "Optional: Govt/NGO Free Scheme pre-approval"], BLUE),
        ("STAGE 2", "Book & Pay / Scheme", ["Select Specialist, Date & Live Slot", "Pay UPI/Card/Cash OR ₹0 via Approved Govt/NGO Scheme", "Consultation ID + GST Invoice issued"], INDIGO),
        ("STAGE 3", "Doctor Orders Tests", ["Doctor views ONLY own patient", "Prescribes Psychological Screeners", "Orders Medical Lab Tests (CBC, TSH, Vit-D, Urine Tox)"], BLUE),
        ("STAGE 4", "Lab Collects & Tests", ["Clinical Lab Tech collects specimen", "Enters numeric & Negative values", "Auto-flags Normal/Low/High/Critical + publishes Report"], GREEN),
        ("STAGE 5", "Rx, Therapy & Print", ["Doctor reviews Screener + Lab Reports", "Assigns CBT Therapies & Medicines", "Signs Printable E-Rx PDF & Discharge Summary"], NAVY),
        ("STAGE 6", "Revenue Settlement", ["Ledger splits Consultation + Lab Fees", "Allocates Doctor, Clinic/Lab, Hospital & Platform %", "Tracks Govt/NGO sponsor reimbursements"], AMBER),
    ]

    sx = 0.65
    for idx, (st_no, st_title, st_bullets, st_col) in enumerate(stages):
        col_idx = idx % 3
        row_idx = idx // 3
        cx = 0.65 + col_idx * 4.08
        cy = 1.68 + row_idx * 2.52
        add_step_card(s3, cx, cy, 3.88, 2.30, st_no, st_title, st_bullets, accent=st_col)

    add_credentials_strip(
        s3,
        "Real-Time Synchronization: Lab orders & results persist server-side (/api/v1/lab-tests/orders) so Doctor, Lab Tech, and Patient stay synced across browsers."
    )
    add_footer(s3, 3)

    # =========================================================================
    # SLIDE 4: Super Admin Workflow — Part 1 (Onboarding, SMTP & CMS)
    # =========================================================================
    s4 = prs.slides.add_slide(blank)
    set_bg(s4, BG_LIGHT)
    add_header(
        s4,
        "ROLE WORKFLOW 1A: SUPER ADMIN",
        "Super Admin — Login, Email OTP, Approvals & CMS Governance",
        "Full governance control over clinic email infrastructure, patient verification approvals, website CMS, and safety trails.",
        badge_color=NAVY
    )

    add_step_card(s4, 0.65, 1.68, 5.88, 2.15, "STEP 1", "Sign In & Quick OTP Mode Control", [
        "Open Sign In / Onboard and log in as Super Admin (admin@phonedetox.org).",
        "Auto-routes to ADMIN PORTAL -> Governance & Escalations overview tab.",
        "Use the 1-click Registration OTP bar to switch OTP Verification ON or OFF.",
        "When OTP is OFF, newly registered & pending users auto-approve immediately."
    ], accent=NAVY)

    add_step_card(s4, 6.80, 1.68, 5.88, 2.15, "STEP 2", "Configure Admin Email (SMTP) & Policy", [
        "Open Approvals & Email Config tab inside Admin Portal.",
        "Use quick presets (Gmail, Outlook, Zoho, or Brevo Port 2525 Relay) & Test Email.",
        "Toggle Email OTP Verification ON/OFF from the policy banner or form.",
        "Turning OTP OFF automatically bypasses Admin Approval for instant activation."
    ], accent=BLUE)

    add_step_card(s4, 0.65, 4.02, 5.88, 2.15, "STEP 3", "Review & Approve Patient Registrations", [
        "When OTP is ON, verified patients wait in the Pending Approval Queue.",
        "Inspect Applicant Name, Email, Cohort (Adult / Parent) & OTP verification badge.",
        "Click Approve & Activate, Reject, or Approve All to clear the entire queue.",
        "Also approve/reject pending Clinician applications from Governance tab."
    ], accent=GREEN)

    add_step_card(s4, 6.80, 4.02, 5.88, 2.15, "STEP 4", "Manage Website CMS & Feature Visibility", [
        "Header & Top Bar CMS: edit working hours, 24/7 helpline, email & social links.",
        "Hero Sliders & Page Sections CMS: update clinic banners, descriptions & blog articles.",
        "Feature & Payment Visibility: show/hide Cash, UPI, Card, NetBanking, or NGO modules.",
        "Changes publish immediately across the public landing site and navigation bar."
    ], accent=INDIGO)

    add_credentials_strip(s4, "Admin Tip: Password resets and enable/disable toggles for Doctors, Patients, and Lab Technicians are instantly enforced on next API call.")
    add_footer(s4, 4)

    # =========================================================================
    # SLIDE 5: Super Admin Workflow — Part 2 (Clinical Masters, Schemes & Revenue)
    # =========================================================================
    s5 = prs.slides.add_slide(blank)
    set_bg(s5, BG_LIGHT)
    add_header(
        s5,
        "ROLE WORKFLOW 1B: SUPER ADMIN",
        "Super Admin — Clinical Catalogs, Lab Logins, Schemes & Revenue Sharing",
        "Configure diagnostic tests, pricing, payment sharing %, Govt/NGO schemes, and approved beneficiaries.",
        badge_color=NAVY
    )

    add_step_card(s5, 0.65, 1.68, 5.88, 2.15, "STEP 5", "Doctors, Specialties & Availability Slots", [
        "Doctors & Clinicians tab: Add, Edit, Enable/Disable, Delete, or Reset Password.",
        "Manage Clinical Specialties & Doctor Profile Photos synced to Find Doctors.",
        "Open Weekly Schedule & Block Slots modal to configure each doctor's clinic hours.",
        "Patients & Guardians tab: search, edit quotas/gender dropdown, or approve Scheme."
    ], accent=BLUE)

    add_step_card(s5, 6.80, 1.68, 5.88, 2.15, "STEP 6", "Screeners, Therapy Master & Medical Lab Tests", [
        "Screening Tests Engine & Therapy Master: Add/Edit CBT modules & assessments.",
        "Medical Lab Tests tab: Add/Edit/Delete Blood, Endocrine & Toxicology panels.",
        "Define Price (INR), Normal Min-Max or Expected Negative values per analyte.",
        "Set per-test % split (Doctor %, Clinic/Lab %, Hospital %, Platform Fee %)."
    ], accent=GREEN)

    add_step_card(s5, 0.65, 4.02, 5.88, 2.15, "STEP 7", "Manage Clinical Lab Login Accounts", [
        "Scroll to Clinical Laboratory Login Accounts under Medical Lab Tests.",
        "Click Add Clinical Lab Login -> enter Display Name, Email & Password.",
        "Enable, Disable, Reset Password, or Delete lab technician access anytime.",
        "Seeded lab login (lab@phonedetox.org) is ready out of the box."
    ], accent=INDIGO)

    add_step_card(s5, 6.80, 4.02, 5.88, 2.15, "STEP 8", "Revenue Sharing & Govt / NGO Free Schemes", [
        "Revenue Sharing & Schemes tab: Add/Edit/Delete split rules & test Live Simulator.",
        "Govt / NGO Schemes: configure Patient Waiver % (e.g., 100% Free) & Sponsor Pay %.",
        "Define how Govt/NGO sponsor funds split (Doctor / Hospital / Lab / Platform %).",
        "Enroll/Approve patients with Beneficiary/ABHA ID so checkout becomes ₹0 Free."
    ], accent=AMBER)

    add_credentials_strip(s5, "Ledger Visibility: Super Admin sees Payments & Ledger across all channels (Paid Visits + Medical Lab Tests + Govt/NGO Reimbursements).")
    add_footer(s5, 5)

    # =========================================================================
    # SLIDE 6: Doctor / Clinician Workflow — Part 1 (Isolation & Test Ordering)
    # =========================================================================
    s6 = prs.slides.add_slide(blank)
    set_bg(s6, BG_LIGHT)
    add_header(
        s6,
        "ROLE WORKFLOW 2A: DOCTOR / CLINICIAN",
        "Doctor Workflow — Patient Queue, Screening Tests & Lab Orders",
        "Strict HIPAA privacy isolation ensures each doctor views and manages ONLY consultations assigned to them.",
        badge_color=BLUE
    )

    add_step_card(s6, 0.65, 1.68, 5.88, 2.15, "STEP 1", "Sign In & Select Paid Patient Consultation", [
        "Log in (e.g., dr.kapoor@phonedetox.org / dr.sharma@phonedetox.org).",
        "Auto-routes to CLINICIAN EMR showing strictly your assigned patient queue.",
        "Inspect Consultation ID (e.g., CONS-2026-8904), Payment Status, and Intake Notes.",
        "Verify only patients who booked with you appear (zero cross-doctor data leakage)."
    ], accent=BLUE)

    add_step_card(s6, 6.80, 1.68, 5.88, 2.15, "STEP 2", "Manage Weekly Slots & Reschedule Visits", [
        "Click My Schedule / Block Dates to customize working weekdays & slot durations.",
        "Block specific dates or individual time slots for leave / unavailability.",
        "Click Reschedule Slot on an appointment to move a patient to a newly open slot.",
        "Click Start HD Video Call anytime for live tele-psychiatry sessions."
    ], accent=INDIGO)

    add_step_card(s6, 0.65, 4.02, 5.88, 2.15, "STEP 3", "Prescribe Screening Tests & Review Ratings", [
        "Select 1 or more Psychological Screeners (SAS-SV, IAT-20, PHQ-9, PSQI, etc.).",
        "Patient's portal unlocks ONLY the specific screening tests you prescribed.",
        "Once patient completes them, inspect Total Score, Severity & Item-by-Item Ratings.",
        "Use clinical findings to guide targeted behavioral & medical workup."
    ], accent=BLUE)

    add_step_card(s6, 6.80, 4.02, 5.88, 2.15, "STEP 4", "Order Clinical Laboratory / Medical Tests", [
        "Scroll to Medical & Clinical Laboratory Tests section in Clinician EMR.",
        "Check panels (CBC, Vitamin D & B12, Thyroid TSH/FT4, Cortisol, LFT, Urine Tox).",
        "Add clinical indication note & click Order Selected Lab Tests.",
        "Orders sync directly to the Clinical Lab Portal queue for sample collection."
    ], accent=GREEN)

    add_credentials_strip(s6, "Clinician Logins: dr.sharma@phonedetox.org / dr.kapoor@phonedetox.org  |  Privacy: 100% Patient-to-Treating-Doctor Scoped")
    add_footer(s6, 6)

    # =========================================================================
    # SLIDE 7: Doctor / Clinician Workflow — Part 2 (Results, Rx & Payouts)
    # =========================================================================
    s7 = prs.slides.add_slide(blank)
    set_bg(s7, BG_LIGHT)
    add_header(
        s7,
        "ROLE WORKFLOW 2B: DOCTOR / CLINICIAN",
        "Doctor Workflow — Lab Reports, Therapies, E-Prescription & Earnings",
        "Close the clinical loop with verified lab results, CBT therapy assignments, printable PDF prescriptions & payout tracking.",
        badge_color=BLUE
    )

    add_step_card(s7, 0.65, 1.68, 5.88, 2.15, "STEP 5", "Review Synced Lab Results & Summary Report", [
        "Once Clinical Lab Tech publishes results, Clinician EMR updates live.",
        "See status flags (Normal / Negative, Abnormal / Review Required, Critical Alert).",
        "Click Report or Full Lab Summary Report to inspect observed vs normal values.",
        "Review Pathologist Impression or click Print / PDF Report for medical records."
    ], accent=GREEN)

    add_step_card(s7, 6.80, 1.68, 5.88, 2.15, "STEP 6", "Prescribe Behavioral Therapies (CBT Modules)", [
        "Select post-screening CBT modules (Urge Surfing, Trigger ID, FOMO Reframe, etc.).",
        "Add personalized therapist instructions and click Prescribe Selected Therapies.",
        "Track pending vs completed therapy status inside the consultation table.",
        "Review patient's written reflection and urge/distress reduction scores (Before -> After)."
    ], accent=INDIGO)

    add_step_card(s7, 0.65, 4.02, 5.88, 2.15, "STEP 7", "SOAP Notes, Hospital E-Prescription & Discharge", [
        "Edit & sign Subjective, Objective, Assessment, and Plan clinical notes.",
        "Set Hospital Name, Med Type, M/A/E/N doses, Before/After Food, Days & Qty.",
        "Click Sign & Print Rx to generate Hospital E-Prescription PDF + Next Review.",
        "When treatment completes, generate & print the Clinical Discharge Summary."
    ], accent=NAVY)

    add_step_card(s7, 6.80, 4.02, 5.88, 2.15, "STEP 8", "Track Personal Earnings & Doctor Revenue Share", [
        "Click MY CONSULTATIONS in the header navigation bar.",
        "Inspect strictly your own consultations, invoice history & active patients.",
        "View My Net Doctor Payout combining Consultation Share + Lab Referral Share.",
        "Includes payouts from Govt / NGO Scheme sponsored visits automatically."
    ], accent=AMBER)

    add_credentials_strip(s7, "Clinical Outcome Loop: Screener Ratings + Medical Lab Reports + CBT Reflections -> Accurate Diagnosis & Printable Medical E-Rx")
    add_footer(s7, 7)

    # =========================================================================
    # SLIDE 8: Clinical Lab Assistant Workflow
    # =========================================================================
    s8 = prs.slides.add_slide(blank)
    set_bg(s8, BG_LIGHT)
    add_header(
        s8,
        "ROLE WORKFLOW 3: CLINICAL LABORATORY TECHNICIAN",
        "Clinical Lab Workflow — Sample Collection, Result Entry & Auto-Flagging",
        "Dedicated pathology workstation (lab@phonedetox.org) with barcode tracking, reference-range validation & summary reports.",
        badge_color=GREEN
    )

    add_step_card(s8, 0.65, 1.68, 3.85, 4.45, "STEP 1–2", "Sign In & Inspect Lab Order Queue", [
        "Sign in via Sign In / Onboard using lab@phonedetox.org (Secret123!) or Admin-issued Lab login.",
        "System routes automatically to CLINICAL LAB PORTAL.",
        "Monitor KPIs: Pending Collection, Collected/Processing, Verified Reports, Abnormal Alerts & Lab Share INR.",
        "Filter orders by Pending, Sample Collected, or Completed, or search by Patient / CONS ID / Test Code."
    ], accent=GREEN)

    add_step_card(s8, 4.74, 1.68, 3.85, 4.45, "STEP 3–4", "Collect Sample & Enter Observed Results", [
        "Click Collect Sample on a Pending order to stamp collection time & generate Specimen Barcode (SPEC-XXXXXX).",
        "Click Enter Results once assay is complete.",
        "Input numeric values against displayed Normal Min–Max ranges, OR pick Negative / Positive for qualitative screens.",
        "System previews live flags (Normal, Negative, Low, High, Positive, Critical) & adds Pathologist Note."
    ], accent=BLUE)

    add_step_card(s8, 8.83, 1.68, 3.85, 4.45, "STEP 5–6", "Publish Report & Track Lab Revenue Split", [
        "Click Verify & Publish Lab Report to assign Report ID (LAB-RPT-2026-XXXX).",
        "Published results immediately appear in both the Ordering Doctor's EMR and Patient Dashboard.",
        "Click Report to open Clinical Laboratory Summary Report & Print / Save PDF.",
        "Verify exact test revenue split (Doctor %, Clinic/Lab %, Hospital %, Platform Fee %) on report."
    ], accent=NAVY)

    add_credentials_strip(s8, "Demo Lab Account: lab@phonedetox.org / Secret123!  |  Role Scope: Sees all clinic lab queues; blocked from Admin Portal (HTTP 403).")
    add_footer(s8, 8)

    # =========================================================================
    # SLIDE 9: Adult Patient Workflow — Part 1 (Registration, Booking & Testing)
    # =========================================================================
    s9 = prs.slides.add_slide(blank)
    set_bg(s9, BG_LIGHT)
    add_header(
        s9,
        "ROLE WORKFLOW 4A: ADULT PATIENT",
        "Adult Patient — Sign Up (Auto-Approve / OTP), Booking & Diagnostics",
        "Seamless onboarding (instant auto-approval when OTP is OFF, or 6-digit Email OTP when ON), slot booking & prescribed tests.",
        badge_color=INDIGO
    )

    add_step_card(s9, 0.65, 1.68, 5.88, 2.15, "STEP 1", "Sign Up (OTP Off = Auto-Approve) or Sign In", [
        "Open PATIENT REGISTER (or Quick Register in Find Doctors) & submit intake.",
        "If OTP is OFF: Instant Auto-Approval activates account & signs in immediately.",
        "If OTP is ON: Enter 6-digit Email OTP -> wait for Admin approval (if enabled).",
        "Existing users sign in cleanly via Sign In / Onboard (or Find Doctors modal)."
    ], accent=BLUE)

    add_step_card(s9, 6.80, 1.68, 5.88, 2.15, "STEP 2", "Find Doctor & Check Real-Time Slots", [
        "Open FIND DOCTORS -> filter specialists by Clinical Focus, Specialty or Mode.",
        "Choose a Consultation Date -> view live unblocked/available slots in IST.",
        "Click Book Consultation with Dr. ... to launch Healthcare Payment Gateway.",
        "Booked slot is immediately locked against double booking."
    ], accent=INDIGO)

    add_step_card(s9, 0.65, 4.02, 5.88, 2.15, "STEP 3", "Checkout: Paid Gateway or ₹0 Approved Scheme", [
        "Choose UPI / QR, Debit/Credit Card, Net Banking, or Clinic Cash token.",
        "If Admin approved you under a Govt / NGO Scheme, Approved Scheme tab auto-applies.",
        "Verified scheme shows ₹0 (100% Free) or Subsidized Co-pay + Sponsor coverage.",
        "Download official GST Medical Invoice & proceed to Dashboard."
    ], accent=GREEN)

    add_step_card(s9, 6.80, 4.02, 5.88, 2.15, "STEP 4", "Complete Prescribed Screeners & Track Labs", [
        "Open ADULT CBT Dashboard -> view My Paid Consultations & Prescribed Screenings.",
        "Attempt ONLY the screening tests prescribed for your Consultation ID.",
        "Track Doctor-Ordered Medical Lab Tests (`Sample Pending` vs `Report Ready`).",
        "Click Summary Report to inspect & print your verified Lab Test PDF."
    ], accent=NAVY)

    add_credentials_strip(s9, "Demo Patient Login: adult@example.com / Secret123!  |  Patient Privacy: Strictly sees ONLY own consultations, bills, tests & prescriptions.")
    add_footer(s9, 9)

    # =========================================================================
    # SLIDE 10: Adult Patient Workflow — Part 2 (Therapies, Rx & Recovery)
    # =========================================================================
    s10 = prs.slides.add_slide(blank)
    set_bg(s10, BG_LIGHT)
    add_header(
        s10,
        "ROLE WORKFLOW 4B: ADULT PATIENT",
        "Adult Patient — Therapies, E-Prescription, Video Consults & Offline Forest",
        "Active daily recovery ecosystem combining prescribed CBT workbooks, signed medicines, and real-world NGO incentives.",
        badge_color=INDIGO
    )

    add_step_card(s10, 0.65, 1.68, 5.88, 2.15, "STEP 5", "Complete Prescribed CBT Therapies", [
        "Find Doctor-Prescribed Therapies card inside your consultation block.",
        "Click Start Therapy -> read clinical psychoeducation workbook & exercises.",
        "Rate Before/After Urge Distress (1–10) and write your guided reflection.",
        "Earn +15 Detox Coins and sync completion live to your treating Doctor."
    ], accent=INDIGO)

    add_step_card(s10, 6.80, 1.68, 5.88, 2.15, "STEP 6", "View Medicines, Print Rx PDF & Tele-Consult", [
        "View issued Medical Prescription summary right inside your consultation card.",
        "Click View & Print Rx or Download PDF anytime for pharmacy fulfillment.",
        "Click Join Video Room at your scheduled time for 45-min WebRTC tele-consult.",
        "Need a time change? Click Reschedule to pick another available slot."
    ], accent=BLUE)

    add_step_card(s10, 0.65, 4.02, 5.88, 2.15, "STEP 7", "Daily Check-Ins, Urge Surfer & Deep Work", [
        "Log daily screen minutes, social/gaming usage, night unlocks & shutoff time.",
        "Use Urge Surfer modal during cravings to ride out 90-second dopamine spikes.",
        "Launch Focus Timer (Deep Work Pomodoro) to rebuild sustained attention.",
        "Monitor your Daily Quota compliance & detox streak counter."
    ], accent=GREEN)

    add_step_card(s10, 6.80, 4.02, 5.88, 2.15, "STEP 8", "Offline Forest & My Bills & Visits", [
        "Every quota-compliant day waters your virtual tree towards a 30-day streak.",
        "Hit 30 days -> Partner NGO plants a geo-tagged real tree in Offline Forest!",
        "Check MY BILLS & VISITS anytime for GST invoices & appointment status.",
        "Optional: Donate or explore subsidized youth sponsorships under CARE FUND (80G)."
    ], accent=AMBER)

    add_credentials_strip(s10, "24/7 Patient Safety: Crisis Helpline button (14416 Tele-MANAS / 988) is permanently accessible across every patient screen.")
    add_footer(s10, 10)

    # =========================================================================
    # SLIDE 11: Parent / Guardian & Teen / Child Family Care Workflow
    # =========================================================================
    s11 = prs.slides.add_slide(blank)
    set_bg(s11, BG_LIGHT)
    add_header(
        s11,
        "ROLE WORKFLOW 5: PARENT / GUARDIAN & CHILD / TEEN",
        "Family Care — Linking Child/Teen Accounts, Digital Pacts & Escalations",
        "Collaborative family smartphone governance replacing device confiscation with transparent boundaries and specialist support.",
        badge_color=AMBER
    )

    add_step_card(s11, 0.65, 1.68, 5.88, 2.15, "STEP 1", "Parent Onboarding & Child / Teen Pairing", [
        "Register as Parent / Guardian -> Auto-Approved immediately if OTP is OFF (or via OTP).",
        "Log in (e.g., parent@example.com) -> auto-routes to FAMILY PACTS Portal.",
        "Pair child/teen profile (e.g., aarav@example.com) under verified family care.",
        "Teens/Children sign in to view shared streak goals without punitive surveillance."
    ], accent=AMBER)

    add_step_card(s11, 6.80, 1.68, 5.88, 2.15, "STEP 2", "Co-Design Screen Quotas & Bedtime Curfews", [
        "Set agreed daily screen-time limits (e.g., 90–120 mins/day) & study hours.",
        "Configure physical 10 PM living-room device dock / nocturnal screen curfews.",
        "Monitor teen's daily telemetry check-ins, focus streaks & Offline Forest tree progress.",
        "Reward consistent boundary compliance through milestone incentives."
    ], accent=BLUE)

    add_step_card(s11, 0.65, 4.02, 5.88, 2.15, "STEP 3", "Complete Parent Surveys & Adolescent Booking", [
        "Book Adolescent Counselor or Child Psychiatrist under FIND DOCTORS.",
        "Complete prescribed Parent Observation Screeners (PARENT_SURVEY, IGDS9-SF).",
        "Track prescribed pediatric medical lab workups (CBC, Vitamin D, Thyroid) & Reports.",
        "Approve/co-sign adolescent CBT exercises & medication plans."
    ], accent=GREEN)

    add_step_card(s11, 6.80, 4.02, 5.88, 2.15, "STEP 4", "Billing, Subsidies & Crisis Escalation Shield", [
        "View family consultation invoices & status under MY BILLS & VISITS.",
        "Eligible student/youth families can apply Admin-Approved NGO / Govt Schemes.",
        "Severe screening flags trigger automatic Super Admin & Clinician safety review.",
        "Instant 1-click access to Tele-MANAS (14416) & Child/Family support lines."
    ], accent=NAVY)

    add_credentials_strip(s11, "Family Logins: parent@example.com (Guardian) & aarav@example.com (Child)  |  Unified care connecting Family, Doctor, Lab & Recovery.")
    add_footer(s11, 11)

    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    prs.save(output_path)
    print(f"Presentation saved successfully to: {output_path}")


if __name__ == "__main__":
    out_file = os.path.join(os.path.dirname(__file__), "PhoneDeAddict_Role_Workflow_Guide.pptx")
    create_role_workflow_presentation(out_file)
