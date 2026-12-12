using StudentCourseAPI.Data;
using StudentCourseAPI.ExtensionMethod;

AppContext.SetSwitch("Npgsql.EnableLegacyTimestampBehavior", true);
var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

//builder.AddSqlServerDbCotntext();
builder.AddPostgresDbContext();

builder.AddCacheServices();
builder.AddServices();
builder.Services.AddCors();


builder.Services.AddControllers();

builder.Services.AddOpenApi();
builder.Services.AddSwaggerGen();

var app = builder.Build();
await DbInitializer.SeedAsync(app.Services);

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

if (app.Environment.IsDevelopment())
{
    app.UseCors(x => x.AllowAnyHeader().
     AllowAnyMethod().
     WithOrigins("http://localhost:4200"));
}

app.UseAuthorization();

app.MapControllers();

app.Run();
