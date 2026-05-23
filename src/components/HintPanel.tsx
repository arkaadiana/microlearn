import { useAppStore } from '../store/useAppStore';
import { useT } from '../lib/i18n';

export function HintPanel() {
    const { question, hintShown, attempts, showHint, revealAnswer } = useAppStore();
    const t = useT();

    if (!question) return null;

    return (
        <div className="flex items-start gap-2">
            {!hintShown ? (
                <button
                    onClick={showHint}
                    className="shrink-0 text-xs px-3 py-1.5 rounded-md border border-amber-600/40
            text-amber-300 hover:bg-amber-500/10 transition-colors"
                >
                    {t.hint}
                </button>
            ) : (
                <div className="flex-1 text-xs bg-amber-500/10 border border-amber-500/20 rounded-md px-3 py-2">
                    <span className="text-amber-300 font-semibold">{t.hintLabel}: </span>
                    <span className="text-amber-100/80">{question.hint}</span>
                    <span className="text-amber-500 ml-2">({t.hintNote})</span>
                </div>
            )}

            {attempts >= 3 && (
                <button
                    onClick={revealAnswer}
                    className="shrink-0 text-xs px-3 py-1.5 rounded-md border border-rose-600/40
            text-rose-300 hover:bg-rose-500/10 transition-colors"
                >
                    {t.showAnswer}
                </button>
            )}
        </div>
    );
}
