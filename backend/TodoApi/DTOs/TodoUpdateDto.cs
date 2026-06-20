using System.ComponentModel.DataAnnotations;

namespace TodoApi.DTOs
{
    /// <summary>
    /// Shape of the JSON body sent by the client when updating an existing Todo.
    /// Includes IsCompleted (client can mark as done/undone).
    /// </summary>
    public class TodoUpdateDto
    {
        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        public string? Description { get; set; }

        public DateTime? DueDate { get; set; }

        public string Priority { get; set; } = "Medium";

        public bool IsCompleted { get; set; }
    }
}
