using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using PhoneDeAddiction.Application.Interfaces;
using PhoneDeAddiction.Application.Services;
using PhoneDeAddiction.Infrastructure.Persistence;
using PhoneDeAddiction.Infrastructure.Security;

var builder = WebApplication.CreateBuilder(args);

// 1. Add PostgreSQL DbContext
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(connectionString, b => b.MigrationsAssembly("PhoneDeAddiction.Infrastructure")));

// 2. Register Application & Infrastructure Services
builder.Services.AddScoped<IAssessmentScoringEngine, AssessmentScoringEngine>();
builder.Services.AddScoped<IJwtTokenGenerator, JwtTokenGenerator>();

// 3. Configure JWT Authentication
var jwtSecret = builder.Configuration["Jwt:SecretKey"] ?? "SUPER_SECURE_DEFAULT_SECRET_KEY_FOR_PHONE_DE_ADDICTION_PLATFORM_2026_MIN_64_CHARS";
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "https://api.phonedetox.org";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "https://phonedetox.org";

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtIssuer,
        ValidAudience = jwtAudience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret))
    };
});

builder.Services.AddAuthorization();

// 4. Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// 5. Add Controllers
builder.Services.AddControllers();

// 6. Add Swagger with Bearer Auth definition
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Phone_De_Addiction_Platform API",
        Version = "v1",
        Description = "Clinical Diagnostic Testing Engine, Tele-Consultations, Parental Supervision & Behavioral Recovery API."
    });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Enter 'Bearer {token}'",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// 7. Seed Database and apply EnsureCreated
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    try
    {
        db.Database.EnsureCreated();
        db.Database.ExecuteSqlRaw(@"ALTER TABLE ""Practitioners"" ADD COLUMN IF NOT EXISTS ""CustomSpecialty"" text;");
        DbSeeder.SeedAsync(db).GetAwaiter().GetResult();
        Console.WriteLine("[INFO] Database verified and seed data initialized successfully.");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"[ERROR] Database initialization failed: {ex.Message}");
    }
}

// 8. Pipeline configuration
app.UseCors("AllowAll");

if (app.Environment.IsDevelopment() || true)
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Phone De-Addiction API v1");
        c.RoutePrefix = "swagger";
    });
}

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.MapGet("/", () => Results.Ok(new
{
    System = "Phone_De_Addiction_Platform API",
    Version = "1.0.0",
    Status = "Online",
    Swagger = "/swagger",
    Docs = "https://phonedetox.org/docs"
}));

app.Run();
