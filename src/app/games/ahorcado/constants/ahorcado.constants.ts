export const AHORCADO_CONFIG = {
    MAX_INTENTOS: 6,
    PUNTOS_BASE: 100,
    PENALIZACION_ERROR: 10,
    PENALIZACION_TIEMPO: 0.5,
    PUNTUACION_MINIMA: 10
} as const;

export const PALABRAS_JUEGO = [
    // Tecnología
    'JAVASCRIPT', 'TYPESCRIPT', 'ANGULAR', 'REACT', 'NODEJS',
    'FRONTEND', 'BACKEND', 'DATABASE', 'API', 'FRAMEWORK',

    // Programación
    'VARIABLE', 'FUNCION', 'OBJETO', 'CLASE', 'METODO',
    'ALGORITMO', 'ESTRUCTURA', 'BUCLE', 'CONDICIONAL', 'RECURSION',

    // Herramientas
    'GITHUB', 'GITLAB', 'VSCODE', 'WEBPACK', 'BABEL',
    'ESLINT', 'PRETTIER', 'TESTING', 'DEBUGGING', 'REFACTOR',

    // Conceptos
    'COMPONENT', 'SERVICE', 'INTERFACE', 'DECORATOR', 'OBSERVABLE',
    'PROMISE', 'ASYNC', 'AWAIT', 'CALLBACK', 'CLOSURE',

    // Diversas
    'PROGRAMACION', 'DESARROLLO', 'SOFTWARE', 'APLICACION', 'SISTEMA',
    'BOOTSTRAP', 'SUPABASE', 'AUTHENTICATION', 'RESPONSIVE', 'MOBILE'
] as const;

export const ALPHABET = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

export const BUTTON_CLASSES = {
    DEFAULT: 'btn-outline-primary',
    CORRECT: 'btn-success',
    INCORRECT: 'btn-danger',
    USED: 'btn-secondary'
} as const;

export const AHORCADO_SCORES_TABLE = 'ahorcado_scores';