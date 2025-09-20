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

  get estaLogueado() {
    return this.authService.usuarioActual() !== null;
  }

  get usuario() {
    return this.authService.usuarioActual();
  }

  get nombreUsuario() {
    return this.authService.infoUsuario()?.nombre;
  }

  async logOut() {
    await this.authService.logout();
  }
}