export interface Carta {
    valor: number;
    palo: string;
    volteada?: boolean;
    descartada?: boolean;
}

export interface Partida{
    userId: string;
    score: number;
    aciertos: number;
    errores: number;
    cartasJugadas: Carta[];
}