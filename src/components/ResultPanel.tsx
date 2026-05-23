import { useAppStore } from '../store/useAppStore';
import { useT } from '../lib/i18n';

export function ResultPanel() {
    const { question, isCorrect, loadQuestion } = useAppStore();
    const t = useT();

    if (!question) return null;

    return (
        <div className="space-y-3">
            <div
                className={`text-center py-4 rounded-md border ${isCorrect
                        ? 'bg-teal-500/10 border-teal-500/20'
                        : 'bg-rose-500/10 border-rose-500/20'
                    }`}
            >
                <p className={`text-base font-bold ${isCorrect ? 'text-teal-300' : 'text-rose-300'}`}>
                    {isCorrect ? t.correct : t.wrong}
                </p>
                {!isCorrect && (
                    <div className="mt-3">
                        <p className="text-xs text-zinc-500 mb-1">{t.answerIs}</p>
                        <code className="text-sm text-teal-300 bg-zinc-950 px-3 py-1.5 rounded-md block whitespace-pre-wrap">
                            {question.correct_answer}
                        </code>
                    </div>
                )}
            </div>

            <div className="bg-zinc-900/60 border border-zinc-800 rounded-md px-4 py-3">
                <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold mb-1">
                    {t.explanation}
                </p>
                <p className="text-sm text-zinc-300 leading-relaxed">{question.explanation}</p>
            </div>

            <button
                onClick={() => loadQuestion()}
                className="w-full py-2 rounded-md text-sm font-semibold bg-zinc-800 hover:bg-zinc-700 text-white transition-colors"
            >
                {t.next}
            </button>
        </div>
    );
}
