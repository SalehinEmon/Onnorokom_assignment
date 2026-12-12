using Microsoft.EntityFrameworkCore;
using StudentCourseAPI.Data;
using StudentCourseAPI.Models;
using StudentCourseAPI.Models.Requests;
using StudentCourseAPI.Services.Interfaces;

namespace StudentCourseAPI.Services;

public sealed class StudentService(ApplicationDbContext db) : IStudentService
{
    public async Task<ServiceResult<object>> CreateAsync(CreateStudentRequest request, CancellationToken cancellationToken)
    {
        if (!await db.Branches.AnyAsync(branch => branch.BranchId == request.BranchId, cancellationToken))
        {
            return ServiceResult<object>.Failure(ServiceError.BadRequest, "BranchId does not exist.");
        }

        if (!await db.Programs.AnyAsync(program => program.ProgramId == request.ProgramId, cancellationToken))
        {
            return ServiceResult<object>.Failure(ServiceError.BadRequest, "ProgramId does not exist.");
        }

        var programCourseIds = await db.ProgramCourses
            .Where(programCourse => programCourse.ProgramId == request.ProgramId)
            .Select(programCourse => programCourse.CourseId)
            .ToListAsync(cancellationToken);

        var courseIds = request.CourseIds is null || request.CourseIds.Count == 0
            ? programCourseIds
            : request.CourseIds.Distinct().ToList();

        if (courseIds.Count == 0)
        {
            return ServiceResult<object>.Failure(ServiceError.BadRequest, "The selected program has no courses to enroll in.");
        }

        if (courseIds.Any(courseId => !programCourseIds.Contains(courseId)))
        {
            return ServiceResult<object>.Failure(ServiceError.BadRequest, "Every selected course must belong to the student's program.");
        }

        var courses = await db.Courses
            .Where(course => courseIds.Contains(course.CourseId))
            .ToListAsync(cancellationToken);
        if (courses.Count != courseIds.Count)
        {
            return ServiceResult<object>.Failure(ServiceError.BadRequest, "One or more selected courses do not exist.");
        }

        var student = new Student
        {
            StudentName = request.StudentName.Trim(),
            Email = request.Email.Trim(),
            Phone = request.Phone.Trim(),
            BranchId = request.BranchId,
            ProgramId = request.ProgramId,
            CreatedAt = DateTime.UtcNow
        };

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        db.Students.Add(student);
        await db.SaveChangesAsync(cancellationToken);
        db.StudentCourses.AddRange(courses.Select(course => new StudentCourse
        {
            StudentId = student.StudentId,
            CourseId = course.CourseId,
            CourseFee = course.CourseFee,
            EnrolledAt = student.CreatedAt
        }));
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return ServiceResult<object>.Success(new
        {
            student.StudentId,
            student.StudentName,
            student.Email,
            student.Phone,
            student.BranchId,
            student.ProgramId,
            student.CreatedAt,
            EnrolledCourseIds = courseIds
        }, student.StudentId);
    }

    public async Task<object> GetAllAsync(CancellationToken cancellationToken)
    {
        var students = await db.Students.AsNoTracking().OrderBy(student => student.StudentId).ToListAsync(cancellationToken);
        var enrollments = await db.StudentCourses.AsNoTracking()
            .Select(enrollment => new
            {
                enrollment.StudentId,
                enrollment.StudentCourseId,
                enrollment.CourseId,
                enrollment.CourseFee,
                enrollment.Course.CourseName
            }).ToListAsync(cancellationToken);
        var paymentTotals = await db.Payments.AsNoTracking()
            .Where(payment => !payment.IsReversed)
            .GroupBy(payment => payment.StudentCourseId)
            .Select(group => new { StudentCourseId = group.Key, Paid = group.Sum(payment => payment.PaidAmount) })
            .ToDictionaryAsync(group => group.StudentCourseId, group => group.Paid, cancellationToken);

        return students.Select(student =>
        {
            var studentEnrollments = enrollments.Where(enrollment => enrollment.StudentId == student.StudentId).ToList();
            var totalFee = studentEnrollments.Sum(enrollment => enrollment.CourseFee);
            var totalPaid = studentEnrollments.Sum(enrollment => paymentTotals.GetValueOrDefault(enrollment.StudentCourseId));

            return new
            {
                student.StudentId,
                student.StudentName,
                student.Email,
                student.Phone,
                student.BranchId,
                student.ProgramId,
                student.CreatedAt,
                TotalFee = totalFee,
                TotalPaid = totalPaid,
                Due = totalFee - totalPaid
            };
        });
    }

    public async Task<ServiceResult<object>> GetByIdAsync(int studentId, CancellationToken cancellationToken)
    {
        var student = await db.Students.AsNoTracking()
            .Where(student => student.StudentId == studentId)
            .Select(student => new
            {
                student.StudentId,
                student.StudentName,
                student.Email,
                student.Phone,
                student.BranchId,
                student.ProgramId,
                student.CreatedAt
            })
            .SingleOrDefaultAsync(cancellationToken);

        if (student is null)
        {
            return ServiceResult<object>.Failure(ServiceError.NotFound, "Student was not found.");
        }

        var enrollments = await db.StudentCourses.AsNoTracking()
            .Where(enrollment => enrollment.StudentId == studentId)
            .Select(enrollment => new
            {
                enrollment.StudentCourseId,
                enrollment.CourseId,
                enrollment.Course.CourseCode,
                enrollment.Course.CourseName,
                enrollment.CourseFee,
                enrollment.EnrolledAt,
                Payments = enrollment.Payments.OrderBy(payment => payment.PaidAt).Select(payment => new
                {
                    payment.PaymentId,
                    payment.PaidAmount,
                    payment.PaidAt,
                    payment.IsReversed,
                    payment.ReversedAt
                }).ToList()
            }).ToListAsync(cancellationToken);

        var courses = enrollments.Select(enrollment =>
        {
            var paid = enrollment.Payments.Where(payment => !payment.IsReversed).Sum(payment => payment.PaidAmount);
            return new
            {
                enrollment.StudentCourseId,
                enrollment.CourseId,
                enrollment.CourseCode,
                enrollment.CourseName,
                FeeAtEnrollment = enrollment.CourseFee,
                enrollment.EnrolledAt,
                Paid = paid,
                Due = enrollment.CourseFee - paid,
                enrollment.Payments
            };
        }).ToList();

        return ServiceResult<object>.Success(new
        {
            Student = student,
            TotalFee = courses.Sum(course => course.FeeAtEnrollment),
            TotalPaid = courses.Sum(course => course.Paid),
            Due = courses.Sum(course => course.Due),
            Courses = courses
        });
    }

    public async Task<ServiceResult<object>> ReceivePaymentAsync(int studentId, CreatePaymentRequest request, CancellationToken cancellationToken)
    {
        if (request.Amount != decimal.Round(request.Amount, 2))
        {
            return ServiceResult<object>.Failure(ServiceError.BadRequest, "Payment amount may have at most two decimal places.");
        }

        var enrollment = await db.StudentCourses
            .Include(studentCourse => studentCourse.Course)
            .SingleOrDefaultAsync(studentCourse =>
                studentCourse.StudentCourseId == request.StudentCourseId && studentCourse.StudentId == studentId,
                cancellationToken);

        if (enrollment is null)
        {
            return ServiceResult<object>.Failure(ServiceError.NotFound, "The student course enrollment was not found.");
        }

        var paid = await db.Payments
            .Where(payment => payment.StudentCourseId == enrollment.StudentCourseId && !payment.IsReversed)
            .SumAsync(payment => (decimal?)payment.PaidAmount, cancellationToken) ?? 0m;
        var due = enrollment.CourseFee - paid;
        if (request.Amount > due)
        {
            const string message = "Payment amount cannot exceed the remaining due.";
            return ServiceResult<object>.Failure(ServiceError.BadRequest, message, new { message, due });
        }

        var payment = new Payment
        {
            StudentId = studentId,
            StudentCourseId = enrollment.StudentCourseId,
            PaidAmount = request.Amount,
            PaidAt = DateTime.UtcNow
        };
        db.Payments.Add(payment);
        await db.SaveChangesAsync(cancellationToken);

        return ServiceResult<object>.Success(new
        {
            payment.PaymentId,
            payment.StudentId,
            payment.StudentCourseId,
            payment.PaidAmount,
            payment.PaidAt,
            DueAfterPayment = due - payment.PaidAmount
        }, payment.PaymentId);
    }
}
