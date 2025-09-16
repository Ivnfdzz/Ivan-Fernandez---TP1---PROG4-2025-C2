import { inject, Injectable } from '@angular/core';
import { AuthService } from '../services/auth.service';
import Mensaje from '../../interfaces/mensaje'

@Injectable({
    providedIn: 'root'
})
export class RealtimeService{
    private auth = inject(AuthService)
    public canal = this.auth.db.channel('table-db-changes')

    async traerMensajes(): Promise<Mensaje[]> {
        const {data, error} = await this.auth.db.from('chat').select('*')

        if (error){
            return [];
        }
        return data as Mensaje[];
    }

    async crear(mensaje: string, usuario: string): Promise<void>{
        await this.auth.db.from('chat').insert({mensaje: mensaje, usuario: usuario})
    }


}