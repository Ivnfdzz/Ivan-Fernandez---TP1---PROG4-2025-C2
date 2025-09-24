import { inject, Injectable } from '@angular/core';
import { SupabaseService } from './supabase';
import Mensaje from '../../models/mensaje';

@Injectable({
    providedIn: 'root',
})
export class RealtimeService {
    private supabaseService = inject(SupabaseService);
    private canal: any = 'table-db-changes';
    
    public getChannel(): any {
        return this.canal;
    }
    
    public createChannel(): void {
        this.canal = this.supabaseService.sb.channel('table-db-changes');
    }
    
    async traerMensajes(): Promise<Mensaje[]> {
        const { data, error } = await this.supabaseService.sb
            .from('chat')
            .select('*, usuarios(nombre)');
            
        if (error) {
            return [];
        }
        return data as Mensaje[];
    }
    
    async crear(mensaje: string, authId: string): Promise<void> {
        try {
        // Buscar id interno del usuario
        const { data: user, error: e1 } = await this.supabaseService.sb
            .from('usuarios')
            .select('id')
            .eq('auth_id', authId)
            .single();
    
        if (e1 || !user) throw new Error('Usuario no encontrado para auth_id');
    
        // Insertar mensaje en la tabla chat
        const { error: e2 } = await this.supabaseService.sb
            .from('chat')
            .insert({ mensaje, user_id: user.id });
    
        if (e2) throw e2;
        } catch (err: any) {
        console.error('No se pudo insertar el mensaje', err.message ?? err);
        }
    }
}