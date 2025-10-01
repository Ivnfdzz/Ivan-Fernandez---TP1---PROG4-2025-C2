export interface AhorcadoGameState {
    palabraAdivinar: string[];
    palabraMostrar: string[];
    letrasUsadas: string[];
    letrasIncorrectas: string[];
    intentosRestantes: number;
    gameStatus: 'playing' | 'won' | 'lost';
    tiempoInicio: number;
    tiempoTranscurrido: number;
    score?: number;
}

export interface AhorcadoScore {
    userId: string;
    time: number;
    letters_chosen: number;
    won: boolean;
    score?: number;
}