import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import Mensaje from '../../../models/mensaje';
import { RealtimeService } from '../../../core/services/realtime.service'
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat',
  imports: [FormsModule, CommonModule],
  templateUrl: './chat.html',
  styleUrl: './chat.css'
})
export class Chat {
  msj = '';
  auth = inject(AuthService);
  router = inject(Router);
  realtime = inject(RealtimeService)
  mensajes = signal<Mensaje[]>([]);
  chatAbierto = signal<boolean>(false);

  get userName(){
    return this.auth.infoUsuario()?.nombre ?? '';
  }

  get canSend(){
    return this.auth.islogged;
  }

  toggleChat() {
    this.chatAbierto.update(abierto => !abierto);
  }

  ngOnInit(): void{
    this.cargarMensajes();

    this.realtime.canal
            .on('postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'chat'
            },
            (payload) => {
              this.mensajes.update((valorAnterior) => {
                valorAnterior.push(payload.new as Mensaje);
                return valorAnterior.slice();
              })
            }
            )
            .subscribe();
  }

  enviarMensaje(){
    if (!this.canSend){
      this.router.navigate(['/login']);
      return;
    }
    if (this.msj.trim().length === 0) return;
    this.realtime.crear(this.msj, this.userName);
    this.msj = '';
  }

  private async cargarMensajes(){
    try {
      const array = await this.realtime.traerMensajes();
      this.mensajes.set(array);
    } catch (error) {
      throw new Error('Error al cargar mensajes:' + error);
    }
    
  }
}
