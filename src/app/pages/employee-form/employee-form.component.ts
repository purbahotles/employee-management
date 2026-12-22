import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BsDatepickerDirective, BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { TimepickerModule } from 'ngx-bootstrap/timepicker';
import { EmployeeService } from '../../core/services/employee.service';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, BsDatepickerModule, TimepickerModule],
  templateUrl: './employee-form.component.html',
  styleUrl: './employee-form.component.scss'
})
export class EmployeeFormComponent implements AfterViewInit, OnDestroy {
  @ViewChild('birthDatePicker') private birthDatePicker?: BsDatepickerDirective;
  @ViewChild('descriptionDatePicker') private descriptionDatePicker?: BsDatepickerDirective;

  private readonly formBuilder = inject(FormBuilder);
  private readonly employeeService = inject(EmployeeService);
  private readonly router = inject(Router);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private scrollContainer: HTMLElement | null = null;
  private readonly onContentScroll = (): void => {
    this.birthDatePicker?.hide();
    this.descriptionDatePicker?.hide();
    this.closeOverlays();
  };

  readonly today = new Date(new Date().setHours(0, 0, 0, 0));
  readonly datepickerConfig = {
    dateInputFormat: 'YYYY-MM-DD',
    showWeekNumbers: false,
    adaptivePosition: true,
    containerClass: 'theme-blue'
  };
  groupSearch = '';
  groupDropdownOpen = false;
  statusDropdownOpen = false;
  timePickerOpen = false;
  salaryDisplay = '';

  readonly employeeForm = this.formBuilder.nonNullable.group({
    username: ['', Validators.required],
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    birthDate: this.formBuilder.control<Date | null>(null, [Validators.required, this.birthDateNotFutureValidator]),
    basicSalary: [0, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    status: ['', Validators.required],
    group: ['', Validators.required],
    descriptionDate: this.formBuilder.control<Date | null>(null, Validators.required),
    descriptionTime: this.formBuilder.control<Date | null>(null, Validators.required)
  });

  readonly statuses = ['Active', 'Inactive', 'On Leave'];

  ngAfterViewInit(): void {
    this.scrollContainer = this.elementRef.nativeElement.closest('.app-content-scroll');
    this.scrollContainer?.addEventListener('scroll', this.onContentScroll, { passive: true });
  }

  ngOnDestroy(): void {
    this.scrollContainer?.removeEventListener('scroll', this.onContentScroll);
  }

  get filteredGroups(): string[] {
    const query = this.groupSearch.trim().toLowerCase();
    return this.employeeService.getGroups().filter(group => group.toLowerCase().includes(query));
  }

  get descriptionTimeDisplay(): string {
    const time = this.employeeForm.controls.descriptionTime.value;
    return time ? this.formatTime(time) : '';
  }

  toggleGroupDropdown(): void {
    this.groupDropdownOpen = !this.groupDropdownOpen;
    this.statusDropdownOpen = false;
    this.timePickerOpen = false;
    if (this.groupDropdownOpen) {
      this.groupSearch = '';
    }
  }

  toggleStatusDropdown(): void {
    this.statusDropdownOpen = !this.statusDropdownOpen;
    this.groupDropdownOpen = false;
    this.timePickerOpen = false;
  }

  selectStatus(status: string): void {
    this.employeeForm.controls.status.setValue(status);
    this.employeeForm.controls.status.markAsTouched();
    this.statusDropdownOpen = false;
  }

  selectGroup(group: string): void {
    this.employeeForm.controls.group.setValue(group);
    this.employeeForm.controls.group.markAsTouched();
    this.groupDropdownOpen = false;
  }

  @HostListener('document:click')
  closeOverlays(): void {
    this.groupDropdownOpen = false;
    this.statusDropdownOpen = false;
    this.timePickerOpen = false;
  }

  onSalaryInput(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) {
      return;
    }

    const digits = input.value.replace(/\D/g, '');
    const salary = digits ? Number(digits) : 0;
    this.employeeForm.controls.basicSalary.setValue(salary);
    this.employeeForm.controls.basicSalary.markAsDirty();
    this.salaryDisplay = digits
      ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(salary)
      : '';
    input.value = this.salaryDisplay;
    input.setSelectionRange(input.value.length, input.value.length);
  }

  save(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    const { birthDate, descriptionDate, descriptionTime, ...employee } = this.employeeForm.getRawValue();
    if (!(birthDate instanceof Date) || !(descriptionDate instanceof Date) || !(descriptionTime instanceof Date)) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    this.employeeService.addEmployee({
      ...employee,
      birthDate: this.formatDate(birthDate),
      description: `${this.formatDate(descriptionDate)}T${this.formatTime(descriptionTime)}`
    });
    this.employeeService.currentPage = 1;
    this.router.navigate(['/employees']);
  }

  cancel(): void {
    this.router.navigate(['/employees']);
  }

  private birthDateNotFutureValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selected = control.value instanceof Date
      ? new Date(control.value.getFullYear(), control.value.getMonth(), control.value.getDate())
      : new Date(`${control.value}T00:00:00`);
    return selected > today ? { futureDate: true } : null;
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private formatTime(time: Date): string {
    const hours = String(time.getHours()).padStart(2, '0');
    const minutes = String(time.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

}
