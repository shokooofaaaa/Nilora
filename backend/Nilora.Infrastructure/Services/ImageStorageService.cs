
using Nilora.Application.Interfaces;

namespace Nilora.Infrastructure.Services
{
    public class ImageStorageService : IImageStorageService
    {
        private readonly string _rootPath;

        private const long MaxFileSize = 5 * 1024 * 1024;

        public ImageStorageService(string rootPath)
        {
            _rootPath = Path.GetFullPath(rootPath);
        }

        public Task<string> SaveProfileImageAsync(
            Stream fileStream,
            string contentType,
            CancellationToken cancellationToken = default)
        {
            return SaveImageAsync(
                fileStream, contentType, "profiles", cancellationToken);
        }

        public Task<string> SaveCoverImageAsync(
            Stream fileStream,
            string contentType,
            CancellationToken cancellationToken = default)
        {
            return SaveImageAsync(
                fileStream, contentType, "covers", cancellationToken);
        }

        private async Task<string> SaveImageAsync(
            Stream fileStream,
            string contentType,
            string folder,
            CancellationToken cancellationToken)
        {
            var extension = contentType.ToLowerInvariant() switch
            {
                "image/jpeg" => ".jpg",
                "image/png" => ".png",
                "image/webp" => ".webp",
                _ => throw new ArgumentException(
                    "فرمت تصویر باید JPG، PNG یا WEBP باشد.")
            };

            using var memoryStream = new MemoryStream();
            var buffer = new byte[81920];
            int bytesRead;

            while ((bytesRead = await fileStream.ReadAsync(
                buffer.AsMemory(), cancellationToken)) > 0)
            {
                if (memoryStream.Length + bytesRead > MaxFileSize)
                    throw new ArgumentException(
                        "حجم تصویر نباید بیشتر از ۵ مگابایت باشد.");

                await memoryStream.WriteAsync(
                    buffer.AsMemory(0, bytesRead), cancellationToken);
            }

            var bytes = memoryStream.ToArray();

            if (!IsValidImage(bytes, extension))
                throw new ArgumentException("محتوای فایل تصویر معتبر نیست.");

            var directory = Path.Combine(_rootPath, folder);
            Directory.CreateDirectory(directory);

            var fileName = $"{Guid.NewGuid():N}{extension}";
            var fullPath = Path.Combine(directory, fileName);

            await File.WriteAllBytesAsync(
                fullPath, bytes, cancellationToken);

            return $"{folder}/{fileName}";
        }

        private static bool IsValidImage(byte[] bytes, string extension)
        {
            if (extension == ".jpg")
                return bytes.Length >= 3 &&
                    bytes[0] == 0xFF &&
                    bytes[1] == 0xD8 &&
                    bytes[2] == 0xFF;

            if (extension == ".png")
                return bytes.Length >= 8 &&
                    bytes[0] == 0x89 &&
                    bytes[1] == 0x50 &&
                    bytes[2] == 0x4E &&
                    bytes[3] == 0x47 &&
                    bytes[4] == 0x0D &&
                    bytes[5] == 0x0A &&
                    bytes[6] == 0x1A &&
                    bytes[7] == 0x0A;

            if (extension == ".webp")
                return bytes.Length >= 12 &&
                    bytes[0] == (byte)'R' &&
                    bytes[1] == (byte)'I' &&
                    bytes[2] == (byte)'F' &&
                    bytes[3] == (byte)'F' &&
                    bytes[8] == (byte)'W' &&
                    bytes[9] == (byte)'E' &&
                    bytes[10] == (byte)'B' &&
                    bytes[11] == (byte)'P';

            return false;
        }

        public Task DeleteImageAsync(
            string? imagePath,
            CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(imagePath))
                return Task.CompletedTask;

            var relativePath = imagePath.Replace(
                '/', Path.DirectorySeparatorChar);

            var fullPath = Path.GetFullPath(
                Path.Combine(_rootPath, relativePath));

            var rootWithSeparator = _rootPath.TrimEnd(
                Path.DirectorySeparatorChar,
                Path.AltDirectorySeparatorChar)
                + Path.DirectorySeparatorChar;

            if (!fullPath.StartsWith(
                rootWithSeparator,
                StringComparison.OrdinalIgnoreCase))
            {
                throw new ArgumentException("مسیر فایل معتبر نیست.");
            }

            if (File.Exists(fullPath))
                File.Delete(fullPath);

            return Task.CompletedTask;
        }
    }
}
