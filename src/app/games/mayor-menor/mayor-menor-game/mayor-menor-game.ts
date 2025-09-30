import { Component, inject, signal } from '@angular/core';
import { MayorMenorService } from '../services/mayor-menor.service';
import { Carta } from '../models/mayor-menor.interface';
import { AlertService } from '../../../core/services/alert.service';
import { AuthService } from '../../../core/services/auth.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-mayor-menor-game',
  imports: [RouterLink],
  templateUrl: './mayor-menor-game.html',
  styleUrl: './mayor-menor-game.css'
})
export class MayorMenorGame {
  private authService = inject(AuthService);
  private mayorMenorService = inject(MayorMenorService);
  private alertService = inject(AlertService);

  cartaActual = signal<Carta | null>(null);
  cartasRestantes = signal<number>(0);
  puntos = signal<number>(0);
  aciertos = signal<number>(0);
  animando = signal<boolean>(false);
  timer: number = 60;
  tiempoRestante = signal<number>(this.timer);
  intervalId: any = null;
  partidaActiva = signal<boolean>(false);

  ngOnInit() {
    this.comenzarPartida();
  }

  comenzarPartida(){
    this.mayorMenorService.iniciarPartida();
    this.tiempoRestante.set(this.timer);
    this.partidaActiva.set(true);
    this.iniciarTimer();
    this.actualizarEstado();
  }

  async jugar(prediccion: 'mayor' | 'menor') {
    this.mayorMenorService.jugar(prediccion);
    this.actualizarEstado();
    this.checkFinPartida();
  }

  actualizarEstado() {
    this.cartaActual.set(this.mayorMenorService.getCartaActual());
    this.cartasRestantes.set(this.mayorMenorService.cartasRestantes);
    this.puntos.set(this.mayorMenorService.getPuntos());
    this.aciertos.set(this.mayorMenorService.getAciertos());
  }

  iniciarTimer() {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => {
      const nuevoTiempo = this.tiempoRestante() - 1;
      this.tiempoRestante.set(nuevoTiempo);
      this.checkFinPartida();
    }, 1000);
  }

  checkFinPartida(): boolean{
    if (this.tiempoRestante() <= 0) {
      this.finalizarPartida('tiempo');
      return true;
    }
    if (this.cartasRestantes() === 0) {
      this.finalizarPartida('cartas');
      return true;
    }
    return false;
  }

  async finalizarPartida(motivo: 'tiempo' | 'cartas') {
    clearInterval(this.intervalId);
    this.partidaActiva.set(false);

    const puntos = this.puntos();
    const aciertos = this.aciertos();
    const errores = this.mayorMenorService.getErrores();
    const userId = this.authService.infoUsuario()?.id;
    if (userId) await this.mayorMenorService.guardarScore(userId);

    const result = await this.alertService.showAlert({
        title: `${motivo === 'tiempo' ? '¡Se acabó el tiempo!' : '¡No quedan cartas!'}`,
        html: `
          <div style="text-align:center">
            <div style="margin-bottom:1rem;">
              <span style="display:inline-block; background:#1e90ff22; color:#1e90ff; font-weight:600; border-radius:12px; padding:0.4rem 1.2rem; margin-right:0.5rem;">
                Puntaje: <b>${puntos}</b>
              </span>
              <span style="display:inline-block; background:#28c87822; color:#28c878; font-weight:600; border-radius:12px; padding:0.4rem 1.2rem;">
                Aciertos: <b>${aciertos}</b>
              </span>
              <span style="display:inline-block; background:#ff4d4d22; color:#ff4d4d; font-weight:600; border-radius:12px; padding:0.4rem 1.2rem; margin-left:0.5rem;">
                Errores: <b>${errores}</b>
              </span>
            </div>
            <div style="font-size:1.1rem;">¿Queres jugar de nuevo?</div>
          </div>
        `,
        confirmButtonText: 'Jugar de nuevo'
    });

    if (result.isConfirmed) {
      this.comenzarPartida();
    }
  }

  get carta() {
    return this.cartaActual();
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.partidaActiva.set(false);
  }
}
