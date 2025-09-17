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
    user_id: string;
    time: number;
    letters_chosen: number;
    won: boolean;
    score?: number;
}

export interface AhorcadoStats {
    totalGames: number;
    wins: number;
    losses: number;
    averageTime: number;
    bestTime: number;
    winRate: number;
    averageScore: number;
    highestScore: number;
}
