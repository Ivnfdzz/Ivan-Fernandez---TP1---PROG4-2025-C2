import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, CommonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar {
  authService = inject(AuthService);

  // Getter para verificar si está autenticado
  get estaLogueado() {
    return this.authService.islogged;
  }

  // Getter para obtener el usuario actual
  get usuario() {
    return this.authService.usuarioActual();
  }

  get nombreUsuario() {
    return this.authService.nombreUsuario();
  }

  // Método para cerrar sesión
  async logOut() {
    await this.authService.logout();
  }
}