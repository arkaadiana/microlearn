export type QuestionType = 'multiple_choice' | 'fill_in_blank' | 'case_study';
export type Language = 'id' | 'en';
export type Phase = 'loading' | 'question' | 'result' | 'settings' | 'no-question';

export interface Question {
    id: string;
    question_type: QuestionType;
    topic: string;
    question: string;
    options: string[] | null;
    correct_answer: string;
    hint: string;
    explanation: string;
    language: Language;
}

export interface Settings {
    interval_minutes: number;
    language: Language;
    topics: string;
}
