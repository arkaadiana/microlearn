import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useT } from '../lib/i18n';

export function MultipleChoice() {
    const { question, attempts, isCorrect, submitAnswer } = useAppStore();
    const [selected, setSelected] = useState('');
    const t = useT();

    if (!question?.options) return null;

    const letters = ['A', 'B', 'C', 'D'];

    return (
        <div className="space-y-3">
            <div className="space-y-2">
                {question.options.map((opt, i) => (
                    <button
                        key={i}
                        onClick={() => setSelected(opt)}
                        className={`w-full text-left px-3 py-2.5 rounded-md border text-sm transition-colors ${selected === opt
                                ? 'border-teal-500 bg-teal-500/10 text-teal-100'
                                : 'border-zinc-800 bg-zinc-900/70 hover:border-zinc-600 text-zinc-300'
                            } ${isCorrect === false && selected === opt ? 'border-rose-500 bg-rose-500/10 text-rose-200' : ''}`}
                    >
                        <span className="text-zinc-500 font-semibold mr-2 text-xs">{letters[i]}.</span>
                        {opt}
                    </button>
                ))}
            </div>

            {isCorrect === false && (
                <p className="text-rose-400 text-xs">
                    {t.wrong} - {attempts} {t.attempts}
                </p>
            )}

            <button
                onClick={() => submitAnswer(selected)}
                disabled={!selected}
                className="w-full py-2 rounded-md text-sm font-semibold transition-colors
          bg-teal-600 hover:bg-teal-500 text-white
          disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed"
            >
                {t.submit}
            </button>
        </div>
    );
}
