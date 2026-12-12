using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Hybrid;
using StudentCourseAPI.Data;
using StudentCourseAPI.Services;
using StudentCourseAPI.Services.Interfaces;

namespace StudentCourseAPI.ExtensionMethod
{
    public static class DependencyExtension
    {


        public static WebApplicationBuilder AddCacheServices(this WebApplicationBuilder builder)
        {
            builder.Services.AddStackExchangeRedisCache(optinos =>
            {
                optinos.Configuration = builder.Configuration.GetConnectionString("RedisConnection");
            });

            builder.Services.AddHybridCache(options =>
            {
                options.MaximumPayloadBytes = 1024 * 1024; 
                options.MaximumKeyLength = 512;
                options.DefaultEntryOptions = new HybridCacheEntryOptions
                {
                    Expiration = TimeSpan.FromMinutes(10),          // L2 expiration
                    LocalCacheExpiration = TimeSpan.FromMinutes(2)  // L1 (in-memory) expiration
                };
            });
            return builder;
        }
        public static WebApplicationBuilder AddPostgresDbContext(this WebApplicationBuilder builder)
        {
            var defaultConString = builder.Configuration.GetConnectionString("PostgreSQLConnection");

            builder.Services.AddDbContext<ApplicationDbContext>
                (options => options.UseNpgsql(defaultConString));

            return builder;
        }

        public static WebApplicationBuilder AddServices(this WebApplicationBuilder builder)
        {
            builder.Services.AddScoped<IBranchService, BranchService>();
            builder.Services.AddScoped<ICourseService, CourseService>();
            builder.Services.AddScoped<IPaymentService, PaymentService>();
            builder.Services.AddScoped<IProgramService, ProgramService>();
            builder.Services.AddScoped<IStudentService, StudentService>();

            return builder;
        }

        public static WebApplicationBuilder AddSqlServerDbCotntext(this WebApplicationBuilder builder)
        {
            builder.Services.AddDbContext<ApplicationDbContext>(options =>
                options.UseSqlServer(builder.Configuration.GetConnectionString("SqlConnection")));

            return builder;
        }
    }
}
