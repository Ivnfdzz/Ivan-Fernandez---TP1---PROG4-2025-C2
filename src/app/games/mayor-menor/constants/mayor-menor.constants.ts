export const MAYOR_MENOR_CONFIG = {
    PUNTOS_ACIERTO: 10,    
    PUNTOS_ERROR: -5,
    MAX_PARTIDA: 52,
    ANIMACION_DESLIZAR_MS: 400,
    ANIMACION_VOLTEAR_MS: 400
} as const;

export const PALOS = ['corazones', 'diamantes', 'treboles', 'picas'] as const;

export const VALORES = [ 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const; //1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13

export const BARAJA: {valor: number; palo: string}[] = PALOS.flatMap(palo => VALORES.map(valor => ({valor, palo})));

export const MAYOR_MENOR_SCORES_TABLE = 'mayor_menor_scores';