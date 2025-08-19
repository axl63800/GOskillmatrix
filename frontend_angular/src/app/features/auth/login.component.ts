import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AccessibilityService } from '../../core/services/accessibility.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private accessibilityService: AccessibilityService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  getEmailAriaDescribedBy(): string {
    const describedBy = [];
    if (this.loginForm.get('email')?.hasError('required') && this.loginForm.get('email')?.touched) {
      describedBy.push('email-required-error');
    }
    if (this.loginForm.get('email')?.hasError('email') && this.loginForm.get('email')?.touched) {
      describedBy.push('email-format-error');
    }
    return describedBy.join(' ');
  }

  getPasswordAriaDescribedBy(): string {
    if (this.loginForm.get('password')?.hasError('required') && this.loginForm.get('password')?.touched) {
      return 'password-required-error';
    }
    return '';
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      
      this.authService.login(this.loginForm.value).subscribe({
        next: (response) => {
          this.isLoading = false;
          // Simple notification instead of Material snackBar
          console.log('Login successful!');
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          this.isLoading = false;
          // Simple notification instead of Material snackBar
          console.error('Login failed. Please check your credentials.');
        }
      });
    }
  }
}
