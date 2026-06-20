import { Component, OnInit, inject, signal, computed, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService, TodoStatusFilter } from '../../services/todo.service';
import { ToastService } from '../../services/toast.service';
import { ConfirmModalService } from '../../services/confirm-modal.service';
import { Todo, CreateTodoRequest, UpdateTodoRequest, TodoPriority } from '../../models/todo.model';

type SortOption = 'created-desc' | 'created-asc' | 'priority-desc' | 'due-asc';

@Component({
  selector: 'app-todo-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './todo-list.component.html',
  styleUrl: './todo-list.component.css'
})
export class TodoListComponent implements OnInit {
  private readonly todoService = inject(TodoService);
  private readonly toast = inject(ToastService);
  private readonly confirmModal = inject(ConfirmModalService);

  // ─── STATE ────────────────────────────────────────────────
  todos = signal<Todo[]>([]);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  currentFilter = signal<TodoStatusFilter>('all');

  searchTerm = signal<string>('');
  sortOption = signal<SortOption>('created-desc');

  newTitle = '';
  newDescription = '';
  newPriority: TodoPriority = 'Medium';
  newDueDate: string = '';
  isAdding = signal<boolean>(false);

  editingId = signal<number | null>(null);
  editTitle = '';
  editDescription = '';
  editPriority: TodoPriority = 'Medium';
  editDueDate: string = '';
  editIsCompleted = false;

  priorities: TodoPriority[] = ['Low', 'Medium', 'High'];
  sortOptions: { value: SortOption; label: string; icon: string }[] = [
    { value: 'created-desc', label: 'Newest First', icon: 'fa-clock' },
    { value: 'created-asc', label: 'Oldest First', icon: 'fa-history' },
    { value: 'priority-desc', label: 'High Priority First', icon: 'fa-arrow-up' },
    { value: 'due-asc', label: 'Due Date (Soonest)', icon: 'fa-calendar' }
  ];

  // ─── COMPUTED ─────────────────────────────────────────────
  remainingCount = computed(() => this.todos().filter(t => !t.isCompleted).length);
  completedCount = computed(() => this.todos().filter(t => t.isCompleted).length);
  totalCount = computed(() => this.todos().length);
  completionRate = computed(() => {
    const total = this.totalCount();
    return total === 0 ? 0 : Math.round((this.completedCount() / total) * 100);
  });
  highPriorityCount = computed(() => this.todos().filter(t => t.priority === 'High' && !t.isCompleted).length);

  filteredTodos = computed(() => {
    let result = [...this.todos()];
    const term = this.searchTerm().toLowerCase().trim();
    if (term) {
      result = result.filter(t =>
        t.title.toLowerCase().includes(term) ||
        (t.description ?? '').toLowerCase().includes(term)
      );
    }
    const sort = this.sortOption();
    result.sort((a, b) => {
      switch (sort) {
        case 'created-desc': return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'created-asc': return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'priority-desc': {
          const order = { High: 3, Medium: 2, Low: 1 };
          return order[b.priority] - order[a.priority];
        }
        case 'due-asc': {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        default: return 0;
      }
    });
    return result;
  });

  // ─── KEYBOARD SHORTCUTS ───────────────────────────────────
  @HostListener('document:keydown', ['$event'])
  handleKeyboard(event: KeyboardEvent): void {
    // ESC: cancel add/edit
    if (event.key === 'Escape') {
      if (this.isAdding()) this.cancelAdd();
      else if (this.editingId() !== null) this.cancelEdit();
    }
    // Ctrl+N: open add form
    if ((event.ctrlKey || event.metaKey) && event.key === 'n') {
      event.preventDefault();
      if (!this.isAdding() && this.editingId() === null) this.showAddForm();
    }
    // Ctrl+F: focus search
    if ((event.ctrlKey || event.metaKey) && event.key === 'f') {
      event.preventDefault();
      const searchInput = document.querySelector('.search-input') as HTMLInputElement;
      searchInput?.focus();
    }
  }

  // Save on Enter from title field (called from template)
  onAddTitleEnter(): void {
    if (this.newTitle.trim()) this.addTodo();
  }

  onSaveEditEnter(): void {
    if (this.editTitle.trim() && this.editingId() !== null) {
      this.saveEdit(this.editingId()!);
    }
  }

  // ─── LIFECYCLE ────────────────────────────────────────────
  ngOnInit(): void {
    this.loadTodos();
  }

  loadTodos(): void {
    this.loading.set(true);
    this.error.set(null);
    this.todoService.getAllTodos(this.currentFilter()).subscribe({
      next: (todos) => {
        this.todos.set(todos);
        this.loading.set(false);
        this.updateDocumentTitle();
      },
      error: (err) => {
        this.error.set(err.message);
        this.toast.error(err.message, 'Failed to Load');
        this.loading.set(false);
      }
    });
  }

  // Update browser tab title to show pending count
  private updateDocumentTitle(): void {
    const pending = this.remainingCount();
    document.title = pending > 0 ? `(${pending}) Todo App` : 'Todo App';
  }

  setFilter(filter: TodoStatusFilter): void {
    this.currentFilter.set(filter);
    this.loadTodos();
  }

  onSearchChange(value: string): void { this.searchTerm.set(value); }
  onSortChange(value: SortOption): void { this.sortOption.set(value); }
  clearSearch(): void { this.searchTerm.set(''); }

  // ─── ADD ──────────────────────────────────────────────────
  showAddForm(): void { this.isAdding.set(true); }
  cancelAdd(): void { this.isAdding.set(false); this.resetAddForm(); }

  addTodo(): void {
    if (!this.newTitle.trim()) return;
    const payload: CreateTodoRequest = {
      title: this.newTitle.trim(),
      description: this.newDescription.trim() || null,
      priority: this.newPriority,
      dueDate: this.newDueDate || null
    };
    this.todoService.createTodo(payload).subscribe({
      next: () => {
        this.resetAddForm();
        this.isAdding.set(false);
        this.loadTodos();
        this.toast.success('Task added successfully!', 'Created');
      },
      error: (err) => this.toast.error(err.message, 'Failed')
    });
  }

  private resetAddForm(): void {
    this.newTitle = '';
    this.newDescription = '';
    this.newPriority = 'Medium';
    this.newDueDate = '';
  }

  // ─── TOGGLE ───────────────────────────────────────────────
  toggleComplete(todo: Todo): void {
    this.todoService.toggleTodo(todo.id).subscribe({
      next: (updated) => {
        this.todos.update(list => list.map(t => t.id === updated.id ? updated : t));
        this.updateDocumentTitle();
        this.toast.info(
          updated.isCompleted ? 'Task marked as completed!' : 'Task reopened',
          updated.isCompleted ? 'Done' : 'Reopened'
        );
      },
      error: (err) => this.toast.error(err.message, 'Failed')
    });
  }

  // ─── DELETE ───────────────────────────────────────────────
  deleteTodo(id: number): void {
    this.confirmModal.confirm({
      title: 'Delete Task?',
      message: 'This action cannot be undone. The task will be permanently removed.',
      confirmText: 'Yes, Delete',
      cancelText: 'Cancel',
      type: 'danger'
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.todoService.deleteTodo(id).subscribe({
        next: () => {
          this.todos.update(list => list.filter(t => t.id !== id));
          this.updateDocumentTitle();
          this.toast.success('Task deleted.', 'Deleted');
        },
        error: (err) => this.toast.error(err.message, 'Failed')
      });
    });
  }

  // ─── EDIT ─────────────────────────────────────────────────
  startEdit(todo: Todo): void {
    this.editingId.set(todo.id);
    this.editTitle = todo.title;
    this.editDescription = todo.description ?? '';
    this.editPriority = todo.priority;
    this.editDueDate = todo.dueDate ?? '';
    this.editIsCompleted = todo.isCompleted;
  }

  cancelEdit(): void { this.editingId.set(null); }

  saveEdit(id: number): void {
    if (!this.editTitle.trim()) return;
    const payload: UpdateTodoRequest = {
      title: this.editTitle.trim(),
      description: this.editDescription.trim() || null,
      priority: this.editPriority,
      dueDate: this.editDueDate || null,
      isCompleted: this.editIsCompleted
    };
    this.todoService.updateTodo(id, payload).subscribe({
      next: () => {
        this.editingId.set(null);
        this.loadTodos();
        this.toast.success('Task updated.', 'Saved');
      },
      error: (err) => this.toast.error(err.message, 'Failed')
    });
  }

  isEditing(id: number): boolean { return this.editingId() === id; }
  getPriorityClass(priority: string): string { return `priority-${priority.toLowerCase()}`; }
  getPriorityIcon(priority: string): string {
    switch (priority) {
      case 'High': return 'fa-arrow-up';
      case 'Medium': return 'fa-equals';
      case 'Low': return 'fa-arrow-down';
      default: return 'fa-equals';
    }
  }
  isOverdue(todo: Todo): boolean {
    if (!todo.dueDate || todo.isCompleted) return false;
    const due = new Date(todo.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return due < today;
  }
}
