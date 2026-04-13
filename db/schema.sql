-- Enable WAL mode for better concurrent read/write performance
PRAGMA journal_mode=WAL;

-- Sessions table
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL,
  counterbalance_group INTEGER NOT NULL,
  current_task_index INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Session tasks (3 per session)
CREATE TABLE IF NOT EXISTS session_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL REFERENCES sessions(id),
  task_order INTEGER NOT NULL,
  category TEXT NOT NULL,
  condition TEXT NOT NULL,
  started_at TEXT,
  completed_at TEXT,
  selected_product_id TEXT,
  UNIQUE(session_id, task_order)
);

-- Interaction events
CREATE TABLE IF NOT EXISTS interaction_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL REFERENCES sessions(id),
  task_index INTEGER NOT NULL,
  event_type TEXT NOT NULL,
  event_data TEXT NOT NULL DEFAULT '{}',
  page TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  server_timestamp TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_events_session_task ON interaction_events(session_id, task_index);
CREATE INDEX IF NOT EXISTS idx_events_type ON interaction_events(event_type);

-- Interaction states (computed snapshots)
CREATE TABLE IF NOT EXISTS interaction_states (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL REFERENCES sessions(id),
  task_index INTEGER NOT NULL,
  state TEXT NOT NULL,
  evidence TEXT NOT NULL DEFAULT '[]',
  computed_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Chat messages
CREATE TABLE IF NOT EXISTS chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL REFERENCES sessions(id),
  task_index INTEGER NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  condition TEXT NOT NULL,
  context_snapshot TEXT,
  trigger_type TEXT,
  response_time_ms INTEGER,
  timestamp TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_chat_session_task ON chat_messages(session_id, task_index);

-- Survey responses
CREATE TABLE IF NOT EXISTS survey_responses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL REFERENCES sessions(id),
  task_index INTEGER NOT NULL DEFAULT -1,
  survey_type TEXT NOT NULL,
  responses TEXT NOT NULL DEFAULT '{}',
  timestamp TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Proactive trigger log
CREATE TABLE IF NOT EXISTS proactive_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL REFERENCES sessions(id),
  task_index INTEGER NOT NULL,
  trigger_type TEXT NOT NULL,
  fired INTEGER NOT NULL DEFAULT 0,
  suppression_reason TEXT,
  timestamp TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_proactive_session ON proactive_log(session_id, task_index);
