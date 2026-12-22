import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Employee } from '../models/employee.model';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly groups = [
    'Engineering',
    'Human Resources',
    'Finance',
    'Marketing',
    'Operations',
    'Sales',
    'Design',
    'Legal',
    'Customer Success',
    'Research'
  ];

  private readonly employeesSubject = new BehaviorSubject<Employee[]>(this.createEmployees());

  readonly employees$ = this.employeesSubject.asObservable();

  searchName = '';
  searchStatus = '';
  pageSize = 10;
  currentPage = 1;
  sortColumn: keyof Employee = 'id';
  sortDirection: 'asc' | 'desc' = 'asc';

  getEmployees(): Employee[] {
    return this.employeesSubject.value;
  }

  getEmployee(id: number): Employee | undefined {
    return this.getEmployees().find(employee => employee.id === id);
  }

  addEmployee(employee: Omit<Employee, 'id'>): void {
    const employees = this.getEmployees();
    const nextId = employees.length ? Math.max(...employees.map(item => item.id)) + 1 : 1;
    this.employeesSubject.next([...employees, { ...employee, id: nextId }]);
  }

  deleteEmployee(id: number): void {
    this.employeesSubject.next(this.getEmployees().filter(employee => employee.id !== id));
  }

  getGroups(): string[] {
    return this.groups;
  }

  // In-memory demo data only: birthDate is YYYY-MM-DD, description is local
  // YYYY-MM-DDTHH:mm:ss without a timezone, basicSalary is numeric, and id is generated locally.
  // TypeScript/JavaScript uses number (IEEE-754 double); send basicSalary as a JSON number.
  // In OpenAPI, describe it as type: number, format: double.
  // For API integration, use a separate DTO, omit the local id, and wrap as { employee: ... }
  // only if required. Serialize datetime fields using the API's agreed ISO 8601/timezone format;
  // prefer a date-only birthDate contract when possible.
  private createEmployees(): Employee[] {
    const firstNames = ['Aditya', 'Anisa', 'Budi', 'Citra', 'Dimas', 'Eka', 'Farah', 'Galih', 'Hana', 'Irfan'];
    const lastNames = ['Pratama', 'Putri', 'Santoso', 'Wijaya', 'Kusuma', 'Permata', 'Nugraha', 'Rahma', 'Saputra', 'Lestari'];
    const statuses = ['Active', 'Inactive', 'On Leave'];

    return Array.from({ length: 120 }, (_, index) => {
      const id = index + 1;
      const firstName = firstNames[index % firstNames.length];
      const lastName = lastNames[(index * 3) % lastNames.length];
      const year = 1988 + (index % 15);
      const month = String((index % 12) + 1).padStart(2, '0');
      const day = String((index % 27) + 1).padStart(2, '0');

      return {
        id,
        username: `${firstName.toLowerCase()}${id}`,
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${id}@example.com`,
        birthDate: `${year}-${month}-${day}`,
        basicSalary: 6000000 + ((index * 275000) % 10000000),
        status: statuses[index % statuses.length],
        group: this.groups[index % this.groups.length],
        description: `${year}-${month}-${day}T09:00:00`
      };
    });
  }
}
