import { Component, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SupabaseService } from '../../../core/services/supabase';
import { AuthService } from '../../../core/services/auth.service';
import { AhorcadoGameService } from '../services/ahorcado.service';
import { ALPHABET, BUTTON_CLASSES } from '../constants/ahorcado.constants';
import { AlertService } from '../../../core/services/alert.service';
import { AHORCADO_SCORES_TABLE } from '../../ahorcado/constants/ahorcado.constants';

@Component({
  selector: 'app-ahorcado-game',
  imports: [CommonModule, RouterLink],
  templateUrl: './ahorcado-game.html',
  styleUrl: './ahorcado-game.css'
})
export class AhorcadoGame {
  private supabaseService = inject(SupabaseService);
  private authService = inject(AuthService);
  private gameService = inject(AhorcadoGameService);
  private alertService = inject(AlertService);

  alphabet = ALPHABET;
  buttonClasses = BUTTON_CLASSES;

  gameState = this.gameService.gameState;

  private timer: any;

  constructor() {

    effect(() => {
      const state = this.gameState();
      if (state.gameStatus === 'playing' && state.tiempoInicio > 0) {
        this.startTimer();
      } else {
        this.stopTimer();
        if (state.gameStatus !== 'playing') {
          this.guardarScore()
          this.mostrarResultado();
        }
      }
    });
  }

  ngOnInit() {
    this.gameService.iniciarNuevoJuego();
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  onLetterClick(letra: string): void {
    this.gameService.seleccionarLetra(letra);
  }

  private startTimer(): void {
    this.timer = setInterval(() => {
      this.gameService.actualizarTiempo();
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private async guardarScore(): Promise<void> {
    const usuario = this.authService.infoUsuario();
    
    if (!usuario?.id) {
      throw new Error('Usuario no autenticado');
    }

    const currentState = this.gameState();


    const scoreData = {
      userId: usuario.id,
      time: currentState.tiempoTranscurrido,
      letters_chosen: currentState.letrasUsadas.length,
      won: currentState.gameStatus === 'won',
      score: currentState.score || 0
    };

    try {
      const { data, error } = await this.supabaseService.sb
        .from(AHORCADO_SCORES_TABLE)
        .insert(scoreData)

      if (error) {
      } else {
        throw new Error('Error al guardar el score: ' + error);
      }

    } catch (err) {
      throw new Error('Error inesperado al guardar el score: ' + err);
    }
  }

  getLetterClass(letra: string): string {
    const state = this.gameState();
    
    if (state.letrasIncorrectas.includes(letra)) {
      return this.buttonClasses.INCORRECT;
    }
    if (state.letrasUsadas.includes(letra) && !state.letrasIncorrectas.includes(letra)) {
      return this.buttonClasses.CORRECT;
    }
    if (state.letrasUsadas.includes(letra)) {
      return this.buttonClasses.USED;
    }
    return this.buttonClasses.DEFAULT;
  }

  isLetterDisabled(letra: string): boolean {
    return this.gameState().letrasUsadas.includes(letra) || this.gameState().gameStatus !== 'playing';
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  volverAJugar(): void {
    this.gameService.iniciarNuevoJuego();
  }

  getProgressWidth(): number {
    const mostrar = this.gameState().palabraMostrar;
    const adivinar = this.gameState().palabraAdivinar;
    if (!mostrar || !adivinar || adivinar.length === 0) return 0;
    const descubiertas = mostrar.filter((l: string) => l !== '_').length;
    return (descubiertas / adivinar.length) * 100;
  }

  getDiscoveredLettersCount(): number {
    const palabraMostrar = this.gameState().palabraMostrar;
    if (!palabraMostrar) return 0;
    return palabraMostrar.filter((l: string) => l !== '_').length;
  }


  getHangmanImage(): string {
    const errores = 6 - this.gameState().intentosRestantes;
    return `images/hangman/hangman-${errores}.png`;
  }

  getHangmanAlt(): string {
    const errores = 6 - this.gameState().intentosRestantes;
    const descriptions = [
      'Vacío',
      'Cabeza',
      'Torso',
      'Brazo izquierdo',
      'Brazo derecho',
      'Pierna izquierda',
      'Pierna derecha'
    ];
    return descriptions[errores] || 'Ahorcado';
  }

    private async mostrarResultado(): Promise<void> {
    const state = this.gameState();
    const resultado = state.gameStatus === 'won' ? '¡Ganaste!' : '¡Perdiste!';

    const result = await this.alertService.showAlert({
      title: resultado,
      html: `
        <div style="text-align:center">
        <span stlye="margin-bottom:5rem;">La palabra era: ${state.palabraAdivinar.join('')}</span>
          <div style="margin-bottom:1rem;">
            <span style="display:inline-block; background:#1e90ff22; color:#1e90ff; font-weight:600; border-radius:12px; padding:0.4rem 1.2rem; margin-right:0.5rem;">
              Puntaje: <b>${state.score ?? 0}</b>
            </span>
            <span style="display:inline-block; background:#28c87822; color:#28c878; font-weight:600; border-radius:12px; padding:0.4rem 1.2rem;">
              Letras elegidas: <b>${state.letrasUsadas.length}</b>
            </span>
            <span style="display:inline-block; background:#ff4d4d22; color:#ff4d4d; font-weight:600; border-radius:12px; padding:0.4rem 1.2rem; margin-left:0.5rem;">
              Tiempo: <b>${this.formatTime(state.tiempoTranscurrido)}</b>
            </span>
          </div>
          <div style="font-size:1.1rem;">¿Queres jugar de nuevo?</div>
        </div>
      `,
      confirmButtonText: 'Jugar de nuevo'
    });
    if (result.isConfirmed) this.volverAJugar();
  }
}