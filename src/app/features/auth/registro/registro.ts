import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormValidationUtils } from '../../../shared/utils/form-validators';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css',
})
export class Registro {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  registerForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    apellido: ['', [Validators.required, Validators.minLength(2)]],
    edad: ['', [Validators.required, Validators.min(13), Validators.max(120)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]]
  }, {
    validators: this.passwordMatchValidator
  });

  cargando = false;

  passwordMatchValidator(form: any) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    
    if (password && confirmPassword && password !== confirmPassword) {
      return { passwordMismatch: true };
    }
    return null;
  }

  async onSubmit() {
    if (this.registerForm.valid && !this.cargando) {
      this.cargando = true;
      
      const { email, password, nombre, apellido, edad } = this.registerForm.value;
      
      const exito = await this.authService.crearCuenta(
        email as string, 
        password as string,
        {
          nombre: nombre as string,
          apellido: apellido as string,
          edad: Number(edad)
        }
      );

      if (exito) {
        // Según Sprint #2: "se debe iniciar sesión con ese usuario"
        const loginExito = await this.authService.iniciarSesion(
          email as string,
          password as string
        );
        
        if (loginExito) {
          this.router.navigate(['/']);
        }
      }

      this.cargando = false;
    }
  }

  get emailInvalid() {
    return FormValidationUtils.isEmailInvalid(this.registerForm);
  }

  get nombreInvalid() {
    return FormValidationUtils.isNombreInvalid(this.registerForm);
  }

  get apellidoInvalid() {
    return FormValidationUtils.isApellidoInvalid(this.registerForm);
  }

  get edadInvalid() {
    return FormValidationUtils.isEdadInvalid(this.registerForm);
  }

  get passwordInvalid() {
    return FormValidationUtils.isPasswordInvalid(this.registerForm);
  }

  get confirmPasswordInvalid() {
    return FormValidationUtils.isConfirmPasswordInvalid(this.registerForm);
  }

  get passwordMismatch() {
    return FormValidationUtils.isPasswordMismatch(this.registerForm);
  }
}