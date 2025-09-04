import { Injectable, signal, WritableSignal } from '@angular/core';
import { createClient, Session, SupabaseClient, User } from '@supabase/supabase-js';
import Swal from 'sweetalert2';

@Injectable({
providedIn: 'root',
})
export class AuthService {
    private url = 'https://xlzisximrrmthyxxadfz.supabase.co';
    private key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhsemlzeGltcnJtdGh5eHhhZGZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5MjU4MDIsImV4cCI6MjA3MjUwMTgwMn0.3oC98pL_eV-KcXfdkgAFWRgLrKvRRkp7xfu3BGL2w1M';
    private supabase: SupabaseClient;

public usuarioActual: WritableSignal<User | null> = signal<User | null>(null);

constructor() {
    this.supabase = createClient(this.url, this.key);

    this.supabase.auth.onAuthStateChange((event, session) => {
        console.log('Auth event:', event);
        console.log('Session:', session);
        this.usuarioActual.set(session !== null ? session.user : null);
    });
}

async iniciarSesion(email: string, password: string): Promise<boolean> {
    try {
        const respuesta = await this.supabase.auth.signInWithPassword({
        email: email,
        password: password,
    });

    if (respuesta.error) {
        await Swal.fire({
        title: 'Error al iniciar sesión',
        icon: 'error',
        text: 'Verifica tus credenciales e intenta nuevamente',
        confirmButtonColor: '#6C5CE7',
        });

        console.error('Error de login:', respuesta.error);
        return false;
    }

    await Swal.fire({
        title: '¡Bienvenido!',
        icon: 'success',
        text: 'Has iniciado sesión correctamente',
        confirmButtonColor: '#6C5CE7',
    });

    console.log('Login exitoso:', respuesta.data);
    return true;
    } catch (error) {
    console.error('Error inesperado:', error);
    return false;
    }
}

async crearCuenta(email: string, password: string, userData: {nombre: string, apellido: string, edad: number}): Promise<boolean> {
    try {
        const respuesta = await this.supabase.auth.signUp({
            email: email,
            password: password,
            options: {
            data: {
                nombre: userData.nombre.trim(),
                apellido: userData.apellido.trim(),
                edad: userData.edad,
                nombre_completo: `${userData.nombre} ${userData.apellido}`
                },
            },
});

if (respuesta.error) {
    let mensaje = 'Error al crear la cuenta';
    
    // Manejo específico del error "User already registered"
    if (respuesta.error.message.includes('already registered')) {
    mensaje = 'Este correo ya se encuentra registrado';
    }

    await Swal.fire({
    title: 'Error al crear cuenta',
    icon: 'error',
    text: mensaje,
    confirmButtonColor: '#6C5CE7'
    });
    
    console.error('Error al crear cuenta:', respuesta.error);
    return false;
}

await Swal.fire({
    title: '¡Cuenta creada!',
    icon: 'success',
    text: 'Revisa tu email para confirmar tu cuenta',
    confirmButtonColor: '#6C5CE7'
});

console.log('Cuenta creada:', respuesta.data);
return true;

} catch (error) {
console.error('Error inesperado:', error);
return false;
}
}

async cerrarSesion(): Promise<void> {
    await this.supabase.auth.signOut();

    await Swal.fire({
        title: 'Sesión cerrada',
        icon: 'info',
        text: 'Has cerrado sesión correctamente',
        confirmButtonColor: '#6C5CE7',
        });
}

// Getter para verificar si el usuario está autenticado
get estaAutenticado(): boolean {
    return this.usuarioActual() !== null;
}
}