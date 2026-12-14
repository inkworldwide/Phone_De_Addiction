import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

def create_presentation(output_path):
    prs = Presentation()
    # 16:9 Widescreen layout
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # Color Palette
    COLOR_NAVY = RGBColor(15, 23, 42)       # Slate 900
    COLOR_DARK_BLUE = RGBColor(30, 41, 59)  # Slate 800
    COLOR_CARD_BG = RGBColor(255, 255, 255) # Pure White
    COLOR_BG_LIGHT = RGBColor(248, 250, 252)# Slate 50
    COLOR_INDIGO = RGBColor(79, 70, 229)    # Indigo 600
    COLOR_EMERALD = RGBColor(16, 185, 129)  # Emerald 500
    COLOR_EMERALD_DARK = RGBColor(5, 150, 105) # Emerald 600
    COLOR_ROSE = RGBColor(225, 29, 72)      # Rose 600
    COLOR_TEXT_MAIN = RGBColor(15, 23, 42)  # Slate 900
    COLOR_TEXT_MUTED = RGBColor(100, 116, 139) # Slate 500
    COLOR_BORDER = RGBColor(226, 232, 240)  # Slate 200

    def add_header(slide, title_text, category_text="PHONE DE-ADDICTION PLATFORM"):
        # Top Category / Ribbon
        cat_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.7), Inches(0.3))
        cat_tf = cat_box.text_frame
        cat_tf.word_wrap = True
        p_cat = cat_tf.paragraphs[0]
        p_cat.text = category_text.upper()
        p_cat.font.size = Pt(10)
        p_cat.font.bold = True
        p_cat.font.color.rgb = COLOR_INDIGO
        p_cat.font.name = "Arial"

        # Main Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.65), Inches(11.7), Inches(0.7))
        title_tf = title_box.text_frame
        title_tf.word_wrap = True
        p_title = title_tf.paragraphs[0]
        p_title.text = title_text
        p_title.font.size = Pt(22)
        p_title.font.bold = True
        p_title.font.color.rgb = COLOR_NAVY
        p_title.font.name = "Arial"

    def add_footer(slide, current_slide, total_slides=14):
        footer_box = slide.shapes.add_textbox(Inches(0.8), Inches(6.9), Inches(11.7), Inches(0.35))
        footer_tf = footer_box.text_frame
        p_foot = footer_tf.paragraphs[0]
        p_foot.text = f"Phone De-Addiction & Behavioral Wellness Platform  |  HIPAA & DPDP Act 2023 Compliant  |  Slide {current_slide} of {total_slides}"
        p_foot.font.size = Pt(9)
        p_foot.font.color.rgb = COLOR_TEXT_MUTED
        p_foot.font.name = "Arial"

    def set_slide_background(slide, color):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
        bg.fill.solid()
        bg.fill.fore_color.rgb = color
        bg.line.color.rgb = color
        # Send to back if needed

    # ==========================================
    # SLIDE 1: Title Slide (Dark Hero Style)
    # ==========================================
    slide1 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide1, COLOR_NAVY)

    # Accent Pill
    pill = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.5), Inches(4.5), Inches(0.4))
    pill.fill.solid()
    pill.fill.fore_color.rgb = RGBColor(30, 41, 59)
    pill.line.color.rgb = COLOR_INDIGO
    pill_tf = pill.text_frame
    p_pill = pill_tf.paragraphs[0]
    p_pill.text = "EVIDENCE-BASED DIGITAL THERAPEUTICS"
    p_pill.font.size = Pt(10)
    p_pill.font.bold = True
    p_pill.font.color.rgb = RGBColor(165, 180, 252)
    p_pill.font.name = "Arial"
    p_pill.alignment = PP_ALIGN.CENTER

    # Title
    t_box = slide1.shapes.add_textbox(Inches(0.8), Inches(2.1), Inches(11.7), Inches(2.2))
    t_tf = t_box.text_frame
    t_tf.word_wrap = True
    p1 = t_tf.paragraphs[0]
    p1.text = "Phone De-Addiction & Behavioral Wellness Platform"
    p1.font.size = Pt(36)
    p1.font.bold = True
    p1.font.color.rgb = RGBColor(255, 255, 255)
    p1.font.name = "Arial"

    p2 = t_tf.add_paragraph()
    p2.text = "Full-Stack System Architecture, Clinical Safety Protocols, Stakeholder Workflows & Production Implementation"
    p2.font.size = Pt(18)
    p2.font.color.rgb = RGBColor(203, 213, 225)
    p2.font.name = "Arial"
    p2.space_before = Pt(14)

    # Badges row
    badges = [
        ("Architecture", ".NET 10 Clean DDD & PostgreSQL 18"),
        ("Clinical Norms", "9 Validated Assessment Engines"),
        ("Family Supervision", "Co-Signed Digital Screen Pacts"),
        ("Compliance", "DPDP Act 2023 & HIPAA Segregation")
    ]
    for i, (b_title, b_desc) in enumerate(badges):
        bx = Inches(0.8 + i * 2.95)
        b_box = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, bx, Inches(4.7), Inches(2.8), Inches(1.5))
        b_box.fill.solid()
        b_box.fill.fore_color.rgb = RGBColor(30, 41, 59)
        b_box.line.color.rgb = RGBColor(51, 65, 85)
        btf = b_box.text_frame
        btf.margin_top = Inches(0.2)
        btf.margin_left = Inches(0.2)
        btf.margin_right = Inches(0.2)
        bp1 = btf.paragraphs[0]
        bp1.text = b_title.upper()
        bp1.font.size = Pt(11)
        bp1.font.bold = True
        bp1.font.color.rgb = COLOR_EMERALD
        bp1.font.name = "Arial"
        bp2 = btf.add_paragraph()
        bp2.text = b_desc
        bp2.font.size = Pt(12)
        bp2.font.color.rgb = RGBColor(241, 245, 249)
        bp2.font.name = "Arial"
        bp2.space_before = Pt(6)

    # ==========================================
    # SLIDE 2: Executive Problem & Solution
    # ==========================================
    slide2 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide2, COLOR_BG_LIGHT)
    add_header(slide2, "Executive Overview: The Challenge & The Therapeutic Solution", "Market & Clinical Context")
    add_footer(slide2, 2)

    # Left Column: The Crisis
    c1 = slide2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.5), Inches(5.6), Inches(5.1))
    c1.fill.solid()
    c1.fill.fore_color.rgb = COLOR_CARD_BG
    c1.line.color.rgb = COLOR_BORDER
    tf1 = c1.text_frame
    tf1.margin_left = tf1.margin_right = tf1.margin_top = Inches(0.3)
    p = tf1.paragraphs[0]
    p.text = "THE PROBLEM: COMPULSIVE DEVICE USE"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_ROSE

    items1 = [
        ("Neurological Hijack", "Infinite scroll, variable reward schedules, and algorithmic hooks trigger continuous dopamine surges, creating compulsive behavioral loops."),
        ("Sleep Phase Displacement", "Blue light exposure and nighttime notifications delay melatonin onset, causing severe insomnia and cognitive fatigue."),
        ("Psychological Comorbidity", "Strong bidirectional correlation with Generalized Anxiety (GAD-7) and Major Depression (PHQ-9) as an avoidant coping mechanism."),
        ("Parent-Child Conflict", "Unregulated screen friction leads to home aggression, deceit, and communication breakdown lacking collaborative boundaries.")
    ]
    for title, desc in items1:
        p_t = tf1.add_paragraph()
        p_t.text = f"• {title}: "
        p_t.font.bold = True
        p_t.font.size = Pt(11)
        p_t.font.color.rgb = COLOR_NAVY
        p_t.space_before = Pt(10)
        p_d = tf1.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(10.5)
        p_d.font.color.rgb = COLOR_TEXT_MUTED

    # Right Column: The Solution
    c2 = slide2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(1.5), Inches(5.7), Inches(5.1))
    c2.fill.solid()
    c2.fill.fore_color.rgb = COLOR_CARD_BG
    c2.line.color.rgb = COLOR_BORDER
    tf2 = c2.text_frame
    tf2.margin_left = tf2.margin_right = tf2.margin_top = Inches(0.3)
    p = tf2.paragraphs[0]
    p.text = "THE SOLUTION: INTEGRATED BEHAVIORAL PLATFORM"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_EMERALD_DARK

    items2 = [
        ("Scientifically Normed Screeners", "9 validated diagnostic instruments with deterministic scoring, normative gender cutoffs, and acute risk triage."),
        ("CBT & 2-Minute SOS Urge Surfing", "Evidence-based Marlatt & Gordon urge-surfing suites with 4x4 box breathing and 5-4-3-2-1 sensory grounding."),
        ("Collaborative Screen Pacts", "Co-signed parent-teen behavioral contracts with verified digital signatures and extra-time request workflows."),
        ("Clinician EMR & Tele-Health", "Pre-session 1-page intake briefs, WebRTC tele-consultations, and signed immutable SOAP clinical notes.")
    ]
    for title, desc in items2:
        p_t = tf2.add_paragraph()
        p_t.text = f"✓ {title}: "
        p_t.font.bold = True
        p_t.font.size = Pt(11)
        p_t.font.color.rgb = COLOR_NAVY
        p_t.space_before = Pt(10)
        p_d = tf2.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(10.5)
        p_d.font.color.rgb = COLOR_TEXT_MUTED

    # ==========================================
    # SLIDE 3: System Architecture & Tech Stack
    # ==========================================
    slide3 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide3, COLOR_BG_LIGHT)
    add_header(slide3, "Enterprise Full-Stack Architecture (.NET 10 + PostgreSQL 18 + React)", "System Architecture")
    add_footer(slide3, 3)

    arch_layers = [
        ("Domain Layer (Core)", "Pure business entities and zero external dependencies.\n• Entities: User, AssessmentSession, FamilyPact, ClinicalNote, VirtualForest\n• Enums: SeverityGrade, PactStatus, IncidentType, AssessmentCode\n• Immutable Clinical Invariants and Value Objects"),
        ("Application Layer (Use Cases)", "Orchestrates clinical workflows, scoring rules, and commands.\n• AssessmentScoringEngine: Deterministic cutoffs (SAS-SV, BSMAS, IGDS9)\n• Safety Interceptors: Automated PHQ-09 emergency crisis gate\n• DTO Contracts: Request/Response records, FluentValidation mappings"),
        ("Infrastructure Layer (Data)", "Enterprise persistence and external service integrations.\n• PostgreSQL 18 with Entity Framework Core (40+ normalized tables)\n• DbSeeder: Automated seeding of 10 roles, 6 personas, 9 assessments\n• BCrypt Password Hashing & HMAC-SHA256 JWT Token Generation"),
        ("Presentation Layer (Web & API)", "Modern user interfaces and secure REST APIs.\n• ASP.NET Core Web API on .NET 10 with Swagger / OpenAPI 3.0\n• React 19 + TypeScript + Vite + Tailwind CSS SPA Client\n• WebRTC in-browser tele-health room with audio/video and mute toggles")
    ]

    for i, (layer_title, layer_desc) in enumerate(arch_layers):
        y = Inches(1.5 + i * 1.3)
        l_shape = slide3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), y, Inches(11.7), Inches(1.15))
        l_shape.fill.solid()
        l_shape.fill.fore_color.rgb = COLOR_CARD_BG
        l_shape.line.color.rgb = COLOR_BORDER
        ltf = l_shape.text_frame
        ltf.margin_left = Inches(0.3)
        ltf.margin_top = Inches(0.18)
        lp1 = ltf.paragraphs[0]
        lp1.text = layer_title
        lp1.font.size = Pt(12)
        lp1.font.bold = True
        lp1.font.color.rgb = COLOR_INDIGO
        lp2 = ltf.add_paragraph()
        lp2.text = layer_desc
        lp2.font.size = Pt(10)
        lp2.font.color.rgb = COLOR_TEXT_MUTED
        lp2.space_before = Pt(3)

    # ==========================================
    # SLIDE 4: The 9 Diagnostic Screening Engines
    # ==========================================
    slide4 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide4, COLOR_BG_LIGHT)
    add_header(slide4, "The 9 Diagnostic Assessment Engines & Deterministic Scoring", "Clinical Assessment")
    add_footer(slide4, 4)

    tests = [
        ("SAS-SV", "Smartphone Addiction Scale", "10 Items", "M >= 31, F >= 33 (Non-binary default 31)", "Validated"),
        ("BSMAS", "Bergen Social Media Scale", "6 Items", "Cutoff >= 19 indicates high compulsion", "Validated"),
        ("IGDS9-SF", "Internet Gaming Disorder", "9 Items", ">= 5 criteria scored 4 or 5 (DSM-5 standard)", "Validated"),
        ("PHQ9 & GAD7", "Mood & Anxiety Dual Screener", "16 Items", "PHQ-09 > 0 triggers emergency crisis gate", "Validated"),
        ("COGNITIVE ASRS", "Adult ADHD & Digital Brain Fog", "6 Items", "Adapted WHO v1.1 task-switching index", "Validated"),
        ("IAT-20", "Internet Addiction Test (Young)", "20 Items", "Items 1-10 loaded; 11-20 quarantined", "Pending Clinical"),
        ("PARENT SURVEY", "Child Behavioral Observation", "12 Items", "Items 1-6 loaded; 7-12 quarantined", "Pending Clinical"),
        ("NMP-Q", "Nomophobia Questionnaire", "20 Items", "Items 1-6 loaded; 7-20 quarantined", "Pending Clinical"),
        ("SLEEP PSQI", "Screen-Induced Insomnia", "8 Items", "Adapted sleep latency screener", "Pending Clinical")
    ]

    for i, (code, name, items, cutoff, status) in enumerate(tests):
        row = i // 3
        col = i % 3
        x = Inches(0.8 + col * 3.95)
        y = Inches(1.5 + row * 1.7)
        box = slide4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, Inches(3.8), Inches(1.55))
        box.fill.solid()
        box.fill.fore_color.rgb = COLOR_CARD_BG
        box.line.color.rgb = COLOR_BORDER
        btf = box.text_frame
        btf.margin_left = Inches(0.2)
        btf.margin_top = Inches(0.18)
        bp1 = btf.paragraphs[0]
        bp1.text = f"{code}  •  {items}"
        bp1.font.size = Pt(11)
        bp1.font.bold = True
        bp1.font.color.rgb = COLOR_INDIGO if status == "Validated" else COLOR_ROSE

        bp2 = btf.add_paragraph()
        bp2.text = name
        bp2.font.size = Pt(11)
        bp2.font.bold = True
        bp2.font.color.rgb = COLOR_NAVY
        bp2.space_before = Pt(2)

        bp3 = btf.add_paragraph()
        bp3.text = f"Cutoff: {cutoff}"
        bp3.font.size = Pt(9.5)
        bp3.font.color.rgb = COLOR_TEXT_MUTED
        bp3.space_before = Pt(3)

        bp4 = btf.add_paragraph()
        bp4.text = f"Status: {status.upper()}"
        bp4.font.size = Pt(9)
        bp4.font.bold = True
        bp4.font.color.rgb = COLOR_EMERALD_DARK if status == "Validated" else COLOR_ROSE

    # ==========================================
    # SLIDE 5: Critical Clinical Safety Gate
    # ==========================================
    slide5 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide5, COLOR_BG_LIGHT)
    add_header(slide5, "Critical Safety Protocol: PHQ-09 Self-Harm Crisis Interceptor", "Clinical Safety & Risk Governance")
    add_footer(slide5, 5)

    # Left: Trigger Logic
    g1 = slide5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.5), Inches(5.6), Inches(5.1))
    g1.fill.solid()
    g1.fill.fore_color.rgb = COLOR_CARD_BG
    g1.line.color.rgb = COLOR_ROSE
    gtf1 = g1.text_frame
    gtf1.margin_left = gtf1.margin_right = gtf1.margin_top = Inches(0.3)
    gp1 = gtf1.paragraphs[0]
    gp1.text = "THE ZERO-FAILURE SAFETY RULE"
    gp1.font.size = Pt(13)
    gp1.font.bold = True
    gp1.font.color.rgb = COLOR_ROSE

    safety_rules = [
        ("The Trigger Condition", "PHQ-9 Question 9 asks about 'thoughts that you would be better off dead, or of hurting yourself in some way'. If score > 0, emergency protocol activates immediately."),
        ("Non-Dismissible Interception", "The patient is blocked from standard assessment scoring and presented with a prominent, high-contrast Emergency Crisis Modal."),
        ("Multi-Country Emergency Helplines", "Displays immediate one-touch dial numbers:\n• Tele-MANAS (Govt of India 24/7): 14416 / 1800-891-4416\n• Vandrevala Foundation: 9999 666 555\n• US/Canada Suicide & Crisis: 988\n• Emergency Police/Ambulance: 112 / 911"),
        ("No False Emergency Dispatch Claims", "The system never falsely claims emergency services have been dispatched without verified API integration.")
    ]
    for r_title, r_desc in safety_rules:
        p_t = gtf1.add_paragraph()
        p_t.text = f"• {r_title}: "
        p_t.font.bold = True
        p_t.font.size = Pt(11)
        p_t.font.color.rgb = COLOR_NAVY
        p_t.space_before = Pt(8)
        p_d = gtf1.add_paragraph()
        p_d.text = r_desc
        p_d.font.size = Pt(10)
        p_d.font.color.rgb = COLOR_TEXT_MUTED

    # Right: Automated Escalation Queue
    g2 = slide5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(1.5), Inches(5.7), Inches(5.1))
    g2.fill.solid()
    g2.fill.fore_color.rgb = COLOR_CARD_BG
    g2.line.color.rgb = COLOR_BORDER
    gtf2 = g2.text_frame
    gtf2.margin_left = gtf2.margin_right = gtf2.margin_top = Inches(0.3)
    gp2 = gtf2.paragraphs[0]
    gp2.text = "SUPERVISOR TRIAGE & AUDIT QUEUE"
    gp2.font.size = Pt(13)
    gp2.font.bold = True
    gp2.font.color.rgb = COLOR_INDIGO

    escalation_items = [
        ("Automatic Record Creation", "A high-priority record is written to 'ClinicalEscalations' table with PatientUserId, Timestamp, and TriggerReason."),
        ("Super Admin Real-Time Queue", "Appears at the very top of the Admin Command Center with a glowing red alert pill for immediate supervisor review."),
        ("Supervisor Resolution Ledger", "Duty psychologist/supervisor enters mandatory outreach notes (e.g. 'Safety plan agreed; family notified') before closing the ticket."),
        ("Permanent Medico-Legal Audit Trail", "All timestamps, user IDs, and resolution notes are preserved in tamper-evident logs for legal and regulatory compliance.")
    ]
    for r_title, r_desc in escalation_items:
        p_t = gtf2.add_paragraph()
        p_t.text = f"✓ {r_title}: "
        p_t.font.bold = True
        p_t.font.size = Pt(11)
        p_t.font.color.rgb = COLOR_NAVY
        p_t.space_before = Pt(8)
        p_d = gtf2.add_paragraph()
        p_d.text = r_desc
        p_d.font.size = Pt(10)
        p_d.font.color.rgb = COLOR_TEXT_MUTED

    # ==========================================
    # SLIDE 6: Adult Patient Recovery Suite
    # ==========================================
    slide6 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide6, COLOR_BG_LIGHT)
    add_header(slide6, "Adult Recovery Suite: CBT Workbooks & 2-Minute SOS Urge Surfer", "Adult Patient Portal")
    add_footer(slide6, 6)

    adult_features = [
        ("2-Minute SOS Urge Surfer", "Interactive 120-second craving diffuser based on Marlatt's relapse prevention model.\n• Animated 4x4 Box Breathing visualizer (Inhale 4s, Hold 4s, Exhale 4s, Rest 4s)\n• 5-4-3-2-1 Sensory Grounding tab to redirect prefrontal cortex attention\n• Pre & Post Craving Intensity slider (1-10) with +25 Detox Coin reward"),
        ("Pomodoro Focus Timer", "Deep Work sprint manager designed to break phone interruption cycles.\n• Select sprint duration (25m, 45m, 60m) with full-screen countdown\n• Distraction Urge Counter: User taps 'Resisted Urge' to build impulse resistance\n• Logs completed minutes directly to the patient's recovery trajectory"),
        ("Structured CBT Workbooks", "Evidence-based cognitive behavioral modules authored for smartphone dependency.\n• Module 1: Anatomy of an Urge & Dopamine Loops\n• Module 2: Cognitive Reframing of Online FOMO\n• Module 3: Digital Environmental Redesign (Grayscale mode, notification audit)"),
        ("Daily Screen Quota Tracking", "Comprehensive digital wellness check-in against personal limits.\n• Tracks total minutes, social media, mobile gaming, and entertainment\n• Monitors nighttime unlocks (12 AM - 4 AM) and phone curfew compliance\n• Feeds directly into longitudinal progress graphs and clinician intake briefs")
    ]

    for i, (f_title, f_desc) in enumerate(adult_features):
        row = i // 2
        col = i % 2
        x = Inches(0.8 + col * 5.95)
        y = Inches(1.5 + row * 2.55)
        box = slide6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, Inches(5.8), Inches(2.4))
        box.fill.solid()
        box.fill.fore_color.rgb = COLOR_CARD_BG
        box.line.color.rgb = COLOR_BORDER
        btf = box.text_frame
        btf.margin_left = Inches(0.25)
        btf.margin_top = Inches(0.2)
        bp1 = btf.paragraphs[0]
        bp1.text = f_title
        bp1.font.size = Pt(13)
        bp1.font.bold = True
        bp1.font.color.rgb = COLOR_INDIGO
        bp2 = btf.add_paragraph()
        bp2.text = f_desc
        bp2.font.size = Pt(10.5)
        bp2.font.color.rgb = COLOR_TEXT_MUTED
        bp2.space_before = Pt(6)

    # ==========================================
    # SLIDE 7: Parent-Child Supervision & Screen Pacts
    # ==========================================
    slide7 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide7, COLOR_BG_LIGHT)
    add_header(slide7, "Parental Supervision: QR Linking & Co-Signed Digital Screen Pacts", "Family Supervision Hub")
    add_footer(slide7, 7)

    parent_cards = [
        ("Cryptographic QR Pairing", "Secure parent-child account link without invasive surveillance.\n• Parent generates time-limited 6-character encrypted invite token & QR\n• Minor enters token or scans QR to bind accounts with explicit parental consent\n• Compliant with COPPA, GDPR-K, and India DPDP Act 2023 consent mandates"),
        ("Co-Signed Digital Screen Pact", "Transform coercive restriction into mutual, co-signed agreements.\n• Agreed daily screen quota (e.g. 90 mins) and bedtime curfew (21:30)\n• Study mode lockouts during homework hours (e.g. 16:00 - 18:00)\n• Co-signing workflow: Requires both Parent AND Child digital signatures to activate"),
        ("Extra-Time Bypass Workflow", "Frictionless time request system that rewards transparent communication.\n• Child requests +30 mins specifying reason (Homework, School Project, Gaming)\n• Parent receives real-time notification with 1-click Approve or Deny\n• Logs approvals to prevent bedtime manipulation and arguments"),
        ("Behavioral Incident Journal", "Structured observational diary for family therapy sessions.\n• Parent logs incident type (Screen Refusal, Night Sneaking, Verbal Aggression)\n• Records intensity rating (1-5) and emotional triggers\n• Automatically feeds into the treating psychologist's intake brief")
    ]

    for i, (p_title, p_desc) in enumerate(parent_cards):
        row = i // 2
        col = i % 2
        x = Inches(0.8 + col * 5.95)
        y = Inches(1.5 + row * 2.55)
        box = slide7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, Inches(5.8), Inches(2.4))
        box.fill.solid()
        box.fill.fore_color.rgb = COLOR_CARD_BG
        box.line.color.rgb = COLOR_BORDER
        btf = box.text_frame
        btf.margin_left = Inches(0.25)
        btf.margin_top = Inches(0.2)
        bp1 = btf.paragraphs[0]
        bp1.text = p_title
        bp1.font.size = Pt(13)
        bp1.font.bold = True
        bp1.font.color.rgb = COLOR_EMERALD_DARK
        bp2 = btf.add_paragraph()
        bp2.text = p_desc
        bp2.font.size = Pt(10.5)
        bp2.font.color.rgb = COLOR_TEXT_MUTED
        bp2.space_before = Pt(6)

    # ==========================================
    # SLIDE 8: Clinician Portal & Immutable SOAP Notes
    # ==========================================
    slide8 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide8, COLOR_BG_LIGHT)
    add_header(slide8, "Clinician Portal: 1-Page Intake Briefs & Immutable Signed SOAP Notes", "Clinician EMR & Tele-Health")
    add_footer(slide8, 8)

    clin_features = [
        ("1-Page Automated Diagnostic Intake Brief", "Saves 20 minutes of initial session intake questioning.\n• Aggregates historical screener scores: SAS-SV (44/60), GAD-7 (14/21)\n• Displays radar chart of physical symptoms, withdrawal, tolerance, and sleep disturbance\n• Highlights average daily hours (5.2h) and night unlocks (4-6 unlocks between 12 AM - 4 AM)\n• Confirms self-harm triage status (Negative / Escalated)"),
        ("Encrypted WebRTC Tele-Consultation Room", "In-browser tele-health sessions with zero external third-party software downloads.\n• High-definition audio/video stream with participant connection pills\n• Quick mute toggles for mic and camera, plus in-session consultation timer\n• Multi-party family mode: Allows parent and adolescent to join jointly or separately"),
        ("Structured & Immutable Signed SOAP Notes", "Complies with strict medico-legal documentation standards.\n• Structured fields: Subjective (S), Objective (O), Assessment (A), Plan (P)\n• Digital Sign & Lock: Signed with practitioner RCI license registration number\n• Lock Invariant: Original SOAP content is permanently read-only; amendments are appended as timestamped Addenda"),
        ("Digital Pharmacotherapy E-Prescriptions", "Restricted psychiatrist prescribing capability.\n• Prescribes non-habit-forming sleep regulators (e.g. Melatonin 3mg, L-Theanine 200mg)\n• Includes dosage instructions and expiration validity window (30 days)\n• Cryptographically signed with practitioner registration credentials")
    ]

    for i, (c_title, c_desc) in enumerate(clin_features):
        row = i // 2
        col = i % 2
        x = Inches(0.8 + col * 5.95)
        y = Inches(1.5 + row * 2.55)
        box = slide8.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, Inches(5.8), Inches(2.4))
        box.fill.solid()
        box.fill.fore_color.rgb = COLOR_CARD_BG
        box.line.color.rgb = COLOR_BORDER
        btf = box.text_frame
        btf.margin_left = Inches(0.25)
        btf.margin_top = Inches(0.2)
        bp1 = btf.paragraphs[0]
        bp1.text = c_title
        bp1.font.size = Pt(13)
        bp1.font.bold = True
        bp1.font.color.rgb = COLOR_INDIGO
        bp2 = btf.add_paragraph()
        bp2.text = c_desc
        bp2.font.size = Pt(10.5)
        bp2.font.color.rgb = COLOR_TEXT_MUTED
        bp2.space_before = Pt(6)

    # ==========================================
    # SLIDE 9: Gamification & NGO Tree Planting
    # ==========================================
    slide9 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide9, COLOR_BG_LIGHT)
    add_header(slide9, "Gamification: The Offline Forest & Real Tree Planting (NGO)", "Gamification & Impact")
    add_footer(slide9, 9)

    game_items = [
        ("4 Botanical Growth Stages", "Virtual trees progress from Seed -> Sprout -> Sapling -> Mature Tree based on daily quota adherence and offline habit consistency."),
        ("Detox Coins Economy", "Users earn coins for completing 2-min urge surfs (+25), deep work focus sessions (+15), and maintaining consecutive check-in streaks (+10/day)."),
        ("Real Tree Planting via Partner NGO", "When 500 Detox Coins are accumulated, users can pledge a real tree planted by the Green Earth Foundation Trust in the Aravalli reforestation corridor."),
        ("Verifiable Certificate & GPS Tagging", "Generates an official digital planting certificate with verified GPS latitude/longitude coordinates and satellite mapping references."),
        ("Anti-Cheat Invariant Enforcement", "Coins cannot be farmed via rapid artificial inputs; daily check-ins and urge logs are validated against server timestamps to maintain integrity.")
    ]

    for i, (g_title, g_desc) in enumerate(game_items):
        y = Inches(1.5 + i * 1.05)
        box = slide9.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), y, Inches(11.7), Inches(0.95))
        box.fill.solid()
        box.fill.fore_color.rgb = COLOR_CARD_BG
        box.line.color.rgb = COLOR_BORDER
        btf = box.text_frame
        btf.margin_left = Inches(0.3)
        btf.margin_top = Inches(0.15)
        bp1 = btf.paragraphs[0]
        bp1.text = f"🌲 {g_title}"
        bp1.font.size = Pt(12)
        bp1.font.bold = True
        bp1.font.color.rgb = COLOR_EMERALD_DARK
        bp2 = btf.add_paragraph()
        bp2.text = g_desc
        bp2.font.size = Pt(10.5)
        bp2.font.color.rgb = COLOR_TEXT_MUTED
        bp2.space_before = Pt(2)

    # ==========================================
    # SLIDE 10: Billing & NGO Care Fund (Section 80G)
    # ==========================================
    slide10 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide10, COLOR_BG_LIGHT)
    add_header(slide10, "Finance & CSR: Patient Invoicing & NGO Care Fund (80G Tax Receipts)", "Billing & Social Impact")
    add_footer(slide10, 10)

    # Left: Commercial Billing
    b1 = slide10.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.5), Inches(5.6), Inches(5.1))
    b1.fill.solid()
    b1.fill.fore_color.rgb = COLOR_CARD_BG
    b1.line.color.rgb = COLOR_BORDER
    btf1 = b1.text_frame
    btf1.margin_left = btf1.margin_right = btf1.margin_top = Inches(0.3)
    p = btf1.paragraphs[0]
    p.text = "COMMERCIAL CONSULTATION BILLING"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_INDIGO

    comm_items = [
        ("Multi-Method Checkout", "Supports UPI, Net Banking, Credit/Debit Cards, and Wallets for outpatient psychological appointments."),
        ("Automated GST Invoicing", "Generates compliant tax invoices with SAC Code 999312 (Psychological Healthcare Services) and 18% GST itemization."),
        ("Split Payments & Clinician Payouts", "Calculates net platform fees, clinician commissions, and mandatory TDS tax deductions automatically."),
        ("Audit-Ready Receipts", "Provides downloadable, printable PDF-formatted receipts with unique transaction reference IDs.")
    ]
    for title, desc in comm_items:
        p_t = btf1.add_paragraph()
        p_t.text = f"• {title}: "
        p_t.font.bold = True
        p_t.font.size = Pt(11)
        p_t.font.color.rgb = COLOR_NAVY
        p_t.space_before = Pt(10)
        p_d = btf1.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(10.5)
        p_d.font.color.rgb = COLOR_TEXT_MUTED

    # Right: NGO Care Fund (80G)
    b2 = slide10.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(1.5), Inches(5.7), Inches(5.1))
    b2.fill.solid()
    b2.fill.fore_color.rgb = COLOR_CARD_BG
    b2.line.color.rgb = COLOR_BORDER
    btf2 = b2.text_frame
    btf2.margin_left = btf2.margin_right = btf2.margin_top = Inches(0.3)
    p = btf2.paragraphs[0]
    p.text = "NGO CARE FUND & SECTION 80G RECEIPTS"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_EMERALD_DARK

    ngo_items = [
        ("Sponsor a Detox Session", "Allows philanthropists and corporate CSR donors to subsidize therapy for underprivileged students and adolescents."),
        ("PAN-Validated Tax Receipts", "Requires donor PAN number to issue legally compliant Indian Income Tax Section 80G deduction certificates."),
        ("Instant Certificate Generation", "Generates official receipt showing 50% tax exemption entitlement, registration code, and trust details."),
        ("Social Accountability Ledger", "Tracks sponsored session redemption rates to ensure 100% transparent donation deployment.")
    ]
    for title, desc in ngo_items:
        p_t = btf2.add_paragraph()
        p_t.text = f"✓ {title}: "
        p_t.font.bold = True
        p_t.font.size = Pt(11)
        p_t.font.color.rgb = COLOR_NAVY
        p_t.space_before = Pt(10)
        p_d = btf2.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(10.5)
        p_d.font.color.rgb = COLOR_TEXT_MUTED

    # ==========================================
    # SLIDE 11: Super Admin Command Center
    # ==========================================
    slide11 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide11, COLOR_BG_LIGHT)
    add_header(slide11, "Super Admin Command Center: Safety Triage & Compliance Auditing", "System Governance")
    add_footer(slide11, 11)

    admin_cols = [
        ("Crisis Escalation Queue", "Real-time triage ledger for acute self-harm flags.\n• Displays patient identifier, timestamp, and trigger questionnaire\n• On-duty clinical supervisor enters outreach notes before ticket resolution\n• Zero-tolerance policy for unreviewed clinical emergency alerts"),
        ("Clinician Credential Verification", "Rigorous onboarding gate for psychologists and psychiatrists.\n• Validates Rehabilitation Council of India (RCI) license numbers\n• Verifies state medical council registration and degree certificates\n• Only verified practitioners appear in public patient search directory"),
        ("Security & Privacy Audit Ledger", "Comprehensive immutable log of sensitive platform interactions.\n• Records all login events, token refreshes, and role switch operations\n• Tracks clinical record access for HIPAA compliance\n• Logs DPDP Act 2023 consent grants and revocation timestamps")
    ]

    for i, (a_title, a_desc) in enumerate(admin_cols):
        x = Inches(0.8 + i * 3.95)
        box = slide11.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(1.5), Inches(3.8), Inches(5.1))
        box.fill.solid()
        box.fill.fore_color.rgb = COLOR_CARD_BG
        box.line.color.rgb = COLOR_BORDER
        btf = box.text_frame
        btf.margin_left = btf.margin_right = btf.margin_top = Inches(0.25)
        bp1 = btf.paragraphs[0]
        bp1.text = a_title
        bp1.font.size = Pt(13)
        bp1.font.bold = True
        bp1.font.color.rgb = COLOR_INDIGO
        bp2 = btf.add_paragraph()
        bp2.text = a_desc
        bp2.font.size = Pt(11)
        bp2.font.color.rgb = COLOR_TEXT_MUTED
        bp2.space_before = Pt(10)

    # ==========================================
    # SLIDE 12: Automated Quality Assurance & Testing
    # ==========================================
    slide12 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide12, COLOR_BG_LIGHT)
    add_header(slide12, "Verification Suite: 12/12 Automated xUnit Tests Passing (100%)", "Testing & Reliability")
    add_footer(slide12, 12)

    test_groups = [
        ("Clinical Scoring Invariants", [
            ("SasSv_MaleCutoff_Score31OrAbove_IsHighRisk", "Verifies score >= 31 triggers severe triage risk for male respondents."),
            ("SasSv_FemaleCutoff_Score31_IsSubThreshold_Score33_IsHighRisk", "Verifies gender-specific threshold: 31 is sub-threshold; 33 is high risk."),
            ("SasSv_UndisclosedOrNonBinary_AppliesConservativeCutoff", "Guarantees conservative lower threshold (31) without guessing gender."),
            ("Bsmas_SocialMediaAddictionCutoff_Score19OrAbove_IsSevere", "Confirms score 19 triggers high compulsion social media alert."),
            ("Igds9Sf_GamingDisorder_FiveSevereCriteria_TriggersDisorderRisk", "Validates DSM-5 rule requiring >= 5 criteria endorsed at severe level.")
        ]),
        ("Clinical Safety & Domain Invariants", [
            ("PhqGad_SelfHarmQuestion9_TriggersEmergencyCrisisSafetyGate", "Ensures PHQ-09 > 0 activates non-dismissible crisis modal & 4 helplines."),
            ("PhqGad_ZeroSelfHarm_DoesNotTriggerCrisisGate", "Ensures negative response does not generate false emergency alarms."),
            ("ClinicalSoapNote_WhenSigned_IsImmutableAndLocked", "Guarantees signed SOAP notes are read-only; amendments require addenda."),
            ("ScreenPact_InitialState_ParentSignsFirst_AwaitingChild", "Pact remains pending until both parent and child signatures are present."),
            ("ScreenPact_WhenChildCoSigns_BecomesActive", "Pact status transitions to Active upon co-signing."),
            ("UserStreak_RewardsAndCoins_IncrementCorrectly", "Verifies Detox Coin wallet and streak increment without negative counters."),
            ("VirtualForest_TreeGrowth_MaturesAndAwardsTree", "Validates botanical tree growth lifecycle from Seed to Mature Tree.")
        ])
    ]

    # Render 2 columns
    for col_idx, (group_title, test_list) in enumerate(test_groups):
        x = Inches(0.8 + col_idx * 5.95)
        box = slide12.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(1.5), Inches(5.8), Inches(5.1))
        box.fill.solid()
        box.fill.fore_color.rgb = COLOR_CARD_BG
        box.line.color.rgb = COLOR_BORDER
        btf = box.text_frame
        btf.margin_left = btf.margin_right = btf.margin_top = Inches(0.25)
        bp1 = btf.paragraphs[0]
        bp1.text = group_title.upper()
        bp1.font.size = Pt(13)
        bp1.font.bold = True
        bp1.font.color.rgb = COLOR_EMERALD_DARK

        for t_name, t_exp in test_list:
            p_t = btf.add_paragraph()
            p_t.text = f"✓ {t_name}"
            p_t.font.bold = True
            p_t.font.size = Pt(10.5)
            p_t.font.color.rgb = COLOR_NAVY
            p_t.space_before = Pt(6)
            p_d = btf.add_paragraph()
            p_d.text = t_exp
            p_d.font.size = Pt(9.5)
            p_d.font.color.rgb = COLOR_TEXT_MUTED

    # ==========================================
    # SLIDE 13: Implementation Roadmap
    # ==========================================
    slide13 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide13, COLOR_BG_LIGHT)
    add_header(slide13, "Implementation Roadmap & Future Horizons (Phases 0 to 8)", "Strategic Roadmap")
    add_footer(slide13, 13)

    phases = [
        ("Phase 0: Discovery & Architecture", "12 architectural docs authored, PostgreSQL 18 schema designed, Clean Architecture laid out.", "Completed"),
        ("Phase 1: Diagnostic Assessment Engine", "9 clinical screeners built with auto-save, normative cutoffs, and PHQ-9 crisis gate.", "Completed"),
        ("Phase 2: Authentication & Multi-Role RBAC", "BCrypt passwords, JWT claims, anonymous pseudonym mode, DPDP consent tracking.", "Completed"),
        ("Phase 3: Clinician EMR & Tele-Health", "Automated intake briefs, WebRTC video consultation room, immutable signed SOAP notes.", "Completed"),
        ("Phase 4: Parental Supervision Hub", "QR token pairing, interactive Digital Screen Pacts co-signing, extra-time approval.", "Completed"),
        ("Phase 5: Adult CBT & SOS Urge Surfing", "4x4 Box Breathing visualizer, 5-4-3-2-1 grounding, Pomodoro focus timer, check-in forms.", "Completed"),
        ("Phase 6: Gamification & NGO Care Fund", "Virtual forest growth engine, Detox Coin ledger, NGO tree pledge, 80G tax receipts.", "Completed"),
        ("Phase 7 & 8: Mobile Apps & School Portals", "Native iOS ScreenTime / Android UsageStats background daemons, B2B school counselor portals.", "Next Horizon")
    ]

    for i, (ph_name, ph_desc, ph_status) in enumerate(phases):
        row = i // 2
        col = i % 2
        x = Inches(0.8 + col * 5.95)
        y = Inches(1.5 + row * 1.25)
        box = slide13.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, Inches(5.8), Inches(1.1))
        box.fill.solid()
        box.fill.fore_color.rgb = COLOR_CARD_BG
        box.line.color.rgb = COLOR_BORDER
        btf = box.text_frame
        btf.margin_left = Inches(0.2)
        btf.margin_top = Inches(0.12)
        bp1 = btf.paragraphs[0]
        bp1.text = f"{ph_name}  [{ph_status}]"
        bp1.font.size = Pt(11)
        bp1.font.bold = True
        bp1.font.color.rgb = COLOR_EMERALD_DARK if ph_status == "Completed" else COLOR_INDIGO
        bp2 = btf.add_paragraph()
        bp2.text = ph_desc
        bp2.font.size = Pt(9.5)
        bp2.font.color.rgb = COLOR_TEXT_MUTED
        bp2.space_before = Pt(2)

    # ==========================================
    # SLIDE 14: Conclusion & Live Demonstration
    # ==========================================
    slide14 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide14, COLOR_NAVY)

    # Title
    t_box14 = slide14.shapes.add_textbox(Inches(0.8), Inches(1.2), Inches(11.7), Inches(1.2))
    t_tf14 = t_box14.text_frame
    p14_1 = t_tf14.paragraphs[0]
    p14_1.text = "Experience the Platform Live"
    p14_1.font.size = Pt(32)
    p14_1.font.bold = True
    p14_1.font.color.rgb = RGBColor(255, 255, 255)
    p14_1.font.name = "Arial"

    p14_2 = t_tf14.add_paragraph()
    p14_2.text = "All modules, clinical safety gates, and multi-role dashboards are fully operational."
    p14_2.font.size = Pt(16)
    p14_2.font.color.rgb = RGBColor(203, 213, 225)
    p14_2.font.name = "Arial"
    p14_2.space_before = Pt(8)

    # Live Endpoints Card
    ep_card = slide14.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(2.8), Inches(5.6), Inches(3.8))
    ep_card.fill.solid()
    ep_card.fill.fore_color.rgb = RGBColor(30, 41, 59)
    ep_card.line.color.rgb = COLOR_INDIGO
    ep_tf = ep_card.text_frame
    ep_tf.margin_left = ep_tf.margin_top = Inches(0.3)
    ep_p1 = ep_tf.paragraphs[0]
    ep_p1.text = "LIVE PLATFORM SERVICES"
    ep_p1.font.size = Pt(13)
    ep_p1.font.bold = True
    ep_p1.font.color.rgb = COLOR_EMERALD

    endpoints = [
        ("Web Client (Frontend)", "http://localhost:3000"),
        ("REST API Backend", "http://localhost:5000"),
        ("Swagger OpenAPI Docs", "http://localhost:5000/swagger"),
        ("PostgreSQL Database", "localhost:5432/phone_de_addiction"),
        ("Automated Tests", "12/12 Passing (dotnet test)")
    ]
    for label, val in endpoints:
        p_t = ep_tf.add_paragraph()
        p_t.text = f"{label}:"
        p_t.font.bold = True
        p_t.font.size = Pt(11)
        p_t.font.color.rgb = RGBColor(241, 245, 249)
        p_t.space_before = Pt(8)
        p_d = ep_tf.add_paragraph()
        p_d.text = val
        p_d.font.size = Pt(10.5)
        p_d.font.color.rgb = RGBColor(148, 163, 184)

    # Seed Accounts Card
    acc_card = slide14.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(2.8), Inches(5.7), Inches(3.8))
    acc_card.fill.solid()
    acc_card.fill.fore_color.rgb = RGBColor(30, 41, 59)
    acc_card.line.color.rgb = COLOR_INDIGO
    acc_tf = acc_card.text_frame
    acc_tf.margin_left = acc_tf.margin_top = Inches(0.3)
    acc_p1 = acc_tf.paragraphs[0]
    acc_p1.text = "PRE-LOADED DEMO PROFILES (PW: Secret123!)"
    acc_p1.font.size = Pt(13)
    acc_p1.font.bold = True
    acc_p1.font.color.rgb = COLOR_EMERALD

    accounts = [
        ("Adult Patient", "adult@example.com (2-Min Urge Surfer & CBT)"),
        ("Parent / Guardian", "parent@example.com (Family Screen Pacts)"),
        ("Child (Aarav, 14)", "aarav@example.com (Paired minor with pact)"),
        ("Clinical Psychologist", "dr.sharma@phonedetox.org (SOAP Notes & Briefs)"),
        ("Psychiatrist", "dr.kapoor@phonedetox.org (Dual Diagnosis & e-Rx)"),
        ("Super Administrator", "admin@phonedetox.org (Safety Queue & Audits)")
    ]
    for label, val in accounts:
        p_t = acc_tf.add_paragraph()
        p_t.text = f"• {label}: "
        p_t.font.bold = True
        p_t.font.size = Pt(10.5)
        p_t.font.color.rgb = RGBColor(241, 245, 249)
        p_t.space_before = Pt(6)
        p_d = acc_tf.add_paragraph()
        p_d.text = val
        p_d.font.size = Pt(9.5)
        p_d.font.color.rgb = RGBColor(148, 163, 184)

    # Save
    prs.save(output_path)
    print(f"Presentation successfully saved to: {output_path}")

if __name__ == "__main__":
    out_file = sys.argv[1] if len(sys.argv) > 1 else "Phone_De_Addiction_Platform_Executive_Presentation.pptx"
    create_presentation(out_file)
