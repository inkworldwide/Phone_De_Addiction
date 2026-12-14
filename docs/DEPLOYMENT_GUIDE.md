# Deployment Guide & DevOps Architecture
## Phone_De_Addiction_Platform – Environment Setup, Docker & Production Readiness

---

### 1. Prerequisites & System Requirements
To build and run the Phone_De_Addiction_Platform locally or in production:
- **Backend**: .NET 10.0 SDK (or .NET 9 LTS / Node.js)
- **Frontend**: Node.js v20+ / v22+ with npm v10+
- **Database**: PostgreSQL 16+ (PostgreSQL 18 tested and verified)
- **Containerization (Optional/Production)**: Docker & Docker Compose

---

### 2. Environment Variables & Secret Configuration
The platform enforces strict zero-hardcoded secrets. Configuration is injected via environment variables or secure secret managers (e.g. AWS Secrets Manager, Azure Key Vault).

#### Backend (`appsettings.Production.json` or Environment Variables)
```bash
# Database Connection
ConnectionStrings__DefaultConnection="Host=localhost;Port=5432;Database=PhoneDeAddictionDb;Username=postgres;Password=YOUR_STRONG_PASSWORD;SSL Mode=Prefer;"

# JWT Security
Jwt__Issuer="https://api.phonedetox.org"
Jwt__Audience="https://phonedetox.org"
Jwt__SecretKey="YOUR_CRYPTOGRAPHICALLY_RANDOM_KEY_MIN_64_CHARS"
Jwt__AccessTokenExpirationMinutes=15
Jwt__RefreshTokenExpirationDays=7

# Encryption
Security__DataProtectionKey="YOUR_ENCRYPTION_MASTER_KEY_32_BYTES"

# Payment Gateways (Razorpay / Stripe)
Payment__Provider="Razorpay"
Payment__RazorpayKeyId="rzp_live_xxxxxxxx"
Payment__RazorpayKeySecret="YOUR_RAZORPAY_SECRET"
Payment__WebhookSecret="YOUR_WEBHOOK_SIGNING_SECRET"

# Communication Providers
Email__SmtpHost="smtp.sendgrid.net"
Email__SmtpPort=587
Email__SenderEmail="no-reply@phonedetox.org"
Email__ApiKey="YOUR_SENDGRID_KEY"

SMS__Provider="Twilio"
SMS__AccountSid="YOUR_TWILIO_SID"
SMS__AuthToken="YOUR_TWILIO_TOKEN"
SMS__SenderNumber="+1234567890"

# Tele-Consultation WebRTC
WebRTC__Provider="Agora" # or Twilio Video / LiveKit
WebRTC__AppId="YOUR_RTC_APP_ID"
WebRTC__AppCertificate="YOUR_RTC_CERTIFICATE"
```

#### Frontend (`frontend/.env.production`)
```bash
NEXT_PUBLIC_API_BASE_URL="https://api.phonedetox.org/api/v1"
NEXT_PUBLIC_APP_NAME="Phone De-Addiction Platform"
NEXT_PUBLIC_ENABLE_GAMIFICATION=true
NEXT_PUBLIC_CRISIS_HELPLINE_INDIA="14416"
NEXT_PUBLIC_CRISIS_HELPLINE_GLOBAL="988"
```

---

### 3. Local Development Startup Instructions

#### Step 1: Database Setup
Ensure PostgreSQL service is running:
```powershell
# Create database
psql -U postgres -c "CREATE DATABASE \"PhoneDeAddictionDb\";"
```

#### Step 2: Backend Setup
```powershell
cd backend/src/WebAPI
dotnet restore
dotnet ef database update --project ../Infrastructure
dotnet run --launch-profile "https"
```
The API is available at `https://localhost:7100` and Swagger at `https://localhost:7100/swagger`.

#### Step 3: Frontend Setup
```powershell
cd frontend
npm install
npm run dev
```
The frontend is available at `http://localhost:3000`.

---

### 4. Docker & Multi-Container Topology
The system includes `docker-compose.yml` to orchestrate services:
```yaml
version: '3.8'

services:
  db:
    image: postgres:16-alpine
    container_name: detox_postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: PhoneDeAddictionDb
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: detox_api
    restart: unless-stopped
    depends_on:
      - db
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
      - ConnectionStrings__DefaultConnection=Host=db;Port=5432;Database=PhoneDeAddictionDb;Username=postgres;Password=${DB_PASSWORD};
    ports:
      - "5000:8080"

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: detox_web
    restart: unless-stopped
    depends_on:
      - backend
    environment:
      - NEXT_PUBLIC_API_BASE_URL=http://backend:8080/api/v1
    ports:
      - "3000:3000"

volumes:
  pgdata:
```

---

### 5. Production Health Monitoring & Backup Strategy
- **Health Checks**: Endpoint `/health` returns database connectivity, message bus health, and storage status for load balancer probes.
- **Automated Database Backups**: Nightly encrypted `pg_dump` snapshots stored in geo-redundant S3/Azure Blob storage with 30-day retention.
- **Log Aggregation**: Structured JSON logs streamed with Serilog to Datadog or OpenSearch.
