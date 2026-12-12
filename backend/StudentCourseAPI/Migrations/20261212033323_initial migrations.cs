using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace StudentCourseAPI.Migrations;

/// <inheritdoc />
public partial class _20261212033323_initialmigrations : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Branches",
            columns: table => new
            {
                BranchId = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                BranchCode = table.Column<string>(type: "text", nullable: false),
                BranchName = table.Column<string>(type: "text", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Branches", x => x.BranchId);
            });

        migrationBuilder.CreateTable(
            name: "Courses",
            columns: table => new
            {
                CourseId = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                CourseCode = table.Column<string>(type: "text", nullable: false),
                CourseName = table.Column<string>(type: "text", nullable: false),
                CourseFee = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Courses", x => x.CourseId);
            });

        migrationBuilder.CreateTable(
            name: "DiscountForStudents",
            columns: table => new
            {
                DiscountForStudentId = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                StudentId = table.Column<int>(type: "integer", nullable: false),
                DiscountOfferId = table.Column<int>(type: "integer", nullable: false),
                IsActive = table.Column<bool>(type: "boolean", nullable: false),
                ValidTill = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                Info = table.Column<string>(type: "text", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_DiscountForStudents", x => x.DiscountForStudentId);
            });

        migrationBuilder.CreateTable(
            name: "DiscountOffers",
            columns: table => new
            {
                DiscountOfferId = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                DiscountName = table.Column<string>(type: "text", nullable: false),
                DiscountInfo = table.Column<string>(type: "text", nullable: false),
                DiscountPercentage = table.Column<double>(type: "double precision", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_DiscountOffers", x => x.DiscountOfferId);
            });

        migrationBuilder.CreateTable(
            name: "Programs",
            columns: table => new
            {
                ProgramId = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                ProgramName = table.Column<string>(type: "text", nullable: false),
                ProgramCode = table.Column<string>(type: "text", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                UpdatedAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Programs", x => x.ProgramId);
            });

        migrationBuilder.CreateTable(
            name: "ProgramCourses",
            columns: table => new
            {
                ProgramCourseId = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                ProgramId = table.Column<int>(type: "integer", nullable: false),
                CourseId = table.Column<int>(type: "integer", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                UpdatedAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_ProgramCourses", x => x.ProgramCourseId);
                table.ForeignKey(
                    name: "FK_ProgramCourses_Courses_CourseId",
                    column: x => x.CourseId,
                    principalTable: "Courses",
                    principalColumn: "CourseId",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_ProgramCourses_Programs_ProgramId",
                    column: x => x.ProgramId,
                    principalTable: "Programs",
                    principalColumn: "ProgramId",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "Students",
            columns: table => new
            {
                StudentId = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                StudentName = table.Column<string>(type: "text", nullable: false),
                Email = table.Column<string>(type: "text", nullable: false),
                Phone = table.Column<string>(type: "text", nullable: false),
                BranchId = table.Column<int>(type: "integer", nullable: false),
                ProgramId = table.Column<int>(type: "integer", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Students", x => x.StudentId);
                table.ForeignKey(
                    name: "FK_Students_Branches_BranchId",
                    column: x => x.BranchId,
                    principalTable: "Branches",
                    principalColumn: "BranchId",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_Students_Programs_ProgramId",
                    column: x => x.ProgramId,
                    principalTable: "Programs",
                    principalColumn: "ProgramId",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "StudentCourses",
            columns: table => new
            {
                StudentCourseId = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                StudentId = table.Column<int>(type: "integer", nullable: false),
                CourseId = table.Column<int>(type: "integer", nullable: false),
                CourseFee = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                EnrolledAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_StudentCourses", x => x.StudentCourseId);
                table.ForeignKey(
                    name: "FK_StudentCourses_Courses_CourseId",
                    column: x => x.CourseId,
                    principalTable: "Courses",
                    principalColumn: "CourseId",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_StudentCourses_Students_StudentId",
                    column: x => x.StudentId,
                    principalTable: "Students",
                    principalColumn: "StudentId",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "Payments",
            columns: table => new
            {
                PaymentId = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                StudentId = table.Column<int>(type: "integer", nullable: false),
                StudentCourseId = table.Column<int>(type: "integer", nullable: false),
                PaidAmount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                PaidAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                IsReversed = table.Column<bool>(type: "boolean", nullable: false),
                ReversedAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Payments", x => x.PaymentId);
                table.ForeignKey(
                    name: "FK_Payments_StudentCourses_StudentCourseId",
                    column: x => x.StudentCourseId,
                    principalTable: "StudentCourses",
                    principalColumn: "StudentCourseId",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_Payments_Students_StudentId",
                    column: x => x.StudentId,
                    principalTable: "Students",
                    principalColumn: "StudentId",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Branches_BranchCode",
            table: "Branches",
            column: "BranchCode",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Courses_CourseCode",
            table: "Courses",
            column: "CourseCode",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Payments_StudentCourseId",
            table: "Payments",
            column: "StudentCourseId");

        migrationBuilder.CreateIndex(
            name: "IX_Payments_StudentId",
            table: "Payments",
            column: "StudentId");

        migrationBuilder.CreateIndex(
            name: "IX_ProgramCourses_CourseId",
            table: "ProgramCourses",
            column: "CourseId");

        migrationBuilder.CreateIndex(
            name: "IX_ProgramCourses_ProgramId_CourseId",
            table: "ProgramCourses",
            columns: new[] { "ProgramId", "CourseId" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Programs_ProgramCode",
            table: "Programs",
            column: "ProgramCode",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_StudentCourses_CourseId",
            table: "StudentCourses",
            column: "CourseId");

        migrationBuilder.CreateIndex(
            name: "IX_StudentCourses_StudentId_CourseId",
            table: "StudentCourses",
            columns: new[] { "StudentId", "CourseId" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Students_BranchId",
            table: "Students",
            column: "BranchId");

        migrationBuilder.CreateIndex(
            name: "IX_Students_ProgramId",
            table: "Students",
            column: "ProgramId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "DiscountForStudents");

        migrationBuilder.DropTable(
            name: "DiscountOffers");

        migrationBuilder.DropTable(
            name: "Payments");

        migrationBuilder.DropTable(
            name: "ProgramCourses");

        migrationBuilder.DropTable(
            name: "StudentCourses");

        migrationBuilder.DropTable(
            name: "Courses");

        migrationBuilder.DropTable(
            name: "Students");

        migrationBuilder.DropTable(
            name: "Branches");

        migrationBuilder.DropTable(
            name: "Programs");
    }
}
