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
    public nombreUsuario: WritableSignal<string | null> = signal<string | null>(null);

    constructor() {
        this.supabase = createClient(this.url, this.key);
        this.initializeAuth();
    }

    private async initializeAuth() {
        const { data: { session } } = await this.supabase.auth.getSession();
        if (session?.user) {
            this.usuarioActual.set(session.user);
            await this.setUsername(session.user.id);
        }

        this.supabase.auth.onAuthStateChange(async (event, session) => {
            
            const user = session?.user || null;
            this.usuarioActual.set(user);
            
            if (user) {
                await this.setUsername(user.id);
            } else {
                this.nombreUsuario.set(null);
            }
        });
    }

    get db() {
        return this.supabase;
    }

    get islogged(): boolean {
        return this.usuarioActual() !== null;
    }

    async logIn(email: string, password: string): Promise<boolean> {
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

        if (!respuesta.error && respuesta.data.user) {
            await this.setUsername(respuesta.data.user.id);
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

    async signUp(email: string, password: string, userData: any) {
        const {data, error} = await this.supabase.auth.signUp({
        email,
        password,
        });
        if (error){
            let msj = 'Error al crear la cuenta';
            if (error.message.includes('User already registered')) {
                msj = 'Ya existe una cuenta con este email';
            }

            await Swal.fire({
            title: 'Error al crear cuenta',
            icon: 'error',
            text: msj,
            confirmButtonColor: '#6C5CE7'
            });

            return false;
        }

        if (!data.user) {
            throw new Error('No se pudo registrar el usuario en Auth.');
        }

        const user = data.user;

        const { error: insertError } = await this.supabase.from('usuarios').insert([
        {
            auth_id: data.user.id,
            nombre: userData.nombre.trim(),
            apellido: userData.apellido.trim(),
            edad: userData.edad
        },
        ]);
        if (insertError) throw insertError;

        await Swal.fire({
        title: '¡Cuenta creada!',
        icon: 'success',
        text: 'Revisa tu email para confirmar tu cuenta',
        confirmButtonColor: '#6C5CE7'
        });

        return user;
    }

    async logout(): Promise<void> {
        await this.supabase.auth.signOut();

        await Swal.fire({
            title: 'Sesión cerrada',
            icon: 'info',
            text: 'Has cerrado sesión correctamente',
            confirmButtonColor: '#6C5CE7',
            });
    }

    async setUsername(userId: string): Promise<void> {
        const { data, error } = await this.supabase
            .from('usuarios')
            .select('nombre')
            .eq('auth_id', userId)
            .single();

        if (!error && data) {
            this.nombreUsuario.set(data.nombre);
        } else {
            this.nombreUsuario.set(null);
        }
    }
}