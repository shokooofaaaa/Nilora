
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Nilora.Api.Controllers
{
    [ApiController]
    [AllowAnonymous]
    [Route("api/public/media")]
    public class PublicMediaController : ControllerBase
    {
        private readonly IWebHostEnvironment _environment;

        private static readonly HashSet<string> AllowedExtensions =
            new(StringComparer.OrdinalIgnoreCase)
            {
                ".jpg",
                ".png",
                ".webp"
            };

        public PublicMediaController(IWebHostEnvironment environment)
        {
            _environment = environment;
        }

        [HttpGet("{type}/{fileName}")]
        public IActionResult GetImage(string type, string fileName)
        {
            if (type != "profiles" && type != "covers")
                return NotFound();

            if (!Guid.TryParseExact(
                Path.GetFileNameWithoutExtension(fileName), "N", out _))
                return NotFound();

            var extension = Path.GetExtension(fileName);

            if (!AllowedExtensions.Contains(extension))
                return NotFound();

            var uploadsPath = Path.Combine(
                _environment.ContentRootPath,
                "App_Data",
                "uploads");

            var fullPath = Path.Combine(
                uploadsPath,
                type,
                fileName);

            if (!System.IO.File.Exists(fullPath))
                return NotFound();

            var contentType = extension.ToLowerInvariant() switch
            {
                ".jpg" => "image/jpeg",
                ".png" => "image/png",
                ".webp" => "image/webp",
                _ => "application/octet-stream"
            };

            Response.Headers["X-Content-Type-Options"] = "nosniff";

            return PhysicalFile(fullPath, contentType);
        }
    }
}

