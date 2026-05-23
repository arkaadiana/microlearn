import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useT } from '../lib/i18n';

export function CaseStudy() {
    const { question, attempts, isCorrect, submitAnswer } = useAppStore();
    const [code, setCode] = useState('');
    const t = useT();

    if (!question) return null;

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const el = e.currentTarget;
            const start = el.selectionStart;
            const end = el.selectionEnd;
            const next = code.substring(0, start) + '  ' + code.substring(end);
            setCode(next);
            requestAnimationFrame(() => {
                el.selectionStart = el.selectionEnd = start + 2;
            });
        }
    };

    return (
        <div className="space-y-3">
            <textarea
                autoFocus
                rows={5}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t.typeCode}
                className={`w-full px-3 py-2.5 bg-zinc-900 border rounded-md font-mono text-sm
          text-teal-300 resize-none focus:outline-none transition-colors leading-relaxed
          ${isCorrect === false ? 'border-rose-500' : 'border-zinc-800 focus:border-teal-500'}`}
            />

            {isCorrect === false && (
                <p className="text-rose-400 text-xs">
                    {t.wrong} - {attempts} {t.attempts}
                </p>
            )}

            <button
                onClick={() => submitAnswer(code)}
                disabled={!code.trim()}
                className="w-full py-2 rounded-md text-sm font-semibold transition-colors
          bg-teal-600 hover:bg-teal-500 text-white
          disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed"
            >
                {t.submit}
            </button>
        </div>
    );
}
