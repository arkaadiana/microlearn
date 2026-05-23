use rusqlite::{params, Connection, Result};
use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use std::sync::Mutex;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Question {
    pub id: String,
    pub question_type: String,
    pub topic: String,
    pub question: String,
    pub options: Option<Vec<String>>,
    pub correct_answer: String,
    pub hint: String,
    pub explanation: String,
    pub language: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Settings {
    pub interval_minutes: u64,
    pub language: String,
    pub topics: String,
}

pub struct Database(Mutex<Connection>);

impl Database {
    pub fn new(dir: PathBuf) -> Result<Self> {
        std::fs::create_dir_all(&dir).ok();
        let conn = Connection::open(dir.join("microlearn.db"))?;
        conn.execute_batch(
            "CREATE TABLE IF NOT EXISTS questions (
                id TEXT PRIMARY KEY,
                question_type TEXT NOT NULL,
                topic TEXT NOT NULL,
                question TEXT NOT NULL,
                options TEXT,
                correct_answer TEXT NOT NULL,
                hint TEXT NOT NULL,
                explanation TEXT NOT NULL,
                language TEXT NOT NULL DEFAULT 'en',
                used INTEGER NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            );",
        )?;
        Ok(Database(Mutex::new(conn)))
    }

    pub fn get_random_question(&self, language: &str) -> Option<Question> {
        let conn = self.0.lock().unwrap();
        conn.query_row(
            "SELECT id, question_type, topic, question, options, correct_answer, hint, explanation, language
             FROM questions WHERE used = 0 AND language = ?1 ORDER BY RANDOM() LIMIT 1",
            params![language],
            |row| {
                let opts_str: Option<String> = row.get(4)?;
                let options = opts_str
                    .as_deref()
                    .filter(|s| !s.is_empty())
                    .and_then(|s| serde_json::from_str(s).ok());
                Ok(Question {
                    id: row.get(0)?,
                    question_type: row.get(1)?,
                    topic: row.get(2)?,
                    question: row.get(3)?,
                    options,
                    correct_answer: row.get(5)?,
                    hint: row.get(6)?,
                    explanation: row.get(7)?,
                    language: row.get(8)?,
                })
            },
        )
        .ok()
    }

    pub fn save_questions(&self, questions: Vec<Question>) -> Result<()> {
        let conn = self.0.lock().unwrap();
        for q in questions {
            let opts = q
                .options
                .map(|o| serde_json::to_string(&o).unwrap_or_default());
            conn.execute(
                "INSERT OR REPLACE INTO questions
                 (id, question_type, topic, question, options, correct_answer, hint, explanation, language)
                 VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)",
                params![
                    q.id,
                    q.question_type,
                    q.topic,
                    q.question,
                    opts,
                    q.correct_answer,
                    q.hint,
                    q.explanation,
                    q.language,
                ],
            )?;
        }
        Ok(())
    }

    pub fn mark_used(&self, id: &str) -> Result<()> {
        let conn = self.0.lock().unwrap();
        conn.execute("UPDATE questions SET used = 1 WHERE id = ?1", params![id])?;
        Ok(())
    }

    pub fn count_unused(&self, language: &str) -> usize {
        let conn = self.0.lock().unwrap();
        conn.query_row(
            "SELECT COUNT(*) FROM questions WHERE used = 0 AND language = ?1",
            params![language],
            |r| r.get::<_, i64>(0),
        )
        .unwrap_or(0) as usize
    }

    pub fn get_setting(&self, key: &str) -> Option<String> {
        let conn = self.0.lock().unwrap();
        conn.query_row(
            "SELECT value FROM settings WHERE key = ?1",
            params![key],
            |r| r.get(0),
        )
        .ok()
    }

    pub fn set_setting(&self, key: &str, value: &str) -> Result<()> {
        let conn = self.0.lock().unwrap();
        conn.execute(
            "INSERT OR REPLACE INTO settings (key, value) VALUES (?1, ?2)",
            params![key, value],
        )?;
        Ok(())
    }
}
