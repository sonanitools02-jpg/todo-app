import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Bottom footer — shown on every page.
 * Contains developer credit.
 */
@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {
  // Current year for copyright (auto-updates each year)
  currentYear = new Date().getFullYear();
}
