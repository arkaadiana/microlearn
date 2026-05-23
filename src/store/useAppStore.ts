import { create } from 'zustand';
import { invoke } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { validateAnswer } from '../lib/validator';
import { createLocalQuestions } from '../lib/localQuestions';
import type { Question, Settings, Language, Phase } from '../types';

interface Store {
    phase: Phase;
    question: Question | null;
    attempts: number;
    hintShown: boolean;
    isCorrect: boolean | null;
    language: Language;
    settings: Settings | null;

    loadSettings: () => Promise<Settings>;
    saveSettings: (s: Settings) => Promise<void>;
    ensureQuestionCache: () => Promise<void>;
    loadQuestion: () => Promise<void>;
    submitAnswer: (answer: string) => void;
    showHint: () => void;
    skipQuestion: () => Promise<void>;
    revealAnswer: () => void;
    setPhase: (phase: Phase) => void;
    setLanguage: (lang: Language) => void;
}

export const useAppStore = create<Store>((set, get) => ({
    phase: 'loading',
    question: null,
    attempts: 0,
    hintShown: false,
    isCorrect: null,
    language: 'en',
    settings: null,

    loadSettings: async () => {
        const settings = await invoke<Settings>('get_settings');
        set({ settings, language: settings.language });
        return settings;
    },

    saveSettings: async (s: Settings) => {
        await invoke('save_settings', { settings: s });
        set({ settings: s, language: s.language });
    },

    ensureQuestionCache: async () => {
        if (!get().settings) {
            await get().loadSettings();
        }

        const info = await invoke<{ count: number; language: Language; topics: string } | null>(
            'trigger_prefetch_check',
        );
        if (!info || info.count <= 0) return;

        const questions = createLocalQuestions(info.language, info.topics, info.count);
        if (questions.length > 0) {
            await invoke('save_questions', { questions });
        }
    },

    loadQuestion: async () => {
        set({ phase: 'loading', isCorrect: null, attempts: 0, hintShown: false });
        await get().ensureQuestionCache();
        const question = await invoke<Question | null>('get_cached_question', {
            language: get().language,
        });
        set({ question, phase: question ? 'question' : 'no-question' });
    },

    submitAnswer: (answer: string) => {
        const { question, attempts } = get();
        if (!question || !answer.trim()) return;

        const correct = validateAnswer(question, answer);
        const newAttempts = attempts + 1;

        if (correct) {
            invoke('mark_question_used', { id: question.id });
            set({ isCorrect: true, attempts: newAttempts, phase: 'result' });
        } else {
            set({ isCorrect: false, attempts: newAttempts });
        }
    },

    showHint: () => set({ hintShown: true }),

    skipQuestion: async () => {
        await getCurrentWindow().hide();
    },

    revealAnswer: () => {
        const { question } = get();
        if (!question) return;
        invoke('mark_question_used', { id: question.id });
        set({ phase: 'result', isCorrect: false });
    },

    setPhase: (phase) => set({ phase }),
    setLanguage: (language) => set({ language }),
}));
