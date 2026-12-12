using Microsoft.EntityFrameworkCore;

namespace StudentCourseAPI.Data;
public static class DbInitializer
{
    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        await context.Database.MigrateAsync();

        await context.SaveChangesAsync();
    }
}
