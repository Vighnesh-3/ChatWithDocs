using Serilog;
using ChatWithDocs.API.Extensions;
using ChatWithDocs.API.Middleware;
using Microsoft.EntityFrameworkCore;


// ── Bootstrap Serilog first so startup errors are captured ────────
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .CreateBootstrapLogger();

try
{
    var builder = WebApplication.CreateBuilder(args);

    // ── Serilog (replaces default Microsoft logger) ───────────────
    builder.Host.UseSerilog((ctx, services, config) =>
    {
        config
            .ReadFrom.Configuration(ctx.Configuration)
            .ReadFrom.Services(services)
            .Enrich.FromLogContext()
            .WriteTo.Console()
            .WriteTo.File("logs/app-.log", rollingInterval: RollingInterval.Day);
    });

    // ── Services ──────────────────────────────────────────────────
    builder.Services.AddDatabase(builder.Configuration);
    builder.Services.AddJwtAuthentication(builder.Configuration);
    builder.Services.AddApplicationServices();
    builder.Services.AddSwagger();

    builder.Services.AddControllers();
    builder.Services.AddEndpointsApiExplorer();

    // CORS — allow the React dev server; lock down in production
    builder.Services.AddCors(options =>
    {
        options.AddPolicy("FrontendPolicy", policy =>
        {
            policy
                .WithOrigins(
                    builder.Configuration["AllowedOrigins"] ?? "http://localhost:5173"
                )
                .AllowAnyHeader()
                .AllowAnyMethod();
        });
    });

    // ── Build ─────────────────────────────────────────────────────
    var app = builder.Build();

    // ── Middleware pipeline (ORDER MATTERS) ───────────────────────
    app.UseMiddleware<ExceptionHandlingMiddleware>();   // 1. catch all exceptions first

    

    app.UseSerilogRequestLogging();   // 2. log all HTTP requests
    app.UseHttpsRedirection();
    app.UseCors("FrontendPolicy");    // 3. CORS before auth
    app.UseAuthentication();          // 4. validate JWT
    app.UseAuthorization();           // 5. enforce [Authorize] attributes
    app.MapControllers();

    // ── Auto-migrate on startup (dev only — use explicit migration in prod) ──
    if (app.Environment.IsDevelopment())
    {
        app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "ChatWithDocs v1");
        c.RoutePrefix = "swagger";   // ← change from string.Empty to "swagger"
    });
    }

    Log.Information("ChatWithDocs API starting on {Env}", app.Environment.EnvironmentName);
    await app.RunAsync();
}
catch (Exception ex) when (ex is not HostAbortedException)
{
    Log.Fatal(ex, "Application startup failed");
}
finally
{
    Log.CloseAndFlush();
}
