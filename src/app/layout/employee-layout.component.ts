import { Component } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-employee-layout',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  templateUrl: './employee-layout.component.html',
  styleUrl: './employee-layout.component.scss'
})
export class EmployeeLayoutComponent {
  mobileMenuOpen = false;
  desktopMenuOpen = true;

  constructor(private readonly router: Router) {}

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  toggleDesktopMenu(): void {
    this.desktopMenuOpen = !this.desktopMenuOpen;
  }

  logout(): void {
    sessionStorage.removeItem('employee-management-auth');
    this.router.navigate(['/login']);
  }
}
