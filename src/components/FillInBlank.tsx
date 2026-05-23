import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useT } from '../lib/i18n';

export function FillInBlank() {
    const { question, attempts, isCorrect, submitAnswer } = useAppStore();
    const [answer, setAnswer] = useState('');
    const t = useT();

    if (!question) return null;

    const parts = question.question.split('_____');

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && answer.trim()) submitAnswer(answer);
    };

    return (
        <div className="space-y-3">
            <div className="bg-zinc-900 border border-zinc-800 rounded-md px-4 py-3 font-mono text-sm leading-loose text-zinc-300">
                {parts[0]}
                <input
                    autoFocus
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="___"
                    className={`inline-block mx-1 px-2 py-0.5 rounded border bg-zinc-950 text-teal-300
            min-w-[90px] text-center focus:outline-none transition-colors font-mono text-sm
            ${isCorrect === false ? 'border-rose-500' : 'border-zinc-700 focus:border-teal-500'}`}
                />
                {parts[1]}
            </div>

            {isCorrect === false && (
                <p className="text-rose-400 text-xs">
                    {t.wrong} - {attempts} {t.attempts}
                </p>
            )}

            <button
                onClick={() => submitAnswer(answer)}
                disabled={!answer.trim()}
                className="w-full py-2 rounded-md text-sm font-semibold transition-colors
          bg-teal-600 hover:bg-teal-500 text-white
          disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed"
            >
                {t.submit}
            </button>
        </div>
    );
}
