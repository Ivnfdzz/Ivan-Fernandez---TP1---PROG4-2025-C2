import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { PreguntadosPregunta, PreguntadosScores } from '../models/preguntados.interface';
import { PREGUNTADOS_CONFIG, PREGUNTADOS_SCORES_TABLE } from '../constants/preguntados.constants';
import { SupabaseService } from '../../../core/services/supabase';

@Injectable({
  providedIn: 'root',
})
export class PreguntadosService {
    private http = inject(HttpClient);
    private supabaseService = inject(SupabaseService);

    preguntas = signal<PreguntadosPregunta[]>([]);
    cargando = signal<boolean>(false);

    traerPreguntasPorUrl(apiUrl: string) {
        this.cargando.set(true);
        const peticion: Observable<any> = this.http.get<any>(apiUrl);

        const suscripcion: Subscription = peticion.subscribe((respuesta) => {
        // Decodifica y filtra duplicados por pregunta
        const preguntasDecodificadas = (respuesta.results as any[]).map((q) => ({
            category: this.decodeHtml(q.category),
            question: this.decodeHtml(q.question),
            correct_answer: this.decodeHtml(q.correct_answer),
            incorrect_answers: q.incorrect_answers.map((a: string) => this.decodeHtml(a)),
            all_answers: this.mezclarRespuestas([
                this.decodeHtml(q.correct_answer),
                ...q.incorrect_answers.map((a: string) => this.decodeHtml(a)),
            ]),
        }));

        // Filtra preguntas únicas por el texto de la pregunta
        const preguntasUnicas = preguntasDecodificadas.filter(
            (q, idx, arr) => arr.findIndex(qq => qq.question === q.question) === idx
        );

        // Toma solo las primeras 10 únicas
        this.preguntas.set(preguntasUnicas.slice(0, PREGUNTADOS_CONFIG.MAX_PREGUNTAS));
        this.cargando.set(false);
        suscripcion.unsubscribe();
        });
    }

    // Mezcla las respuestas para que el orden sea aleatorio
    private mezclarRespuestas(respuestas: string[]): string[] {
        return respuestas
        .map((value) => ({ value, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ value }) => value);
    }

    decodeHtml(html: string): string {
        const txt = document.createElement('textarea');
        txt.innerHTML = html;
        return txt.value;
        }

    async guardarScore(scoreData: PreguntadosScores): Promise<boolean> {
        const { error } = await this.supabaseService.sb
        .from(PREGUNTADOS_SCORES_TABLE)
        .insert(scoreData);

        if (error) {
            console.error('Error guardando score:', error);
            return false;
        }
        return true;
    }
}
