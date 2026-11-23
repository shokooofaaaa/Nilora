
namespace Nilora.Application.Interfaces
{
    public interface IImageStorageService
    {
        Task<string> SaveProfileImageAsync(
            Stream fileStream,
            string contentType,
            CancellationToken cancellationToken = default);

        Task<string> SaveCoverImageAsync(
            Stream fileStream,
            string contentType,
            CancellationToken cancellationToken = default);

        Task DeleteImageAsync(
            string? imagePath,
            CancellationToken cancellationToken = default);
    }
}
