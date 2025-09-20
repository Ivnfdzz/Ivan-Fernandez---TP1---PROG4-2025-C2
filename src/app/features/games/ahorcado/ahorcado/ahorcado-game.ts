import { Component, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SupabaseService } from '../../../../core/services/supabase';
import { AuthService } from '../../../../core/services/auth.service';
import { AhorcadoGameService } from '../services/ahorcado.service';
import { ALPHABET, BUTTON_CLASSES } from '../constants/ahorcado.constants';

@Component({
  selector: 'app-ahorcado-game',
  imports: [CommonModule],
  templateUrl: './ahorcado-game.html',
  styleUrl: './ahorcado-game.css'
})
export class AhorcadoGame {
  
  private router = inject(Router);
  private supabaseService = inject(SupabaseService);
  private authService = inject(AuthService);
  private gameService = inject(AhorcadoGameService);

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
          this.guardarScore();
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
      user_id: usuario.id,
      time: currentState.tiempoTranscurrido,
      letters_chosen: currentState.letrasUsadas.length,
      won: currentState.gameStatus === 'won',
      score: currentState.score || 0
    };

    try {
      const { data, error } = await this.supabaseService.sb
        .from('ahorcado_score')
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

  volverAlMenu(): void {
    this.router.navigate(['/home']);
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
    return `images/hangman-${errores}.png`;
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
}