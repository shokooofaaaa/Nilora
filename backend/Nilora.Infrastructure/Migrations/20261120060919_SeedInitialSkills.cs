using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Nilora.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class SeedInitialSkills : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Skills",
                columns: new[] { "Id", "DisplayOrder", "IsActive", "Title" },
                values: new object[,]
                {
                    { 1, 1, true, "مانیکور" },
                    { 2, 2, true, "پدیکور" },
                    { 3, 3, true, "ژلیش" },
                    { 4, 4, true, "کاشت ناخن" },
                    { 5, 5, true, "ترمیم ناخن" },
                    { 6, 6, true, "طراحی ناخن" },
                    { 7, 7, true, "ریموو" },
                    { 8, 8, true, "لمینت ناخن" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Skills",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Skills",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "Skills",
                keyColumn: "Id",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "Skills",
                keyColumn: "Id",
                keyValue: 4);

            migrationBuilder.DeleteData(
                table: "Skills",
                keyColumn: "Id",
                keyValue: 5);

            migrationBuilder.DeleteData(
                table: "Skills",
                keyColumn: "Id",
                keyValue: 6);

            migrationBuilder.DeleteData(
                table: "Skills",
                keyColumn: "Id",
                keyValue: 7);

            migrationBuilder.DeleteData(
                table: "Skills",
                keyColumn: "Id",
                keyValue: 8);
        }
    }
}
