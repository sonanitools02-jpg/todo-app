import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Top navigation bar — shown on every page.
 * Dark background, goldenrod brand name in Pacifico font.
 */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  // Currently no logic — purely presentational.
  // We'll add user/login state here later when we add authentication.
}
