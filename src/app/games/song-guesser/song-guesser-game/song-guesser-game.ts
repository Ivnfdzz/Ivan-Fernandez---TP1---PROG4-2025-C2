import { Component, inject, signal, ViewChild, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SongGuesserService } from '../services/song-guesser.service';
import { AuthService } from '../../../core/services/auth.service';
import { AlertService } from '../../../core/services/alert.service';
import { RouterLink } from '@angular/router';
import { SG_CONFIG } from '../constants/song-guesser.constants';
import { Track } from '../models/song-guesser.interface';
import { normalizer } from '../../../shared/utils/normalizer';

@Component({
  selector: 'app-song-guess-game',
  imports: [RouterLink, FormsModule, CommonModule],
  templateUrl: './song-guesser-game.html',
  styleUrl: './song-guesser-game.css'
})
export class SongGuesserGame {
  songGuesserService = inject(SongGuesserService);
  authService = inject(AuthService);
  alertService = inject(AlertService);
  selectedArtist: string = '';
  artist = this.songGuesserService.artist;
  tracks = this.songGuesserService.tracks;
  currentIndex = this.songGuesserService.currentIndex;
  score = this.songGuesserService.score;
  errors = this.songGuesserService.errors;
  guessed = this.songGuesserService.guessed;
  finished = this.songGuesserService.finished;
  playedTracks = this.songGuesserService.playedTracks;
  filteredTracks = signal<Track[]>([]);
  showDropdown = signal(false);

  userInput: string = '';
  loading = signal(false);

  gameState = signal<'init' | 'countdown' | 'playing' | 'guessing' | 'feedback' | 'finished'>('init');
  countdown = signal(3);
  public SG_CONFIG = SG_CONFIG;

  clipPlaying = signal(false);
  guessTimeLeft = signal(SG_CONFIG.GUESS_WINDOW);

  private clipTimer: any = null;
  private guessTimer: any = null;
  private countdownTimer: any = null;

  @ViewChild('audio') audioRef!: ElementRef<HTMLAudioElement>;

async startGame() {
  this.loading.set(true);
  const artist = this.selectedArtist.trim();
  await this.songGuesserService.startGame(artist);
  const tracks = await this.songGuesserService.startGame(artist);
  if (!tracks || tracks.length === 0) {
    this.alertService.showToast({
      text: 'No se encontraron canciones para el artista seleccionado.',
      icon: 'error',
      position: 'bottom-right'
    });
    this.loading.set(false);
    return;
  }
  this.guessed.set(0);
  this.userInput = '';
  this.loading.set(false);
  this.nextRound();
}

  nextRound() {
    if (this.songGuesserService.finished()) {
      this.finalizarPartida();
      return;
    }
    this.startCountdown();
  }

  startCountdown() {
    this.gameState.set('countdown');
    this.countdown.set(3);
    if (this.countdownTimer) clearInterval(this.countdownTimer);
    this.countdownTimer = setInterval(() => {
      this.countdown.set(this.countdown() - 1);
      if (this.countdown() <= 0) {
        clearInterval(this.countdownTimer);
        this.playClip();
      }
    }, 1000);
  }

  playClip() {
    this.gameState.set('playing');
    const track = this.tracks()[this.currentIndex()];
    if (!track) return;

    const audio = this.audioRef.nativeElement;
    audio.src = track.previewUrl;
    audio.currentTime = 0;
    audio.play();
    this.clipPlaying.set(true);

    if (this.clipTimer) clearTimeout(this.clipTimer);
    this.clipTimer = setTimeout(() => {
      audio.pause();
      this.clipPlaying.set(false);
      this.startGuessWindow();
    }, SG_CONFIG.CLIP_SECONDS * 1000);
  }

  startGuessWindow() {
    this.gameState.set('guessing');
    this.guessTimeLeft.set(SG_CONFIG.GUESS_WINDOW);
    if (this.guessTimer) clearInterval(this.guessTimer);
    this.guessTimer = setInterval(() => {
      this.guessTimeLeft.set(this.guessTimeLeft() - 1);
      if (this.guessTimeLeft() <= 0) {
        clearInterval(this.guessTimer);
        this.handleAnswerTimeout();
      }
    }, 1000);
  }

  onInputChange() {
    const value = this.userInput.trim().toLowerCase();
    if (value.length >= 3) {
      this.filteredTracks.set(
        this.tracks().filter(track =>
          normalizer(track.trackName).includes(normalizer(value))
        )
      );
      this.showDropdown.set(this.filteredTracks().length > 0);
    } else {
      this.showDropdown.set(false);
    }
  }

  selectTrack(track: Track) {
    this.userInput = track.trackName;
    this.showDropdown.set(false);
  }

async handleAnswer() {
  if (this.gameState() !== 'guessing') return;
  const input = this.userInput.trim();
  if (!input) return;

  if (this.guessTimer) clearInterval(this.guessTimer);

  const isCorrect = this.songGuesserService.checkAnswer(input);

  if (isCorrect) {
    this.alertService.showToast({
      text: '¡Correcto!',
      icon: 'success',
      position: 'bottom-right',
    });
  } else {
    this.alertService.showToast({
      text: 'Incorrecto',
      icon: 'error',
      position: 'bottom-right',
    });
  }

  this.userInput = '';
  this.gameState.set('feedback');

  setTimeout(() => {
    this.nextRound();
  }, 1000);
}

handleAnswerTimeout() {
  if (this.guessTimer) clearInterval(this.guessTimer);

  this.songGuesserService.checkAnswer('');

  this.alertService.showToast({
    text: '¡Tiempo agotado!',
    icon: 'info',
    position: 'bottom-right',
  });

  this.userInput = '';
  this.gameState.set('feedback');

  setTimeout(() => {
    this.nextRound();
  }, 1000);
}

  async finalizarPartida() {
    this.gameState.set('finished');
    this.finished.set(true);
    const user = this.authService.infoUsuario();
    if (user){
      await this.songGuesserService.saveScore({
        userId: user.id,
        score: this.score(),
        errors: this.errors(),
        guessed: this.guessed(),
        artist: this.artist(),
        tracks: this.songGuesserService.playedTracks().map(t => ({
          id: t.trackId,
          name: t.trackName,
          artist: t.artistName
        }))
      });
    }

    const result = await this.alertService.showAlert({
      title: '¡Partida finalizada!',
      html: `
        <div style="text-align:center">
          <div style="margin-bottom:1rem;">
            <span style="display:inline-block; background:#1e90ff22; color:#1e90ff; font-weight:600; border-radius:12px; padding:0.4rem 1.2rem; margin-right:0.5rem;">
              Puntaje: <b>${this.score()}</b>
            </span>
            <span style="display:inline-block; background:#28c87822; color:#28c878; font-weight:600; border-radius:12px; padding:0.4rem 1.2rem;">
              Aciertos: <b>${this.guessed()}</b>
            </span>
            <span style="display:inline-block; background:#ff4d4d22; color:#ff4d4d; font-weight:600; border-radius:12px; padding:0.4rem 1.2rem; margin-left:0.5rem;">
              Errores: <b>${this.errors()}</b>
            </span>
          </div>
          <div style="font-size:1.1rem;">¿Queres jugar de nuevo?</div>
        </div>
      `,
      confirmButtonText: 'Jugar de nuevo'
    });

    if (result.isConfirmed) {
      this.songGuesserService.resetGame();
      this.gameState.set('init');
    }
  }

  ngOnDestroy() {
    if (this.clipTimer) clearTimeout(this.clipTimer);
    if (this.guessTimer) clearInterval(this.guessTimer);
    if (this.countdownTimer) clearInterval(this.countdownTimer);
  }
}