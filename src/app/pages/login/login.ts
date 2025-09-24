import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormValidationUtils } from '../../shared/utils/form-validators';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  cargando = false;

  async onSubmit() {
    if (this.loginForm.valid && !this.cargando) {
      this.cargando = true;
      
      const { email, password } = this.loginForm.value;
      
      const exito = await this.authService.logIn(
        email as string, 
        password as string
      );

      if (exito) {
        this.router.navigate(['/']);
      }

      this.cargando = false;
    }
  }

  get emailInvalid() {
    return FormValidationUtils.isEmailInvalid(this.loginForm);
  }

  get passwordInvalid() {
    return FormValidationUtils.isPasswordInvalid(this.loginForm);
  }

  async fastLogin(usuario: number){
    if (!this.cargando) {
      this.cargando = true;

      if (usuario === 1) {
        this.loginForm.patchValue({
          email: 'usuario1@gmail.com',
          password: '123456'
        });
      } else if (usuario === 2) {
        this.loginForm.patchValue({
          email: 'usuario2@gmail.com',
          password: '123456'
        });
      } else if (usuario === 3) {
        this.loginForm.patchValue({
          email: 'usuario3@gmail.com',
          password: '123456'
        });
      }
      
      this.cargando = false;
      }
  }
}