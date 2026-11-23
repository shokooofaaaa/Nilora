using Nilora.Application.DTOs.Technicians;
using Nilora.Application.DTOS.Technicians;

namespace Nilora.Application.Interfaces
{
    public interface ITechnicianService
    {
        Task<TechnicianProfileResponse?> GetCurrentTechnicianAsync(int userId,

           CancellationToken cancellationToken = default);

        Task<PublicTechnicianProfileDto?> GetPublicProfileByTokenAsync(
            string token,
            CancellationToken cancellationToken = default);

        Task<PublicFeedbackFormResult> GetPublicFeedbackFormAsync(
            string qrCodeToken,
            CancellationToken cancellationToken = default);

        Task<TechnicianProfileResponse?> UpdateMyProfileAsync(
    int userId,
    UpdateTechnicianProfileRequest request,
    CancellationToken cancellationToken = default);


        Task<TechnicianProfileResponse?> UpdateProfileImageAsync(
            int userId,
            Stream fileStream,
            string contentType,
            CancellationToken cancellationToken = default);

        Task<TechnicianProfileResponse?> UpdateCoverImageAsync(
            int userId,
            Stream fileStream,
            string contentType,
            CancellationToken cancellationToken = default);

    }
}
