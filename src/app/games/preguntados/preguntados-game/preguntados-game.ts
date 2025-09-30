import { Component, inject, signal } from '@angular/core';
import { PreguntadosService } from '../service/preguntados.service';
import { PREGUNTADOS_CATEGORIES, PREGUNTADOS_CONFIG } from '../constants/preguntados.constants';
import { AuthService } from '../../../core/services/auth.service';
import { RouterLink } from '@angular/router';
import { AlertService } from '../../../core/services/alert.service';

@Component({
  selector: 'app-preguntados-game',
  templateUrl: './preguntados-game.html',
  imports: [RouterLink],
  styleUrl: './preguntados-game.css'
})
export class PreguntadosGame {
  preguntadosService = inject(PreguntadosService);
  authService = inject(AuthService);
  alertService = inject(AlertService);

  categorias = PREGUNTADOS_CATEGORIES;
  categoriaActual = signal(PREGUNTADOS_CATEGORIES[0]);
  preguntas = this.preguntadosService.preguntas;
  cargando = this.preguntadosService.cargando;

  preguntaActualIdx = signal(0);
  puntaje = signal(0);
  aciertos = signal(0);
  errores = signal(0);
  juegoFinalizado = signal(false);

  ngOnInit() {
    // Elegir categoría aleatoria
    const randomIdx = Math.floor(Math.random() * this.categorias.length);
    const categoria = this.categorias[randomIdx];
    this.categoriaActual.set(categoria);

    // Traer preguntas usando la URL específica de la categoría
    this.preguntadosService.traerPreguntasPorUrl(categoria.apiUrl);

    // Resetear estado
    this.preguntaActualIdx.set(0);
    this.puntaje.set(0);
    this.aciertos.set(0);
    this.errores.set(0);
    this.juegoFinalizado.set(false);
  }

  async manejarRespuesta(opcion: string) {
    const pregunta = this.preguntas()[this.preguntaActualIdx()];
    if (!pregunta) return;

    if (opcion === pregunta.correct_answer) {
      this.puntaje.update(p => p + PREGUNTADOS_CONFIG.PUNTOS_ACIERTO);
      this.aciertos.update(a => a + 1);
      this.alertService.showToast({
        text: '¡Correcto!',
        icon: 'success',
        position: 'bottom-right',
      });
    } else {
      this.puntaje.update(p => p - PREGUNTADOS_CONFIG.PUNTOS_ERROR);
      this.errores.update(e => e + 1);
      this.alertService.showToast({
        text: 'Incorrecto',
        icon: 'error',
        position: 'bottom-right',
      });
    }

    if (this.esFinDePartida()) {
      await this.finalizarPartida();
    } else {
      this.preguntaActualIdx.update(i => i + 1);
    }
  }

  esFinDePartida(): boolean {
    return this.preguntaActualIdx() >= this.preguntas().length - 1;
  }

  async finalizarPartida() {
    this.juegoFinalizado.set(true);
    const user = this.authService.infoUsuario();
    if (user) {
      await this.preguntadosService.guardarScore({
        user_id: user.id,
        score: this.puntaje(),
        correct_answers: this.aciertos(),
        incorrect_answers: this.errores()
      });
    }

    const result = await this.alertService.showAlert({
      title: '¡Partida finalizada!',
      html: `
        <div style="text-align:center">
          <div style="margin-bottom:1rem;">
            <span style="display:inline-block; background:#1e90ff22; color:#1e90ff; font-weight:600; border-radius:12px; padding:0.4rem 1.2rem; margin-right:0.5rem;">
              Puntaje: <b>${this.puntaje()}</b>
            </span>
            <span style="display:inline-block; background:#28c87822; color:#28c878; font-weight:600; border-radius:12px; padding:0.4rem 1.2rem;">
              Aciertos: <b>${this.aciertos()}</b>
            </span>
            <span style="display:inline-block; background:#ff4d4d22; color:#ff4d4d; font-weight:600; border-radius:12px; padding:0.4rem 1.2rem; margin-left:0.5rem;">
              Errores: <b>${this.errores()}</b>
            </span>
          </div>
          <div style="font-size:1.1rem;">¿Queres jugar de nuevo?</div>
        </div>
      `,
      confirmButtonText: 'Jugar de nuevo'
    });

    if (result.isConfirmed) {
      this.ngOnInit();
    }
  }

  get categoriaImagen(): string | undefined {
    return this.categoriaActual()?.image;
  }

  get categoriaNombre(): string {
    return this.categoriaActual()?.label ?? '';
  }

  reiniciarPartida() {
    this.ngOnInit();
  }
}