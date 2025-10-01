import { Injectable, signal, inject } from '@angular/core';
import { ItunesService } from './itunes.service';
import { Track, SongGuesserScore } from '../models/song-guesser.interface';
import { SupabaseService } from '../../../core/services/supabase';
import { SG_CONFIG, SONG_GUESSER_SCORE_TABLE } from '../constants/song-guesser.constants';
import { normalizer } from '../../../shared/utils/normalizer';

@Injectable({
  providedIn: 'root' 
})
export class SongGuesserService {
  private itunesService = inject(ItunesService);
  private supabaseService = inject(SupabaseService);

  public artist = signal<string>('');
  public tracks = signal<Track[]>([]);
  public currentIndex = signal<number>(0);
  public score = signal<number>(0);
  public errors = signal<number>(0);
  public guessed = signal<number>(0);
  public finished = signal<boolean>(false);
  public playedTracks = signal<Track[]>([]);

  async startGame(artistOverride?: string): Promise<Track[]> {
    this.resetGame();
    const { artist, tracks } = artistOverride ? await this.itunesService.getArtistTracks(artistOverride) : await this.itunesService.getRandomArtistTracks();
    this.artist.set(artist);
    this.tracks.set(tracks.slice(0, SG_CONFIG.PREVIEW_ESTIMATED));
    this.currentIndex.set(0);
    return tracks;
  }

  checkAnswer(userInput: string): boolean {
    const currentTrack = this.tracks()[this.currentIndex()];
    const isCorrect = normalizer(currentTrack.trackName) === normalizer(userInput);

    if (isCorrect){
      this.score.set(this.score() + SG_CONFIG.SCORE_CORRECT);
      this.guessed.set(this.guessed() + 1);
    } else {
      this.errors.set(this.errors() + 1);
      this.score.set(this.score() - SG_CONFIG.SCORE_INCORRECT);
    }

    this.playedTracks.set([...this.playedTracks(), this.tracks()[this.currentIndex()]]);
    this.nextRound();
    return isCorrect;
  }

  nextRound() {
    if (this.errors() >= SG_CONFIG.MAX_ERRORS || this.currentIndex() >= SG_CONFIG.ROUNDS - 1) {
      this.finished.set(true);
    } else {
      this.currentIndex.set(this.currentIndex() + 1);
    }
  }

  resetGame() {
    this.artist.set('');
    this.tracks.set([]);
    this.currentIndex.set(0);
    this.score.set(0);
    this.errors.set(0);
    this.guessed.set(0);
    this.finished.set(false);
    this.playedTracks.set([]);
  }

  async saveScore(scoreData: SongGuesserScore): Promise<boolean> {
    const { error } = await this.supabaseService.sb
      .from(SONG_GUESSER_SCORE_TABLE)
      .insert(scoreData);
    
    if (error) {
      console.error('Error guardando score:', error);
      return false;
    }
    
    return true;
  }

  get FetchedTracks(){
    return this.tracks;
  }

}