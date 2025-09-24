export interface PreguntadosPregunta {
    category: string;
    question: string;
    correct_answer: string;
    incorrect_answers: string[];
    all_answers?: string[]; // mezcla de correct + incorrect, ordenada para mostrar
}

export interface PreguntadosScores {
    user_id: string;
    score: number;
    correct_answers: number;
    incorrect_answers: number;
}