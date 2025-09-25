import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { SupabaseService } from '../services/supabase';

export const AlreadyLoggedGuard = async () => {
    const supabaseService = inject(SupabaseService);
    const router = inject(Router);

    const { data } = await supabaseService.sb.auth.getSession();
    return !data.session?.user ? true : router.parseUrl('/home');
}; 