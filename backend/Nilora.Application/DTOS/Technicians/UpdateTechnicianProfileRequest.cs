using System.ComponentModel.DataAnnotations;

namespace Nilora.Application.DTOS.Technicians
{
    public record UpdateTechnicianProfileRequest
    {
        [Required]
        [StringLength(100)]
        public string FirstName { get; init; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string LastName { get; init; } = string.Empty;

        [StringLength(1000)]
        public string? Bio { get; init; }

        [StringLength(500)]
        public string? Address { get; init; }

        public List<int> SkillIds { get; init; } = [];
    }
}
