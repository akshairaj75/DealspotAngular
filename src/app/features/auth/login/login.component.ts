import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { CityService } from '../../../core/services/city.service';
import { TranslationService } from '../../../core/services/translation.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { City } from '../../../core/models';

type AuthMode = 'login' | 'register' | 'admin';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslatePipe],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private cityService = inject(CityService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  translationService = inject(TranslationService);

  currentLang = this.translationService.currentLang;
  
  mode: AuthMode = 'login';
  cities: City[] = [];
  errorMessage = '';
  loading = false;
  returnUrl = '/';

  // Forms
  loginForm!: FormGroup;
  registerForm!: FormGroup;
  adminLoginForm!: FormGroup;

  ngOnInit(): void {
    this.cityService.getCities().subscribe(c => this.cities = c);
    
    // Initialise Forms
    this.initForms();

    // Check query params for mode or return url
    this.route.queryParams.subscribe(params => {
      this.returnUrl = params['returnUrl'] || '/';
      if (params['admin'] === 'true') {
        this.mode = 'admin';
      } else if (this.router.url.includes('/register')) {
        this.mode = 'register';
      } else {
        this.mode = 'login';
      }
    });
  }

  private initForms(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.registerForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[+0-9]{10,14}$/)]],
      cityId: ['', [Validators.required]]
    });

    this.adminLoginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  setMode(newMode: AuthMode): void {
    this.mode = newMode;
    this.errorMessage = '';
  }

  onLoginSubmit(): void {
    if (this.loginForm.invalid) return;
    this.loading = true;
    this.errorMessage = '';

    const { email, password } = this.loginForm.value;
    this.authService.login(email, password).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.message || 'Invalid email or password.';
      }
    });
  }

  onRegisterSubmit(): void {
    if (this.registerForm.invalid) return;
    this.loading = true;
    this.errorMessage = '';

    const { fullName, email, phone, cityId } = this.registerForm.value;
    this.authService.register(fullName, email, phone, Number(cityId)).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.message || 'Registration failed. Try again.';
      }
    });
  }

  onAdminLoginSubmit(): void {
    if (this.adminLoginForm.invalid) return;
    this.loading = true;
    this.errorMessage = '';

    const { email, password } = this.adminLoginForm.value;
    this.authService.adminLogin(email, password).subscribe({
      next: () => {
        this.loading = false;
        // Redirect to admin panel
        this.router.navigate(['/admin']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.message || 'Invalid credentials or you do not have permission.';
      }
    });
  }
}
