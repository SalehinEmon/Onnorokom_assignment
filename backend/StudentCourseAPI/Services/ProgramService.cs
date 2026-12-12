using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Hybrid;
using StudentCourseAPI.Data;
using StudentCourseAPI.Models;
using StudentCourseAPI.Models.Requests;
using StudentCourseAPI.Models.Responses;
using StudentCourseAPI.Services.Interfaces;

namespace StudentCourseAPI.Services;

internal static class ServiceCacheKeys
{
    public const string Programs = "programs:all";
}

public sealed class ProgramService(ApplicationDbContext db, HybridCache cache) : IProgramService
{
    public async Task<ServiceResult<object>> CreateAsync(CreateProgramRequest request, CancellationToken cancellationToken)
    {
        var programCode = request.ProgramCode.Trim();
        var programName = request.ProgramName.Trim();
        if (programCode.Length == 0 || programName.Length == 0)
        {
            return ServiceResult<object>.Failure(ServiceError.BadRequest, "Program code and name are required.");
        }

        if (await db.Programs.AnyAsync(program => program.ProgramCode == programCode, cancellationToken))
        {
            return ServiceResult<object>.Failure(ServiceError.Conflict, "A program with this code already exists.");
        }

        if (request.CourseIds is not null && request.Courses is not null)
        {
            return ServiceResult<object>.Failure(ServiceError.BadRequest, "Provide CourseIds or Courses, not both.");
        }

        var now = DateTime.UtcNow;
        var program = new Models.Program
        {
            ProgramName = programName,
            ProgramCode = programCode,
            CreatedAt = now,
            UpdatedAt = now
        };
        db.Programs.Add(program);

        var courseIds = new List<int>();
        if (request.Courses is not null)
        {
            if (request.Courses.Count == 0)
            {
                return ServiceResult<object>.Failure(ServiceError.BadRequest, "A program must include at least one course.");
            }

            var codes = request.Courses.Select(course => course.CourseCode.Trim()).ToList();
            if (request.Courses.Any(course => course.CourseName.Trim().Length == 0 ||
                                               course.CourseFee != decimal.Round(course.CourseFee, 2)))
            {
                return ServiceResult<object>.Failure(ServiceError.BadRequest, "Course names are required and fees may have at most two decimal places.");
            }

            if (codes.Any(string.IsNullOrWhiteSpace) ||
                codes.Distinct(StringComparer.OrdinalIgnoreCase).Count() != codes.Count ||
                await db.Courses.AnyAsync(course => codes.Contains(course.CourseCode), cancellationToken))
            {
                return ServiceResult<object>.Failure(ServiceError.Conflict, "Course codes must be unique.");
            }

            var courses = request.Courses.Select(course => new Course
            {
                CourseCode = course.CourseCode.Trim(),
                CourseName = course.CourseName.Trim(),
                CourseFee = course.CourseFee
            }).ToList();
            db.Courses.AddRange(courses);

            await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
            await db.SaveChangesAsync(cancellationToken);
            db.ProgramCourses.AddRange(courses.Select(course => new ProgramCourse
            {
                ProgramId = program.ProgramId,
                CourseId = course.CourseId,
                CreatedAt = now,
                UpdatedAt = now
            }));
            await db.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            courseIds.AddRange(courses.Select(course => course.CourseId));
        }
        else
        {
            var requestedIds = (request.CourseIds ?? []).Distinct().ToList();
            if (requestedIds.Count == 0)
            {
                return ServiceResult<object>.Failure(ServiceError.BadRequest, "A program must include at least one course.");
            }

            var courses = await db.Courses
                .Where(course => requestedIds.Contains(course.CourseId))
                .Select(course => course.CourseId)
                .ToListAsync(cancellationToken);
            if (courses.Count != requestedIds.Count)
            {
                return ServiceResult<object>.Failure(ServiceError.BadRequest, "One or more course IDs do not exist.");
            }

            await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
            await db.SaveChangesAsync(cancellationToken);
            db.ProgramCourses.AddRange(courses.Select(courseId => new ProgramCourse
            {
                ProgramId = program.ProgramId,
                CourseId = courseId,
                CreatedAt = now,
                UpdatedAt = now
            }));
            await db.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            courseIds.AddRange(courses);
        }

        await cache.RemoveAsync(ServiceCacheKeys.Programs, cancellationToken);

        return ServiceResult<object>.Success(new
        {
            program.ProgramId,
            program.ProgramName,
            program.ProgramCode,
            Courses = courseIds
        });
    }

    public async Task<object> GetAllAsync(CancellationToken cancellationToken)
    {
        return await cache.GetOrCreateAsync(
            ServiceCacheKeys.Programs,
            async token =>
            {
                var programs = await db.Programs.AsNoTracking()
                    .OrderBy(program => program.ProgramId)
                    .ToListAsync(token);
                var courses = await (from programCourse in db.ProgramCourses.AsNoTracking()
                                     join course in db.Courses.AsNoTracking() on programCourse.CourseId equals course.CourseId
                                     select new
                                     {
                                         programCourse.ProgramId,
                                         course.CourseId,
                                         course.CourseCode,
                                         course.CourseName,
                                         course.CourseFee
                                     }).ToListAsync(token);

                return programs.Select(program => new ProgramResponse(
                    program.ProgramId,
                    program.ProgramName,
                    program.ProgramCode,
                    program.CreatedAt,
                    program.UpdatedAt,
                    courses.Where(course => course.ProgramId == program.ProgramId)
                        .Select(course => new CourseResponse(
                            course.CourseId,
                            course.CourseCode,
                            course.CourseName,
                            course.CourseFee))
                        .ToList()))
                    .ToList();
            },
            cancellationToken: cancellationToken);
    }
}
