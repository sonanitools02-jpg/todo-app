namespace TodoApi.DTOs
{
    /// <summary>
    /// Shape of the JSON returned to the client for every Todo.
    /// Includes all fields — server-controlled ones too.
    /// </summary>
    public class TodoResponseDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public DateTime? DueDate { get; set; }
        public string Priority { get; set; } = "Medium";
        public bool IsCompleted { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}
