import { Injectable, signal, inject } from '@angular/core';
import { SupabaseService } from '../../../../core/services/supabase';
import { AhorcadoGameState, AhorcadoScore, AhorcadoStats } from '../models/ahorcado.interface';
import { AHORCADO_CONFIG, PALABRAS_JUEGO } from '../constants/ahorcado.constants';

@Injectable({
  providedIn: 'root'
})
export class AhorcadoGameService {
  
  private supabaseService = inject(SupabaseService);
  
  gameState = signal<AhorcadoGameState>(this.getInitialState());

  private getInitialState(): AhorcadoGameState {
    return {
      palabraAdivinar: [],
      palabraMostrar: [],
      letrasUsadas: [],
      letrasIncorrectas: [],
      intentosRestantes: AHORCADO_CONFIG.MAX_INTENTOS,
      gameStatus: 'playing',
      tiempoInicio: 0,
      tiempoTranscurrido: 0,
      score: 0
    };
  }

  iniciarNuevoJuego(): void {
    const palabraSeleccionada = this.seleccionarPalabraAleatoria();
    const palabraArray = palabraSeleccionada.split('');
    
    this.gameState.set({
      palabraAdivinar: palabraArray,
      palabraMostrar: Array(palabraArray.length).fill('_'),
      letrasUsadas: [],
      letrasIncorrectas: [],
      intentosRestantes: AHORCADO_CONFIG.MAX_INTENTOS,
      gameStatus: 'playing',
      tiempoInicio: Date.now(),
      tiempoTranscurrido: 0,
      score: 0
    });
  }

  private seleccionarPalabraAleatoria(): string {
    const palabras = [...PALABRAS_JUEGO]; // Crear copia para inmutabilidad
    return palabras[Math.floor(Math.random() * palabras.length)];
  }

  seleccionarLetra(letra: string): boolean {
    const state = this.gameState();
    
    if (state.gameStatus !== 'playing' || state.letrasUsadas.includes(letra)) {
      return false;
    }

    const nuevasLetrasUsadas = [...state.letrasUsadas, letra];
    const nuevaPalabraMostrar = [...state.palabraMostrar];
    let nuevasLetrasIncorrectas = [...state.letrasIncorrectas];
    let nuevosIntentos = state.intentosRestantes;
    let letraEncontrada = false;

    // Verificar si la letra está en la palabra
    for (const [posicion, letraAdivinar] of state.palabraAdivinar.entries()) {
      if (letra === letraAdivinar) {
        nuevaPalabraMostrar[posicion] = letraAdivinar;
        letraEncontrada = true;
      }
    }

    // Si la letra no está, es un error
    if (!letraEncontrada) {
      nuevasLetrasIncorrectas.push(letra);
      nuevosIntentos--;
    }

    // Actualizar estado
    this.gameState.update(state => ({
      ...state,
      letrasUsadas: nuevasLetrasUsadas,
      letrasIncorrectas: nuevasLetrasIncorrectas,
      palabraMostrar: nuevaPalabraMostrar,
      intentosRestantes: nuevosIntentos
    }));

    // Verificar si el juego terminó
    this.verificarEstadoJuego();
    
    return letraEncontrada;
  }

  private verificarEstadoJuego(): void {
    const state = this.gameState();
    
    if (!state.palabraMostrar.includes('_')) {
      // Ganó 
      const puntuacion = this.calcularPuntuacion();
      
      this.gameState.update(s => ({ 
        ...s, 
        gameStatus: 'won',
        score: puntuacion 
      }));
      
    } else if (state.intentosRestantes <= 0) {
      // Perdió 
      this.gameState.update(s => ({
        ...s,
        gameStatus: 'lost',
        palabraMostrar: [...s.palabraAdivinar],
        score: 0
      }));
    }
  }

  actualizarTiempo(): void {
    const state = this.gameState();
    if (state.tiempoInicio > 0 && state.gameStatus === 'playing') {
      const tiempoTranscurrido = Math.floor((Date.now() - state.tiempoInicio) / 1000);
      this.gameState.update(s => ({ ...s, tiempoTranscurrido }));
    }
  }

async guardarScore(userId: string): Promise<boolean> {
  const state = this.gameState();
  
  const scoreData: AhorcadoScore = {
    user_id: userId,
    time: state.tiempoTranscurrido,
    letters_chosen: state.letrasUsadas.length,
    won: state.gameStatus === 'won',
    score: state.score || 0
  };

  try {
    
    const { data, error } = await this.supabaseService.sb
      .from('ahorcado_score')
      .insert([scoreData])
      .select();

    if (error) {
      console.error('Error Supabase:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error catch:', error);
    return false;
  }
}

  async obtenerMejoresScores(limit = 10) {
    try {
      const { data, error } = await this.supabaseService.sb
        .from('ahorcado_score')
        .select(`
          *,
          usuarios!inner(nombre, apellido)
        `)
        .eq('won', true)
        .order('score', { ascending: false })
        .order('time', { ascending: true })
        .limit(limit);

      return error ? [] : data;
    } catch (error) {
      console.error('Error obteniendo scores:', error);
      return [];
    }
  }

  async obtenerEstadisticasUsuario(userId: string): Promise<AhorcadoStats | null> {
    try {
      const { data, error } = await this.supabaseService.sb
        .from('ahorcado_score')
        .select('*')
        .eq('user_id', userId);

      if (error || !data) return null;

      const totalGames = data.length;
      const wins = data.filter(game => game.won).length;
      const losses = totalGames - wins;
      const winRate = totalGames > 0 ? (wins / totalGames) * 100 : 0;
      
      const tiemposVictorias = data.filter(game => game.won).map(game => game.time);
      const averageTime = tiemposVictorias.length > 0 
        ? tiemposVictorias.reduce((a, b) => a + b, 0) / tiemposVictorias.length 
        : 0;
      const bestTime = tiemposVictorias.length > 0 ? Math.min(...tiemposVictorias) : 0;

      // Estadísticas de puntuación
      const scoresVictorias = data.filter(game => game.won && game.score).map(game => game.score);
      const averageScore = scoresVictorias.length > 0 
        ? scoresVictorias.reduce((a, b) => a + b, 0) / scoresVictorias.length 
        : 0;
      const highestScore = scoresVictorias.length > 0 ? Math.max(...scoresVictorias) : 0;

      return {
        totalGames,
        wins,
        losses,
        averageTime: Math.round(averageTime),
        bestTime,
        winRate: Math.round(winRate * 100) / 100,
        averageScore: Math.round(averageScore),
        highestScore
      };
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);
      return null;
    }
  }

  resetGame(): void {
    this.gameState.set(this.getInitialState());
  }

calcularPuntuacion(): number {
  const state = this.gameState();
  
  const gano = !state.palabraMostrar.includes('_');
  
  if (!gano) {
    return 0;
  }

  let score = AHORCADO_CONFIG.PUNTOS_BASE;
  const errores = state.letrasIncorrectas.length;
  score -= errores * AHORCADO_CONFIG.PENALIZACION_ERROR;
  score -= state.tiempoTranscurrido * AHORCADO_CONFIG.PENALIZACION_TIEMPO;
  
  const finalScore = Math.max(Math.round(score), AHORCADO_CONFIG.PUNTUACION_MINIMA);
  
  return finalScore;
}
}