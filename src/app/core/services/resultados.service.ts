import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase';

@Injectable({ providedIn: 'root' })
export class ResultadosService {
    private supabaseService = inject(SupabaseService);

    async getScores(gameTable: string) {
        const { data } = await this.supabaseService.sb
        .from(gameTable)
        .select('*')
        .order('score', { ascending: false });
        return data;
    }

    async getUserNome(userId: string) {
        const { data, error } = await this.supabaseService.sb
        .from('usuarios')
        .select('nombre')
        .eq('id', userId)
        .single();
        if (error || !data) return null;
        return data.nombre
    }
}
