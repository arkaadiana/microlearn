import type { Question } from '../types';

export function validateAnswer(question: Question, userAnswer: string): boolean {
    const answer = userAnswer.trim().toLowerCase();
    const correct = question.correct_answer.trim().toLowerCase();

    if (!answer) return false;

    switch (question.question_type) {
        case 'multiple_choice': {
            if (answer === correct) return true;
            const correctIdx = question.options
                ?.findIndex((o) => o.trim().toLowerCase() === correct) ?? -1;
            const answerIdx = question.options
                ?.findIndex((o) => o.trim().toLowerCase() === answer) ?? -1;
            return correctIdx !== -1 && correctIdx === answerIdx;
        }

        case 'fill_in_blank': {
            if (answer === correct) return true;
            if (correct.includes(answer) && answer.length >= 2) return true;
            return false;
        }

        case 'case_study': {
            if (answer === correct) return true;
            const tokens = correct
                .split(/[\s\n\r\t(){}[\];,.<>!@#$%^&*+=|\\/?:'"~`\-]+/)
                .filter((t) => t.length > 2);
            if (tokens.length === 0) return false;
            const matched = tokens.filter((t) => answer.includes(t)).length;
            return matched / tokens.length >= 0.55;
        }

        default:
            return false;
    }
}