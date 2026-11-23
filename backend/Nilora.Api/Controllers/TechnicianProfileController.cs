using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Nilora.Application.DTOS.Technicians;
using Nilora.Application.Interfaces;
using System.Security.Claims;

namespace Nilora.Api.Controllers
{
    [ApiController]
    [Route("api/technicians")]
    [Authorize(Roles = "Technician")]
    public class TechnicianProfileController : ControllerBase
    {
        private readonly ITechnicianService _technicianService;

        public TechnicianProfileController(
            ITechnicianService technicianService)
        {
            _technicianService = technicianService;
        }


        [HttpGet("me")]
        public async Task<IActionResult> GetMyProfile(
            CancellationToken cancellationToken)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim is null ||
                !int.TryParse(userIdClaim.Value, out var userId))
            {
                return Unauthorized();
            }

            var profile = await _technicianService.GetCurrentTechnicianAsync(
                userId,
                cancellationToken);

            if (profile is null)
                return NotFound();

            return Ok(profile);
        }





        [HttpPut("me")]
        public async Task<IActionResult> UpdateMyProfile(
            [FromBody] UpdateTechnicianProfileRequest request,
            CancellationToken cancellationToken)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim is null ||
                !int.TryParse(userIdClaim.Value, out var userId))
            {
                return Unauthorized();
            }

            try
            {
                var updatedProfile =
                    await _technicianService.UpdateMyProfileAsync(
                        userId,
                        request,
                        cancellationToken);

                if (updatedProfile is null)
                    return NotFound();

                return Ok(updatedProfile);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }



        [HttpPost("me/profile-image")]
        [RequestSizeLimit(5 * 1024 * 1024)]
        public async Task<IActionResult> UploadProfileImage(
            IFormFile file,
            CancellationToken cancellationToken)
        {
            if (file is null || file.Length == 0)
                return BadRequest(new { message = "لطفاً یک تصویر انتخاب کنید." });

            if (file.Length > 5 * 1024 * 1024)
                return BadRequest(new { message = "حجم تصویر نباید بیشتر از ۵ مگابایت باشد." });

            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim is null || !int.TryParse(userIdClaim.Value, out var userId))
                return Unauthorized();

            try
            {
                await using var stream = file.OpenReadStream();

                var result = await _technicianService.UpdateProfileImageAsync(
                    userId,
                    stream,
                    file.ContentType,
                    cancellationToken);

                if (result is null)
                    return NotFound();

                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("me/cover-image")]
        [RequestSizeLimit(5 * 1024 * 1024)]
        public async Task<IActionResult> UploadCoverImage(
            IFormFile file,
            CancellationToken cancellationToken)
        {
            if (file is null || file.Length == 0)
                return BadRequest(new { message = "لطفاً یک تصویر انتخاب کنید." });

            if (file.Length > 5 * 1024 * 1024)
                return BadRequest(new { message = "حجم تصویر نباید بیشتر از ۵ مگابایت باشد." });

            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim is null || !int.TryParse(userIdClaim.Value, out var userId))
                return Unauthorized();

            try
            {
                await using var stream = file.OpenReadStream();

                var result = await _technicianService.UpdateCoverImageAsync(
                    userId,
                    stream,
                    file.ContentType,
                    cancellationToken);

                if (result is null)
                    return NotFound();

                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

    }
}