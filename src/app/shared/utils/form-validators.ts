import { AbstractControl } from '@angular/forms';

export class FormValidationUtils {
    static isFieldInvalid(control: AbstractControl | null): boolean {
        return control?.invalid && control?.touched || false;
    }

    static isEmailInvalid(form: any): boolean {
        const email = form.get('email');
        return this.isFieldInvalid(email);
    }

    static isPasswordInvalid(form: any): boolean {
        const password = form.get('password');
        return this.isFieldInvalid(password);
    }

    static isConfirmPasswordInvalid(form: any): boolean {
        const confirmPassword = form.get('confirmPassword');
        return this.isFieldInvalid(confirmPassword);
    }

    // Nuevos validadores según Sprint #2
    static isNombreInvalid(form: any): boolean {
        const nombre = form.get('nombre');
        return this.isFieldInvalid(nombre);
    }

    static isApellidoInvalid(form: any): boolean {
        const apellido = form.get('apellido');
        return this.isFieldInvalid(apellido);
    }

    static isEdadInvalid(form: any): boolean {
        const edad = form.get('edad');
        return this.isFieldInvalid(edad);
    }

    static isPasswordMismatch(form: any): boolean {
        return form.hasError('passwordMismatch') && form.get('confirmPassword')?.touched;
    }
}