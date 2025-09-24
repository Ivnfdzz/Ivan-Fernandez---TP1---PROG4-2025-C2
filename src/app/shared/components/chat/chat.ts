import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import Mensaje from '../../../models/mensaje';
import { RealtimeService } from '../../../core/services/realtime.service';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat',
  imports: [FormsModule, CommonModule],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
})
export class Chat {
  msj = '';
  authService = inject(AuthService);
  router = inject(Router);
  realtime = inject(RealtimeService);
  mensajes = signal<Mensaje[]>([]);
  chatAbierto = signal<boolean>(false);

  get userId() {
    return this.authService.infoUsuario()?.id ?? 0;
  }

  get userName() {
    return this.authService.infoUsuario()?.nombre ?? '';
  }

  get canSend() {
    return this.authService.usuarioActual() !== null;
  }

  toggleChat() {
    this.chatAbierto.update((abierto) => !abierto);
  }

  ngOnInit(): void {
    this.realtime.createChannel();  

    this.cargarMensajes();

    const canal = this.realtime.getChannel();
    if (!canal) return;

    canal
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat',
        },
        (payload: { new: Mensaje }) => {
          this.cargarMensajes();
        }
      )
      .subscribe();
  }

  enviarMensaje() {
    if (!this.canSend) {
      this.router.navigate(['/login']);
      return;
    }
    if (this.msj.trim().length === 0) return;

    const authId = this.authService.usuarioActual()?.id;
    if (!authId) {
      this.router.navigate(['/login']);
      return;
    }
    this.realtime.crear(this.msj, authId);
    
    this.msj = '';
  }

  private async cargarMensajes() {
    try {
      const array = await this.realtime.traerMensajes();
      this.mensajes.set(array);
    } catch (error) {
      throw new Error('Error al cargar mensajes:' + error);
    }
  }
}