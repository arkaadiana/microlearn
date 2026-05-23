import { useAppStore } from '../store/useAppStore';

const en = {
    submit: 'Submit',
    hint: 'Hint',
    skip: 'Skip',
    showAnswer: 'Show Answer',
    correct: 'Correct',
    wrong: 'Wrong, try again',
    explanation: 'Explanation',
    next: 'Next Question',
    settings: 'Settings',
    interval: 'Interval (minutes)',
    topics: 'Topics (comma separated)',
    language: 'Language',
    saveSettings: 'Save Settings',
    hintNote: 'Hint shown - score reduced',
    answerIs: 'Correct answer:',
    typeAnswer: 'Type your answer...',
    typeCode: 'Write your code here...',
    attempts: 'attempts',
    noQuestion: 'No questions ready',
    noQuestionDesc: 'Prepare the local question bank from Settings.',
    goSettings: 'Open Settings',
    multipleChoice: 'Multiple Choice',
    fillInBlank: 'Fill in the Blank',
    caseStudy: 'Case Study',
    hintLabel: 'Hint',
    preparing: 'Preparing questions...',
    back: 'Back',
    refresh: 'Prepare Questions',
};

type T = typeof en;

const id: T = {
    submit: 'Kirim',
    hint: 'Hint',
    skip: 'Lewati',
    showAnswer: 'Lihat Jawaban',
    correct: 'Benar',
    wrong: 'Salah, coba lagi',
    explanation: 'Penjelasan',
    next: 'Soal Berikutnya',
    settings: 'Pengaturan',
    interval: 'Interval (menit)',
    topics: 'Topik (pisah koma)',
    language: 'Bahasa',
    saveSettings: 'Simpan',
    hintNote: 'Hint digunakan - skor dikurangi',
    answerIs: 'Jawaban yang benar:',
    typeAnswer: 'Ketik jawabanmu...',
    typeCode: 'Tulis kodenya di sini...',
    attempts: 'percobaan',
    noQuestion: 'Belum ada soal siap',
    noQuestionDesc: 'Siapkan bank soal lokal dari Pengaturan.',
    goSettings: 'Buka Pengaturan',
    multipleChoice: 'Pilihan Ganda',
    fillInBlank: 'Isi yang Kosong',
    caseStudy: 'Studi Kasus',
    hintLabel: 'Petunjuk',
    preparing: 'Menyiapkan soal...',
    back: 'Kembali',
    refresh: 'Siapkan Soal',
};

export function useT(): T {
    const language = useAppStore((s) => s.language);
    return language === 'id' ? id : en;
}
