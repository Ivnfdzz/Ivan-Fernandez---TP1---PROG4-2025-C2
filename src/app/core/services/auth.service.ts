import { Injectable, signal, WritableSignal, inject } from '@angular/core';
import { SupabaseService } from './supabase';
import { User } from '@supabase/supabase-js';
import { Usuario } from '../../models/usuario';
import { AlertService } from './alert.service';

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    private supabaseService = inject(SupabaseService);
    private alertService = inject(AlertService);

    public usuarioActual: WritableSignal<User | null> = signal<User | null>(null);
    public infoUsuario: WritableSignal<Usuario | null> = signal<Usuario | null>(null);

    constructor() {
        this.initSession();
    }

    private async initSession() {
        await this.supabaseService.sb.auth.getSession();

        this.supabaseService.sb.auth.onAuthStateChange((event, session) => {
            this.usuarioActual.set(session?.user ?? null);
            if (session?.user)this.setUserInfo(session?.user?.id);
        });
    }

    // Limpia signals y cierra sesión
    async logout(): Promise<void> {
        await this.supabaseService.sb.auth.signOut();
        this.usuarioActual.set(null);
        this.infoUsuario.set(null);
        await this.alertService.showAlert({
            title: 'Sesión cerrada',
            icon: 'info',
            text: 'Has cerrado sesión correctamente',
            confirmButtonColor: '#6C5CE7',
        });
    }

    // Login
    async logIn(email: string, password: string): Promise<boolean> {
        try {
            const respuesta = await this.supabaseService.sb.auth.signInWithPassword({
                email,
                password,
            });
            

            if (respuesta.error) {
                await this.alertService.showAlert({
                title: 'Error al iniciar sesión',
                icon: 'error',
                text: 'Verifica tus credenciales e intenta nuevamente',
                confirmButtonColor: '#6C5CE7',
                });
                console.error('Error de login:', respuesta.error);
                return false;
            }

            const user = respuesta.data.user;
            this.usuarioActual.set(user);
            
            if (user) {
                await this.setUserInfo(user.id);
            }

            await this.alertService.showAlert({
                title: '¡Bienvenido!',
                icon: 'success',
                text: 'Has iniciado sesión correctamente',
                confirmButtonColor: '#6C5CE7',
            });

            return true;
        } catch (error) {
            console.error('Error inesperado:', error);
            return false;
        }
    }

    // Registro
    async signUp(email: string, password: string, userData: any): Promise<User | false> {
        const { data, error } = await this.supabaseService.sb.auth.signUp({
        email,
        password,
        });

        if (error) {
            let msj = 'Error al crear la cuenta';
            if (error.message.includes('User already registered')) {
                msj = 'Ya existe una cuenta con este email';
            }
            await this.alertService.showAlert({
                title: 'Error al crear cuenta',
                icon: 'error',
                text: msj,
                confirmButtonColor: '#6C5CE7',
            });
            return false;
        }

        if (!data.user) {
            throw new Error('No se pudo registrar el usuario en Auth.');
        }

        const user = data.user;
        const { error: insertError } = await this.supabaseService.sb.from('usuarios').insert([
        {
            auth_id: user.id,
            nombre: userData.nombre.trim(),
            apellido: userData.apellido.trim(),
            edad: userData.edad,
        },
        ]);
        if (insertError) throw insertError;

        await this.alertService.showAlert({
        title: '¡Cuenta creada!',
        icon: 'success',
        text: 'Revisa tu email para confirmar tu cuenta',
        confirmButtonColor: '#6C5CE7',
        });

        return user;
    }

    async setUserInfo(userId: string): Promise<void> {
        const { data, error } = await this.supabaseService.sb
        .from('usuarios')
        .select('*')
        .eq('auth_id', userId)
        .single();

        if (!error && data) {
            this.infoUsuario.set(data);
        } else {
            this.infoUsuario.set(null);
        }
    }
}