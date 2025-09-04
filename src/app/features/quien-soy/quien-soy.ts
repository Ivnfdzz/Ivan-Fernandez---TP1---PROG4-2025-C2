import { Component, inject, OnInit } from '@angular/core';
import { GitHubService } from '../../core/services/github.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-quien-soy',
  imports: [CommonModule],
  templateUrl: './quien-soy.html',
  styleUrl: './quien-soy.css'
})
export class QuienSoy implements OnInit {
  
  gitHubService = inject(GitHubService);

  // Propiedades directas en lugar de getters
  misDatos = this.gitHubService.misDatos;
  cargando = this.gitHubService.cargando;

  ngOnInit() {
    // Cargar mis datos al inicializar el componente
    this.gitHubService.traerMisDatos();
  }
}