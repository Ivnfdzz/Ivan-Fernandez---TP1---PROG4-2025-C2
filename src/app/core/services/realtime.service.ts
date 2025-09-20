import { inject, Injectable } from '@angular/core';
import { SupabaseService } from './supabase';
import Mensaje from '../../models/mensaje';

@Injectable({
    providedIn: 'root'
})
export class RealtimeService {
    private supabaseService = inject(SupabaseService);
    private canal: any = null;

    public getChannel(): any {
        return this.canal;
    }

    public createChannel(): void {
        this.removeChannel();
        this.canal = this.supabaseService.sb.channel('table-db-changes');
    }

    public removeChannel(): void {
        if (this.canal) {
            this.supabaseService.sb.removeChannel(this.canal);
            this.canal = null;
        }
    }

    async traerMensajes(): Promise<Mensaje[]> {
        const { data, error } = await this.supabaseService.sb.from('chat').select('*');
        if (error) {
            return [];
        }
        return data as Mensaje[];
    }

    async crear(mensaje: string, usuario: string): Promise<void> {
        await this.supabaseService.sb.from('chat').insert({ mensaje, usuario });
    }
}