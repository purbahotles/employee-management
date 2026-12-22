import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Employee } from '../../core/models/employee.model';
import { EmployeeService } from '../../core/services/employee.service';

@Component({
  selector: 'app-employee-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './employee-detail.component.html'
})
export class EmployeeDetailComponent {
  employee?: Employee;

  constructor(
    route: ActivatedRoute,
    private readonly employeeService: EmployeeService,
    private readonly router: Router
  ) {
    const id = Number(route.snapshot.paramMap.get('id'));
    this.employee = this.employeeService.getEmployee(id);
  }

  formatSalary(salary: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(salary);
  }

  formatDate(date: string): string {
    if (!date) return '-';
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }).format(new Date(date.includes('T') ? date : `${date}T00:00:00`));
  }

  formatDateTime(date: string): string {
    if (!date) return '-';
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  }

  back(): void {
    this.router.navigate(['/employees']);
  }
}
