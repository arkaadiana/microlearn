import { useAppStore } from '../store/useAppStore';
import { useT } from '../lib/i18n';

export function NoQuestion() {
    const { loadQuestion, setPhase } = useAppStore();
    const t = useT();

    return (
        <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
            <p className="text-zinc-300 text-sm font-semibold">{t.noQuestion}</p>
            <p className="text-zinc-500 text-xs max-w-[260px] leading-relaxed">{t.noQuestionDesc}</p>
            <div className="mt-2 flex gap-2">
                <button
                    onClick={() => loadQuestion()}
                    className="text-xs px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-md transition-colors"
                >
                    {t.refresh}
                </button>
                <button
                    onClick={() => setPhase('settings')}
                    className="text-xs px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded-md transition-colors"
                >
                    {t.goSettings}
                </button>
            </div>
        </div>
    );
}
