use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter, Manager};
use tokio::time::sleep;

use crate::db::Database;

pub fn start(app: AppHandle) {
    tauri::async_runtime::spawn(async move {
        let mut last_shown = Instant::now()
            .checked_sub(Duration::from_secs(60 * 60 * 24))
            .unwrap_or_else(Instant::now);

        loop {
            sleep(Duration::from_secs(30)).await;

            let db = app.state::<Database>();

            let interval_mins: u64 = db
                .get_setting("interval_minutes")
                .and_then(|v| v.parse().ok())
                .unwrap_or(120);

            let interval = Duration::from_secs(interval_mins * 60);

            if last_shown.elapsed() >= interval {
                let language = db
                    .get_setting("language")
                    .unwrap_or_else(|| "en".to_string());

                if db.count_unused(&language) > 0 {
                    if let Some(win) = app.get_webview_window("main") {
                        let _ = win.show();
                        let _ = win.set_focus();
                        let _ = win.set_always_on_top(true);
                        let _ = app.emit("load-question", ());
                    }
                    last_shown = Instant::now();
                }
            }

            let language = db
                .get_setting("language")
                .unwrap_or_else(|| "en".to_string());
            let cached = db.count_unused(&language);

            if cached < 3 {
                let topics = db
                    .get_setting("topics")
                    .unwrap_or_else(|| "TypeScript".to_string());
                let _ = app.emit(
                    "prefetch-needed",
                    serde_json::json!({
                        "count": 8 - cached,
                        "language": language,
                        "topics": topics,
                    }),
                );
            }
        }
    });
}
