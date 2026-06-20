using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TodoApi.Data;
using TodoApi.DTOs;
using TodoApi.Models;

namespace TodoApi.Controllers
{
    /// <summary>
    /// Exposes CRUD endpoints for Todo items.
    /// All routes are prefixed with "api/todos" (see [Route] attribute below).
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class TodosController : ControllerBase
    {
        private readonly AppDbContext _context;

        /// <summary>
        /// Constructor — ASP.NET Core's DI container injects AppDbContext automatically.
        /// </summary>
        public TodosController(AppDbContext context)
        {
            _context = context;
        }

        // ───────────────────────────────────────────────────────────
        // GET /api/todos?status=all|pending|completed
        // ───────────────────────────────────────────────────────────
        /// <summary>
        /// Returns all todos, optionally filtered by status.
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<TodoResponseDto>>> GetTodos(
            [FromQuery] string? status = "all")
        {
            IQueryable<Todo> query = _context.Todos;

            // Apply filter if provided
            if (status?.ToLower() == "pending")
                query = query.Where(t => !t.IsCompleted);
            else if (status?.ToLower() == "completed")
                query = query.Where(t => t.IsCompleted);

            // Order: incomplete first, then by due date ascending, then by created date
            query = query.OrderBy(t => t.IsCompleted)
                         .ThenBy(t => t.DueDate)
                         .ThenBy(t => t.CreatedAt);

            var todos = await query.ToListAsync();

            // Map entities → response DTOs
            var response = todos.Select(t => MapToResponseDto(t)).ToList();
            return Ok(response);
        }

        // ───────────────────────────────────────────────────────────
        // GET /api/todos/{id}
        // ───────────────────────────────────────────────────────────
        /// <summary>
        /// Returns a single todo by its ID.
        /// Returns 404 Not Found if the ID doesn't exist.
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<TodoResponseDto>> GetTodo(int id)
        {
            var todo = await _context.Todos.FindAsync(id);

            if (todo == null)
                return NotFound(new { message = $"Todo with ID {id} not found." });

            return Ok(MapToResponseDto(todo));
        }

        // ───────────────────────────────────────────────────────────
        // POST /api/todos
        // ───────────────────────────────────────────────────────────
        /// <summary>
        /// Creates a new todo. Server controls Id, IsCompleted, CreatedAt, UpdatedAt.
        /// Returns 201 Created with the new todo in the body and a Location header.
        /// </summary>
        [HttpPost]
        public async Task<ActionResult<TodoResponseDto>> CreateTodo([FromBody] TodoCreateDto dto)
        {
            // Map DTO → entity
            var todo = new Todo
            {
                Title = dto.Title,
                Description = dto.Description,
                DueDate = dto.DueDate,
                Priority = dto.Priority,
                IsCompleted = false  // always starts incomplete
                // CreatedAt / UpdatedAt are auto-set by MySQL
            };

            _context.Todos.Add(todo);
            await _context.SaveChangesAsync();

            // Reload to get DB-generated values (Id, CreatedAt, UpdatedAt)
            var created = await _context.Todos.FindAsync(todo.Id);

            var response = MapToResponseDto(created!);

            // Return 201 Created with Location header pointing to the new resource
            return CreatedAtAction(nameof(GetTodo), new { id = todo.Id }, response);
        }

        // ───────────────────────────────────────────────────────────
        // PUT /api/todos/{id}
        // ───────────────────────────────────────────────────────────
        /// <summary>
        /// Updates an existing todo. All fields in TodoUpdateDto are required.
        /// Returns 404 if not found; 204 No Content on success.
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTodo(int id, [FromBody] TodoUpdateDto dto)
        {
            var todo = await _context.Todos.FindAsync(id);
            if (todo == null)
                return NotFound(new { message = $"Todo with ID {id} not found." });

            // Apply updates
            todo.Title = dto.Title;
            todo.Description = dto.Description;
            todo.DueDate = dto.DueDate;
            todo.Priority = dto.Priority;
            todo.IsCompleted = dto.IsCompleted;
            // UpdatedAt auto-refreshed by MySQL ON UPDATE CURRENT_TIMESTAMP

            _context.Todos.Update(todo);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // ───────────────────────────────────────────────────────────
        // DELETE /api/todos/{id}
        // ───────────────────────────────────────────────────────────
        /// <summary>
        /// Deletes a todo by ID.
        /// Returns 404 if not found; 204 No Content on success.
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTodo(int id)
        {
            var todo = await _context.Todos.FindAsync(id);
            if (todo == null)
                return NotFound(new { message = $"Todo with ID {id} not found." });

            _context.Todos.Remove(todo);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // ───────────────────────────────────────────────────────────
        // PATCH /api/todos/{id}/toggle
        // ───────────────────────────────────────────────────────────
        /// <summary>
        /// Toggles the IsCompleted flag of a todo. Convenient for "mark as done" buttons.
        /// Returns the updated todo, or 404 if not found.
        /// </summary>
        [HttpPatch("{id}/toggle")]
        public async Task<ActionResult<TodoResponseDto>> ToggleTodo(int id)
        {
            var todo = await _context.Todos.FindAsync(id);
            if (todo == null)
                return NotFound(new { message = $"Todo with ID {id} not found." });

            todo.IsCompleted = !todo.IsCompleted;
            await _context.SaveChangesAsync();

            return Ok(MapToResponseDto(todo));
        }

        // ───────────────────────────────────────────────────────────
        // Helper: Map entity → response DTO
        // ───────────────────────────────────────────────────────────
        private static TodoResponseDto MapToResponseDto(Todo t)
        {
            return new TodoResponseDto
            {
                Id = t.Id,
                Title = t.Title,
                Description = t.Description,
                DueDate = t.DueDate,
                Priority = t.Priority,
                IsCompleted = t.IsCompleted,
                CreatedAt = t.CreatedAt,
                UpdatedAt = t.UpdatedAt
            };
        }
    }
}
