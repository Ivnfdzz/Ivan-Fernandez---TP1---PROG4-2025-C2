import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-ahorcado',
  imports: [CommonModule],
  templateUrl: './ahorcado-page.html',
  styleUrl: './ahorcado-page.css'
})
export class Ahorcado {
  
  private router = inject(Router);
  private authService = inject(AuthService);

  // Verificar si el usuario está autenticado
  get isLogged(): boolean {
    return !!this.authService.usuarioActual();
  }

  // Iniciar juego
  jugar(): void {
    if (!this.isLogged) {
      this.router.navigate(['/login']);
      return;
    }
    
    this.router.navigate(['/ahorcado/play']);
  }

  // Ir al login
  iniciarSesion(): void {
    this.router.navigate(['/login']);
  }
}