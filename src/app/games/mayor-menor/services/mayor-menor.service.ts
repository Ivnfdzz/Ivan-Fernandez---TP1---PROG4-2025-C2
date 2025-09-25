import {inject, Injectable} from '@angular/core';
import {BARAJA, MAYOR_MENOR_CONFIG} from '../constants/mayor-menor.constants'
import {Carta, Partida} from '../models/mayor-menor.interface'
import { SupabaseService } from '../../../core/services/supabase';

@Injectable({
    providedIn: 'root'
})
export class MayorMenorService {
    private supabaseService = inject(SupabaseService);

    private mazo: Carta[] = [];
    private descartadas: Carta[] = [];
    private cartaActual: Carta | null = null;
    private puntos: number = 0;
    private aciertos: number = 0;
    private errores: number = 0;
    private cartasJugadas: Carta[] = [];

    iniciarPartida() {
        this.mazo = this.shuffle([...BARAJA]);
        this.descartadas = [];
        this.cartaActual = this.mazo.shift()!;
        this.puntos = 0;
        this.aciertos = 0;
        this.errores = 0;
        this.cartasJugadas = [this.cartaActual];
    }

    getCartaActual(): Carta | null {
        return this.cartaActual;
    }

    getPuntos(): number {
        return this.puntos;
    }

    getAciertos(): number {
        return this.aciertos;
    }

    getErrores(): number {
        return this.errores;
    }

    getCartasJugadas(): Carta[] {
        return this.cartasJugadas;
    }

    get cartasRestantes(): number {
        return this.mazo.length;
    }

    jugar(prediccion: 'mayor' | 'menor'): {acierto: boolean; carta: Carta} | null {
        if (!this.cartaActual || this.mazo.length === 0) return null;

        // Tomar la siguiente carta
        let siguiente = this.mazo.shift()!;
        // Si el valor es igual al de la carta actual, buscar una diferente
        if (siguiente.valor === this.cartaActual.valor) {
            const idx = this.mazo.findIndex(c => c.valor !== this.cartaActual!.valor);
            if (idx !== -1) {
                // Sacar esa carta del mazo y usarla
                siguiente = this.mazo.splice(idx, 1)[0];
            }
            // Si no hay carta diferente, se usa la que salió (última del mazo)
        }

        const acierto =
            (prediccion === 'mayor' && siguiente.valor > this.cartaActual.valor) ||
            (prediccion === 'menor' && siguiente.valor < this.cartaActual.valor);

        if (acierto){
            this.puntos += MAYOR_MENOR_CONFIG.PUNTOS_ACIERTO;
            this.aciertos++;
        } else {
            this.puntos += MAYOR_MENOR_CONFIG.PUNTOS_ERROR;
            this.errores++;
        }

        this.descartadas.push(this.cartaActual);
        this.cartaActual = siguiente;
        this.cartasJugadas.push(siguiente);

        return {acierto, carta: siguiente};
    }

    private shuffle(array: Carta[]): Carta[] {
        for (let i = array.length -1; i > 0; i--){
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    async guardarScore(userId: string){
        const partida: Partida = {
            userId,
            score: this.puntos,
            aciertos: this.aciertos,
            errores: this.errores,
            cartasJugadas: this.cartasJugadas
        };
        const {error}: any = await this.supabaseService.sb
        .from('mayor_menor_score')
        .insert([partida]);

        return error == null;
    }
}