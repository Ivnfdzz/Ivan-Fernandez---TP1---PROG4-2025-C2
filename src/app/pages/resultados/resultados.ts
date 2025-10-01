import { Component, signal, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ResultadosService } from '../../core/services/resultados.service';
import { AHORCADO_SCORES_TABLE } from '../../games/ahorcado/constants/ahorcado.constants';
import { MAYOR_MENOR_SCORES_TABLE } from '../../games/mayor-menor/constants/mayor-menor.constants';
import { PREGUNTADOS_SCORES_TABLE } from '../../games/preguntados/constants/preguntados.constants';
import { SONG_GUESSER_SCORE_TABLE } from '../../games/song-guesser/constants/song-guesser.constants';

@Component({
  selector: 'app-resultados',
  templateUrl: './resultados.html',
  styleUrl: './resultados.css',
  standalone: true,
  imports: [DatePipe, CommonModule]
})
export class Resultados {
  resultadosService = inject(ResultadosService);

  ahorcadoScores = signal<any[]>([]);
  mayorMenorScores = signal<any[]>([]);
  preguntadosScores = signal<any[]>([]);
  songGuesserScores = signal<any[]>([]);
  ahorcadoOpen = signal(false);
  mayorMenorOpen = signal(false);
  preguntadosOpen = signal(false);
  songGuesserOpen = signal(false);
  showSongModal = signal(false);
  modalSongTracks = signal<any[]>([]);
  selectedSongScore = signal<any | null>(null);
  userNamesMap = signal<Record<string, string>>({});

  async ngOnInit() {
    this.ahorcadoScores.set((await this.resultadosService.getScores(AHORCADO_SCORES_TABLE)) ?? []);
    await this.cargarNombresUsuarios(this.ahorcadoScores());

    this.mayorMenorScores.set((await this.resultadosService.getScores(MAYOR_MENOR_SCORES_TABLE)) ?? []);
    await this.cargarNombresUsuarios(this.mayorMenorScores());

    this.preguntadosScores.set((await this.resultadosService.getScores(PREGUNTADOS_SCORES_TABLE)) ?? []);
    await this.cargarNombresUsuarios(this.preguntadosScores());
    
    this.songGuesserScores.set((await this.resultadosService.getScores(SONG_GUESSER_SCORE_TABLE)) ?? []);
    await this.cargarNombresUsuarios(this.songGuesserScores());

    await this.cargarTodosLosNombresUsuarios();
  }

async openSongModal(tracks: any[], score: any) {
  this.modalSongTracks.set(tracks);
  this.selectedSongScore.set(score);
  this.showSongModal.set(true);
}

  closeSongModal() {
    this.showSongModal.set(false);
    this.modalSongTracks.set([]);
    this.selectedSongScore.set(null);
  }

  async cargarNombresUsuarios(scores: any[]) {
    const ids = Array.from(new Set(scores.map(s => s.userId)));
    const nombres: Record<string, string> = {};

    for (const id of ids) {
      const nombre = await this.resultadosService.getUserNome(id);
      if (nombre) {
        nombres[id] = nombre;
      }
    }
    this.userNamesMap.set(nombres);
  }

  async cargarTodosLosNombresUsuarios() {
    const allScores = [
      ...this.ahorcadoScores(),
      ...this.mayorMenorScores(),
      ...this.preguntadosScores(),
      ...this.songGuesserScores()
    ];

    const ids = Array.from(new Set(
      allScores.map(s => s.userId ?? s.user_id).filter(Boolean)
    ));

    const nombres: Record<string, string> = {};

    for (const id of ids) {
      const nombre = await this.resultadosService.getUserNome(id);
      if (nombre) {
        nombres[id] = nombre;
      }
    }
    this.userNamesMap.set(nombres);
  }
}