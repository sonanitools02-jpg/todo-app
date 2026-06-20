import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmModalService } from '../../services/confirm-modal.service';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirm-modal.component.html',
  styleUrl: './confirm-modal.component.css'
})
export class ConfirmModalComponent {
  private readonly modalService = inject(ConfirmModalService);

  isVisible = this.modalService.isVisible;
  options = this.modalService.options;

  getIcon(type?: string): string {
    switch (type) {
      case 'danger': return 'fa-exclamation-circle';
      case 'warning': return 'fa-exclamation-triangle';
      default: return 'fa-info-circle';
    }
  }

  getIconColor(type?: string): string {
    switch (type) {
      case 'danger': return '#f44336';
      case 'warning': return '#ff9800';
      default: return '#2196f3';
    }
  }

  accept(): void {
    this.modalService.accept();
  }

  reject(): void {
    this.modalService.reject();
  }
}
