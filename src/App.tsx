import { useEffect } from 'react';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { invoke } from '@tauri-apps/api/core';
import { useAppStore } from './store/useAppStore';
import { createLocalQuestions } from './lib/localQuestions';
import { Header } from './components/Header';
import { MultipleChoice } from './components/MultipleChoice';
import { FillInBlank } from './components/FillInBlank';
import { CaseStudy } from './components/CaseStudy';
import { HintPanel } from './components/HintPanel';
import { ResultPanel } from './components/ResultPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { NoQuestion } from './components/NoQuestion';
import { useT } from './lib/i18n';

export default function App() {
    const { phase, question, language, loadSettings, loadQuestion, setPhase } = useAppStore();
    const t = useT();

    useEffect(() => {
        const init = async () => {
            await loadSettings();
            await loadQuestion();
        };
        init();
    }, []);

    useEffect(() => {
        const win = getCurrentWindow();
        const p = win.onCloseRequested((e) => {
            e.preventDefault();
            win.hide();
        });
        return () => { p.then((f) => f()); };
    }, []);

    useEffect(() => {
        const prefetch = listen<{ count: number; language: string; topics: string }>(
            'prefetch-needed',
            async ({ payload }) => {
                const questions = createLocalQuestions(
                    payload.language as 'en' | 'id',
                    payload.topics,
                    payload.count,
                );
                if (questions.length > 0) {
                    await invoke('save_questions', { questions });
                }
            },
        );

        const load = listen('load-question', () => loadQuestion());
        const settings = listen('tray-show-settings', () => setPhase('settings'));

        return () => {
            prefetch.then((f) => f());
            load.then((f) => f());
            settings.then((f) => f());
        };
    }, [language]);

    const typeLabel = question
        ? ({
            multiple_choice: t.multipleChoice,
            fill_in_blank: t.fillInBlank,
            case_study: t.caseStudy,
        }[question.question_type] ?? '')
        : '';

    const renderQuestionInput = () => {
        if (!question) return null;
        if (question.question_type === 'multiple_choice') return <MultipleChoice />;
        if (question.question_type === 'fill_in_blank') return <FillInBlank />;
        if (question.question_type === 'case_study') return <CaseStudy />;
        return null;
    };

    return (
        <div className="h-screen flex flex-col bg-zinc-950 text-zinc-100 overflow-hidden">
            <Header />

            <main className="flex-1 overflow-y-auto p-4 space-y-4">
                {phase === 'loading' && (
                    <div className="flex items-center justify-center py-12">
                        <div className="flex gap-1">
                            {[0, 1, 2].map((i) => (
                                <div
                                    key={i}
                                    className="w-2 h-2 rounded-full bg-teal-500 animate-bounce"
                                    style={{ animationDelay: `${i * 0.15}s` }}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {phase === 'no-question' && <NoQuestion />}
                {phase === 'settings' && <SettingsPanel />}

                {(phase === 'question' || phase === 'result') && question && (
                    <>
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/20">
                                {question.topic}
                            </span>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-900 text-zinc-400 border border-zinc-800">
                                {typeLabel}
                            </span>
                        </div>

                        <p className="text-[15px] text-zinc-100 leading-relaxed whitespace-pre-wrap">
                            {question.question}
                        </p>

                        {phase === 'question' && (
                            <>
                                <HintPanel />
                                {renderQuestionInput()}
                            </>
                        )}

                        {phase === 'result' && <ResultPanel />}
                    </>
                )}
            </main>
        </div>
    );
}
