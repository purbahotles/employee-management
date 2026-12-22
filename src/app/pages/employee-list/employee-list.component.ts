import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { Employee } from '../../core/models/employee.model';
import { EmployeeService } from '../../core/services/employee.service';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TooltipModule],
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.scss'
})
export class EmployeeListComponent {
  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  pagedEmployees: Employee[] = [];
  notification = '';
  notificationType: 'edit' | 'delete' = 'edit';

  get searchName(): string { return this.employeeService.searchName; }
  set searchName(value: string) { this.employeeService.searchName = value; this.applyFilters(); }

  get searchStatus(): string { return this.employeeService.searchStatus; }
  set searchStatus(value: string) { this.employeeService.searchStatus = value; this.applyFilters(); }

  get pageSize(): number { return this.employeeService.pageSize; }
  set pageSize(value: number) { this.employeeService.pageSize = Number(value); this.employeeService.currentPage = 1; this.applyFilters(); }

  get currentPage(): number { return this.employeeService.currentPage; }
  get totalPages(): number { return Math.max(1, Math.ceil(this.filteredEmployees.length / this.pageSize)); }

  constructor(
    readonly employeeService: EmployeeService,
    private readonly router: Router
  ) {
    this.employeeService.employees$.subscribe(employees => {
      this.employees = employees;
      this.applyFilters();
    });

  }

  applyFilters(): void {
    const nameQuery = this.searchName.trim().toLowerCase();
    const statusQuery = this.searchStatus.trim().toLowerCase();

    this.filteredEmployees = this.employees.filter(employee => {
      const fullName = `${employee.firstName} ${employee.lastName}`.toLowerCase();
      const matchesName = !nameQuery || fullName.includes(nameQuery) || employee.username.toLowerCase().includes(nameQuery);
      const matchesStatus = !statusQuery || employee.status.toLowerCase().includes(statusQuery);
      return matchesName && matchesStatus;
    });

    const column = this.employeeService.sortColumn;
    const direction = this.employeeService.sortDirection === 'asc' ? 1 : -1;
    this.filteredEmployees.sort((a, b) => {
      const aValue = a[column];
      const bValue = b[column];
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return (aValue - bValue) * direction;
      }
      return String(aValue).localeCompare(String(bValue)) * direction;
    });

    if (this.currentPage > this.totalPages) {
      this.employeeService.currentPage = this.totalPages;
    }
    const start = (this.currentPage - 1) * this.pageSize;
    this.pagedEmployees = this.filteredEmployees.slice(start, start + this.pageSize);
  }

  sort(column: keyof Employee): void {
    if (this.employeeService.sortColumn === column) {
      this.employeeService.sortDirection = this.employeeService.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.employeeService.sortColumn = column;
      this.employeeService.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  sortArrow(column: keyof Employee): string {
    if (this.employeeService.sortColumn !== column) {
      return '↕';
    }

    return this.employeeService.sortDirection === 'asc' ? '↑' : '↓';
  }

  sortAria(column: keyof Employee): 'ascending' | 'descending' | 'none' {
    if (this.employeeService.sortColumn !== column) {
      return 'none';
    }

    return this.employeeService.sortDirection === 'asc' ? 'ascending' : 'descending';
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.employeeService.currentPage = page;
      this.applyFilters();
    }
  }

  editEmployee(employee: Employee): void {
    this.showNotification(`Employee ${employee.firstName} ${employee.lastName} dipilih untuk diedit.`, 'edit');
  }

  deleteEmployee(employee: Employee): void {
    this.showNotification(`Employee ${employee.firstName} ${employee.lastName} dipilih untuk dihapus.`, 'delete');
  }

  openDetail(employee: Employee): void {
    this.router.navigate(['/employees', employee.id]);
  }

  onRowKeydown(event: KeyboardEvent, employee: Employee): void {
    if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) {
      return;
    }

    event.preventDefault();
    this.openDetail(employee);
  }

  formatSalary(salary: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(salary);
  }

  private showNotification(message: string, type: 'edit' | 'delete'): void {
    this.notification = message;
    this.notificationType = type;
    window.setTimeout(() => {
      if (this.notification === message) {
        this.notification = '';
      }
    }, 3500);
  }
}
