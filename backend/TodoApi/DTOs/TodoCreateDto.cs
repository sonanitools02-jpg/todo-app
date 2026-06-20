using System.ComponentModel.DataAnnotations;

namespace TodoApi.DTOs
{
    /// <summary>
    /// Shape of the JSON body sent by the client when creating a new Todo.
    /// Server controls Id, IsCompleted, CreatedAt, UpdatedAt — not the client.
    /// </summary>
    public class TodoCreateDto
    {
        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        public string? Description { get; set; }

        public DateTime? DueDate { get; set; }

        public string Priority { get; set; } = "Medium";
    }
}
