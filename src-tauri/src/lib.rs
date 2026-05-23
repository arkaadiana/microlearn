use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Emitter, Manager,
};

mod commands;
mod db;
mod scheduler;

pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let data_dir = app.path().app_data_dir()?;
            let database = db::Database::new(data_dir)?;
            app.manage(database);

            let quit = MenuItem::with_id(app, "quit", "Quit MicroLearn", true, None::<&str>)?;
            let show = MenuItem::with_id(app, "show", "Show Question", true, None::<&str>)?;
            let settings = MenuItem::with_id(app, "settings", "Settings", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show, &settings, &quit])?;

            TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .menu(&menu)
                .tooltip("MicroLearn")
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "quit" => std::process::exit(0),
                    "show" => {
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.show();
                            let _ = win.set_focus();
                            let _ = win.set_always_on_top(true);
                            let _ = app.emit("load-question", ());
                        }
                    }
                    "settings" => {
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.show();
                            let _ = win.set_focus();
                            let _ = app.emit("tray-show-settings", ());
                        }
                    }
                    _ => {}
                })
                .build(app)?;

            let handle = app.handle().clone();
            scheduler::start(handle);

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_cached_question,
            commands::save_questions,
            commands::mark_question_used,
            commands::get_settings,
            commands::save_settings,
            commands::get_cache_count,
            commands::trigger_prefetch_check,
        ])
        .run(tauri::generate_context!())
        .expect("error running tauri application");
}
