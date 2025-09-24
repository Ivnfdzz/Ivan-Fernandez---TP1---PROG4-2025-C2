import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable({
    providedIn: 'root',
})
export class SupabaseService {
    private url = 'https://xlzisximrrmthyxxadfz.supabase.co';
    private key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhsemlzeGltcnJtdGh5eHhhZGZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5MjU4MDIsImV4cCI6MjA3MjUwMTgwMn0.3oC98pL_eV-KcXfdkgAFWRgLrKvRRkp7xfu3BGL2w1M';

    private _supabase: SupabaseClient;

    constructor() {
        this._supabase = createClient(this.url, this.key);
    }

    get sb(): SupabaseClient {
        return this._supabase;
    }

    public updateRealtimeAuth(token: string) {
        this._supabase.realtime.setAuth(token);
    }
}
