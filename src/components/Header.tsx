import { useAppStore } from '../store/useAppStore';
import { useT } from '../lib/i18n';

export function Header() {
    const { phase, language, settings, setLanguage, saveSettings, loadQuestion, skipQuestion, setPhase } =
        useAppStore();
    const t = useT();

    const toggleLang = async () => {
        const next = language === 'en' ? 'id' : 'en';
        setLanguage(next);
        if (settings) {
            await saveSettings({ ...settings, language: next });
            await loadQuestion();
        }
    };

    return (
        <header className="flex items-center justify-between px-4 py-3 border-b border-zinc-900 bg-zinc-950/95 shrink-0">
            <span className="text-teal-300 text-xs font-semibold tracking-[0.16em]">MICROLEARN</span>
            <div className="flex items-center gap-1.5">
                <button
                    onClick={toggleLang}
                    className="text-xs px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors"
                >
                    {language === 'en' ? 'ID' : 'EN'}
                </button>
                {phase !== 'settings' && (
                    <button
                        onClick={() => setPhase('settings')}
                        className="text-xs px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors"
                        title={t.settings}
                    >
                        {t.settings}
                    </button>
                )}
                <button
                    onClick={() => skipQuestion()}
                    className="text-xs px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 text-zinc-400 border border-zinc-800 transition-colors"
                >
                    {t.skip}
                </button>
            </div>
        </header>
    );
}
