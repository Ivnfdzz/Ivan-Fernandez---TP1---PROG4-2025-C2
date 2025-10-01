export const PREGUNTADOS_CATEGORIES = [
    {
        key: 'general',
        label: 'General Knowledge',
        apiValue: 'General Knowledge',
        image: 'images/preguntados/categorias/general.png',
        apiUrl: 'https://opentdb.com/api.php?amount=10&category=9&difficulty=easy&type=multiple'
    },
    {
        key: 'video_games',
        label: 'Video Games',
        apiValue: 'Entertainment: Video Games',
        image: 'images/preguntados/categorias/juegos.png',
        apiUrl: 'https://opentdb.com/api.php?amount=10&category=15&difficulty=easy&type=multiple'
    },
    {
        key: 'sports',
        label: 'Sports',
        apiValue: 'Sports',
        image: 'images/preguntados/categorias/deportes.png',
        apiUrl: 'https://opentdb.com/api.php?amount=10&category=21&difficulty=easy&type=multiple'
    },
    {
        key: 'history',
        label: 'History',
        apiValue: 'History',
        image: 'images/preguntados/categorias/historia.png',
        apiUrl: 'https://opentdb.com/api.php?amount=10&category=23&difficulty=easy&type=multiple'
    },
    {
        key: 'animals',
        label: 'Animals',
        apiValue: 'Animals',
        image: 'images/preguntados/categorias/animales.png',
        apiUrl: 'https://opentdb.com/api.php?amount=10&category=27&difficulty=easy&type=multiple'
    }
];

export const PREGUNTADOS_CONFIG = {
    PUNTOS_ACIERTO: 10,
    PUNTOS_ERROR: 5,
    MAX_PREGUNTAS: 10,
    TIEMPO_RESPUESTA: 20
} as const;

export const PREGUNTADOS_BUTTON_CLASSES = {
    DEFAULT: 'btn-outline-primary',
    CORRECT: 'btn-success',
    INCORRECT: 'btn-danger',
    SELECTED: 'btn-info'
} as const;

export const PREGUNTADOS_SCORES_TABLE = 'preguntados_scores';