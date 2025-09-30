import { Injectable } from '@angular/core';
import { Track } from '../models/song-guesser.interface';
import { ARTISTAS, SG_CONFIG } from '../constants/song-guesser.constants';
import { normalizer } from '../../../shared/utils/normalizer';

@Injectable({
  providedIn: 'root'
})
export class ItunesService {
    private API_URL = 'https://itunes.apple.com/search';

    async search(term: string, artistFilter?: string): Promise<Track[]> {
        const url = `${this.API_URL}?term=${encodeURIComponent(term)}&media=music&entity=song&limit=${SG_CONFIG.PREVIEW_ESTIMATED}`;
        const response = await fetch(url);
        const data = await response.json();


        return (data.results || [])
            .filter((track: any) => !!track.previewUrl)
            .filter((track: any) =>
            !artistFilter ||
            normalizer(track.artistName) === normalizer(artistFilter)
            )
            .map((track: any) => ({
            trackId: track.trackId,
            trackName: track.trackName,
            artistName: track.artistName,
            previewUrl: track.previewUrl
            }));
    }

    getRandomArtist(): string {
        const artistas: string[] = Array.isArray(ARTISTAS) ? ARTISTAS as string[] : (ARTISTAS as string).split(',').map((a: string) => a.trim());
        const idx = Math.floor(Math.random() * artistas.length);
        return artistas[idx];
    }

    async getArtistTracks(artist: string): Promise<{ artist: string, tracks: Track[] }> {
        const tracks = await this.search(artist, artist);
        const uniqueTracks = this.removeDuplicateTracks(tracks);
        return { artist, tracks: this.shuffle(uniqueTracks) };
    }

    async getRandomArtistTracks(): Promise<{ artist: string, tracks: Track[] }> {
        const artist = this.getRandomArtist();
        const tracks = await this.search(artist);
        const uniqueTracks = this.removeDuplicateTracks(tracks);
        return { artist, tracks: this.shuffle(uniqueTracks) };
    }

    removeDuplicateTracks(tracks: Track[]): Track[] {
        const seen = new Set<string>();
        return tracks.filter(track => {
            const normalized = normalizer(track.trackName);
            if (seen.has(normalized)) {
                return false;
            }
            seen.add(normalized);
            return true;
        });
    }

    shuffle<T>(array: T[]): T[] {
    return array
    .map(value => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
    }
}