export interface Track {
    trackId: number;
    trackName: string;
    artistName: string;
    previewUrl: string;
}

export interface SongGuesserScore{
    userId: string;
    score: number;
    errors: number;
    guessed: number;
    artist: string;
    tracks: { id: number, name: string, artist: string }[];
}

export interface PlayedTrack {
    track: Track;
    result: 'success' | 'error' | 'timeout';
    userInput?: string;
}