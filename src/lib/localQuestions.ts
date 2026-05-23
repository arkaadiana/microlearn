import questionBank from '../data/questions.json';
import type { Language, Question, QuestionType } from '../types';

const TYPE_ORDER: QuestionType[] = ['multiple_choice', 'fill_in_blank', 'case_study'];

type QuestionTemplate = Omit<Question, 'id'> & { id: string };

const templates = questionBank as QuestionTemplate[];

function normalizeTopic(value: string): string {
    return value.trim().toLowerCase();
}

function getTopicList(topics: string): string[] {
    return topics
        .split(',')
        .map(normalizeTopic)
        .filter(Boolean);
}

function shuffle<T>(items: T[]): T[] {
    const next = [...items];
    for (let i = next.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
    }
    return next;
}

function makeId(templateId: string): string {
    const random =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? crypto.randomUUID()
            : Math.random().toString(36).slice(2);
    return `local-${templateId}-${random}`;
}

function pickPool(language: Language, topics: string, type?: QuestionType): QuestionTemplate[] {
    const topicList = getTopicList(topics);
    const byLanguage = templates.filter((q) => q.language === language);
    const byTopic = topicList.length
        ? byLanguage.filter((q) => {
            const questionTopic = normalizeTopic(q.topic);
            return topicList.some(
                (topic) => questionTopic.includes(topic) || topic.includes(questionTopic),
            );
        })
        : byLanguage;
    const scoped = byTopic.length > 0 ? byTopic : byLanguage;
    const byType = type ? scoped.filter((q) => q.question_type === type) : scoped;
    return byType.length > 0 ? byType : scoped;
}

function cloneQuestion(template: QuestionTemplate): Question {
    const options =
        template.question_type === 'multiple_choice' && template.options
            ? shuffle(template.options)
            : null;

    return {
        ...template,
        id: makeId(template.id),
        options,
    };
}

export function createLocalQuestions(
    language: Language,
    topics: string,
    count: number,
): Question[] {
    const offset = Math.floor(Math.random() * TYPE_ORDER.length);

    return Array.from({ length: Math.max(0, count) }, (_, index) => {
        const type = TYPE_ORDER[(index + offset) % TYPE_ORDER.length];
        const pool = pickPool(language, topics, type);
        if (pool.length === 0) return null;
        const template = pool[Math.floor(Math.random() * pool.length)];
        return cloneQuestion(template);
    }).filter((question): question is Question => question !== null);
}
