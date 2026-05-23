use serde_json::Value;
use tauri::State;

use crate::db::{Database, Question, Settings};

#[tauri::command]
pub fn get_cached_question(db: State<Database>, language: String) -> Option<Question> {
    db.get_random_question(&language)
}

#[tauri::command]
pub fn save_questions(db: State<Database>, questions: Vec<Question>) -> bool {
    db.save_questions(questions).is_ok()
}

#[tauri::command]
pub fn mark_question_used(db: State<Database>, id: String) -> bool {
    db.mark_used(&id).is_ok()
}

#[tauri::command]
pub fn get_cache_count(db: State<Database>, language: String) -> usize {
    db.count_unused(&language)
}

#[tauri::command]
pub fn get_settings(db: State<Database>) -> Settings {
    Settings {
        interval_minutes: db
            .get_setting("interval_minutes")
            .and_then(|v| v.parse().ok())
            .unwrap_or(120),
        language: db
            .get_setting("language")
            .unwrap_or_else(|| "en".to_string()),
        topics: db
            .get_setting("topics")
            .unwrap_or_else(|| "TypeScript,JavaScript,SQL,React".to_string()),
    }
}

#[tauri::command]
pub fn save_settings(db: State<Database>, settings: Settings) -> bool {
    db.set_setting("interval_minutes", &settings.interval_minutes.to_string())
        .ok();
    db.set_setting("language", &settings.language).ok();
    db.set_setting("topics", &settings.topics).ok();
    true
}

#[tauri::command]
pub fn trigger_prefetch_check(db: State<Database>) -> Option<Value> {
    let language = db
        .get_setting("language")
        .unwrap_or_else(|| "en".to_string());
    let count = db.count_unused(&language);

    if count < 8 {
        let topics = db
            .get_setting("topics")
            .unwrap_or_else(|| "TypeScript".to_string());
        Some(serde_json::json!({
            "count": 8 - count,
            "language": language,
            "topics": topics,
        }))
    } else {
        None
    }
}
