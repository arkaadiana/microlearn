import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useT } from '../lib/i18n';
import type { Language } from '../types';

export function SettingsPanel() {
    const { settings, saveSettings, ensureQuestionCache, loadQuestion } = useAppStore();
    const t = useT();

    const [form, setForm] = useState({
        interval_minutes: settings?.interval_minutes ?? 120,
        topics: settings?.topics ?? 'TypeScript,JavaScript,SQL,React',
        language: (settings?.language ?? 'en') as Language,
    });
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await saveSettings(form);
            await ensureQuestionCache();
        } finally {
            setIsSaving(false);
            await loadQuestion();
        }
    };

    const field =
        'w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-md text-sm text-zinc-100 focus:outline-none focus:border-teal-500 transition-colors';
    const label = 'text-xs text-zinc-500 block mb-1.5';

    return (
        <div className="space-y-4">
            {settings && (
                <button
                    onClick={() => loadQuestion()}
                    className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                    {t.back}
                </button>
            )}

            <div>
                <label className={label}>{t.interval}</label>
                <input
                    type="number"
                    value={form.interval_minutes}
                    min={15}
                    max={480}
                    onChange={(e) => setForm((f) => ({ ...f, interval_minutes: Number(e.target.value) }))}
                    className={field}
                />
            </div>

            <div>
                <label className={label}>{t.topics}</label>
                <input
                    type="text"
                    value={form.topics}
                    onChange={(e) => setForm((f) => ({ ...f, topics: e.target.value }))}
                    className={field}
                    placeholder="TypeScript, SQL, React"
                />
            </div>

            <div>
                <label className={label}>{t.language}</label>
                <select
                    value={form.language}
                    onChange={(e) => setForm((f) => ({ ...f, language: e.target.value as Language }))}
                    className={field}
                >
                    <option value="en">English</option>
                    <option value="id">Bahasa Indonesia</option>
                </select>
            </div>

            <button
                onClick={handleSave}
                disabled={isSaving}
                className="w-full py-2 rounded-md text-sm font-semibold transition-colors
          bg-teal-600 hover:bg-teal-500 text-white
          disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed"
            >
                {isSaving ? t.preparing : t.saveSettings}
            </button>
        </div>
    );
}
