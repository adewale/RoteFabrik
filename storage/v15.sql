-- GeistFabrik ca5ffd26b09b4ad006852ac87ab82192a3d041ae
-- src/geistfabrik/schema.py, SCHEMA_SQL
-- MIT License
--
-- Copyright (c) 2025 GeistFabrik Contributors
--
-- Permission is hereby granted, free of charge, to any person obtaining a copy
-- of this software and associated documentation files (the "Software"), to deal
-- in the Software without restriction, including without limitation the rights
-- to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
-- copies of the Software, and to permit persons to whom the Software is
-- furnished to do so, subject to the following conditions:
--
-- The above copyright notice and this permission notice shall be included in all
-- copies or substantial portions of the Software.
--
-- THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
-- IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
-- FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
-- AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
-- LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
-- OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
-- SOFTWARE.
-- Notes table
CREATE TABLE IF NOT EXISTS notes (
    path TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created TEXT NOT NULL,
    modified TEXT NOT NULL,
    file_mtime REAL NOT NULL,  -- Retained for historical compatibility/reporting
    source_fingerprint TEXT,   -- Exact stat identity for incremental sync
    is_virtual INTEGER DEFAULT 0,  -- True for virtual entries from date-collection notes
    source_file TEXT,  -- Original file path for virtual entries
    entry_date TEXT  -- Date extracted from heading for virtual entries
);

CREATE INDEX IF NOT EXISTS idx_notes_modified ON notes(modified);
CREATE INDEX IF NOT EXISTS idx_notes_title ON notes(title);
CREATE INDEX IF NOT EXISTS idx_notes_source_file ON notes(source_file);
CREATE INDEX IF NOT EXISTS idx_notes_entry_date ON notes(entry_date);

-- Links table
CREATE TABLE IF NOT EXISTS links (
    source_path TEXT NOT NULL,
    target TEXT NOT NULL,
    display_text TEXT,
    is_embed INTEGER NOT NULL DEFAULT 0,
    block_ref TEXT,
    FOREIGN KEY (source_path) REFERENCES notes(path) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_links_source ON links(source_path);
CREATE INDEX IF NOT EXISTS idx_links_target ON links(target);
CREATE INDEX IF NOT EXISTS idx_links_target_source ON links(target, source_path);

-- Tags table
CREATE TABLE IF NOT EXISTS tags (
    note_path TEXT NOT NULL,
    tag TEXT NOT NULL,
    FOREIGN KEY (note_path) REFERENCES notes(path) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_tags_note ON tags(note_path);
CREATE INDEX IF NOT EXISTS idx_tags_tag ON tags(tag);

-- Embeddings table (note-level embeddings)
CREATE TABLE IF NOT EXISTS embeddings (
    note_path TEXT PRIMARY KEY,
    embedding BLOB NOT NULL,
    model_version TEXT NOT NULL,
    computed_at TEXT NOT NULL,
    FOREIGN KEY (note_path) REFERENCES notes(path) ON DELETE CASCADE
);

-- Sessions table (for temporal tracking)
CREATE TABLE IF NOT EXISTS sessions (
    session_id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL UNIQUE,
    vault_state_hash TEXT,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions(date);

-- Session embeddings table (temporal embeddings)
-- cluster_label records which semantic cluster the note belonged to in that
-- session (written when clusters are computed; NULL for noise/unclustered).
-- It lets geists compare cluster membership across sessions (it was written
-- for cluster_evolution_tracker, since retired).
CREATE TABLE IF NOT EXISTS session_embeddings (
    session_id INTEGER NOT NULL,
    note_path TEXT NOT NULL,
    embedding BLOB NOT NULL,
    cluster_label TEXT,
    FOREIGN KEY (session_id) REFERENCES sessions(session_id) ON DELETE CASCADE,
    FOREIGN KEY (note_path) REFERENCES notes(path) ON DELETE CASCADE,
    PRIMARY KEY (session_id, note_path)
);

CREATE INDEX IF NOT EXISTS idx_session_embeddings_path ON session_embeddings(note_path);

-- Session suggestions (for novelty filtering and history tracking)
-- NOTE: This table serves the same purpose as the previously-defined
-- "suggestions" + "suggestion_notes" tables but with a denormalized design.
-- The normalised tables were never used and have been removed (see commit history).
CREATE TABLE IF NOT EXISTS session_suggestions (
    session_date TEXT NOT NULL,
    geist_id TEXT NOT NULL,
    suggestion_text TEXT NOT NULL,
    block_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    evidence_key TEXT,
    PRIMARY KEY (session_date, block_id)
);

CREATE INDEX IF NOT EXISTS idx_session_suggestions_date ON session_suggestions(session_date);
CREATE INDEX IF NOT EXISTS idx_session_suggestions_geist ON session_suggestions(geist_id);
CREATE INDEX IF NOT EXISTS idx_session_suggestions_evidence
    ON session_suggestions(geist_id, evidence_key, session_date)
    WHERE evidence_key IS NOT NULL;

-- Embedding metrics cache (for stats command)
CREATE TABLE IF NOT EXISTS embedding_metrics (
    session_date TEXT NOT NULL,
    source_digest TEXT NOT NULL,
    algorithm_digest TEXT NOT NULL,
    metrics_json TEXT NOT NULL,
    computed_at TEXT NOT NULL,
    PRIMARY KEY (session_date, source_digest, algorithm_digest),
    FOREIGN KEY (session_date) REFERENCES sessions(date) ON DELETE CASCADE
);

-- Geist status: persistent per-geist failure tracking. A geist is disabled
-- after N consecutive failures (threshold from config); a successful run
-- resets the count. State persists across sessions because the executor is
-- rebuilt every command (an in-memory counter could never reach the cap).
CREATE TABLE IF NOT EXISTS geist_status (
    geist_id TEXT PRIMARY KEY,
    failure_count INTEGER NOT NULL DEFAULT 0,
    disabled INTEGER NOT NULL DEFAULT 0,
    last_error TEXT,
    updated TEXT
);

-- Exact current lexical vectors and prospective observation evidence.
CREATE TABLE IF NOT EXISTS lexical_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
INSERT OR IGNORE INTO lexical_meta VALUES ('generation', '0');
CREATE TABLE IF NOT EXISTS lexical_terms (
    term TEXT PRIMARY KEY,
    documents INTEGER NOT NULL DEFAULT 0 CHECK(documents >= 0)
);
CREATE INDEX IF NOT EXISTS idx_lexical_terms_documents ON lexical_terms(documents);
-- IDs remain stable while either current prose or captured history may use them.
-- Presence is derived from the retained exact JSON vectors, never a new source.
CREATE TABLE IF NOT EXISTS lexical_presence_terms (
    term_id INTEGER PRIMARY KEY CHECK(term_id > 0),
    term TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS lexical_notes (
    path TEXT PRIMARY KEY REFERENCES notes(path) ON DELETE CASCADE,
    raw_hash TEXT NOT NULL,
    body_hash TEXT NOT NULL,
    cohort_day TEXT,
    provenance TEXT NOT NULL,
    counts_json TEXT NOT NULL,
    observed_at TEXT NOT NULL,
    presence BLOB
);
CREATE INDEX IF NOT EXISTS idx_lexical_cohort ON lexical_notes(cohort_day);
CREATE TABLE IF NOT EXISTS lexical_events (
    path TEXT NOT NULL REFERENCES lexical_notes(path) ON DELETE CASCADE,
    bin_start TEXT NOT NULL,
    previous_at TEXT NOT NULL,
    observed_at TEXT NOT NULL,
    terms_json TEXT NOT NULL,
    revisions_json TEXT NOT NULL,
    evidence_hash TEXT NOT NULL,
    presence BLOB,
    PRIMARY KEY(path, bin_start)
);
CREATE INDEX IF NOT EXISTS idx_lexical_events_bin ON lexical_events(bin_start);
-- Inactive extraction policies retain their evidence without borrowing its
-- absence counts for a different tokenizer. Deleting a source still purges it.
CREATE TABLE IF NOT EXISTS lexical_event_archive (
    policy TEXT NOT NULL,
    path TEXT NOT NULL REFERENCES notes(path) ON DELETE CASCADE,
    bin_start TEXT NOT NULL,
    previous_at TEXT NOT NULL,
    observed_at TEXT NOT NULL,
    terms_json TEXT NOT NULL,
    revisions_json TEXT NOT NULL,
    evidence_hash TEXT NOT NULL,
    PRIMARY KEY(policy, path, bin_start)
);
CREATE TABLE IF NOT EXISTS word_burst_work (
    cache_key TEXT PRIMARY KEY,
    next_offset INTEGER NOT NULL CHECK(next_offset >= 0),
    episodes_json TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS lexical_baseline_pending (
    path TEXT PRIMARY KEY REFERENCES notes(path) ON DELETE CASCADE
);
CREATE TRIGGER IF NOT EXISTS lexical_source_identity_update
AFTER UPDATE OF source_file, is_virtual ON notes
WHEN OLD.source_file IS NOT NEW.source_file OR OLD.is_virtual IS NOT NEW.is_virtual BEGIN
    UPDATE lexical_meta SET value = CAST(value AS INTEGER) + 1 WHERE key='generation';
    DELETE FROM word_burst_cache;
    DELETE FROM word_burst_work;
END;
CREATE TABLE IF NOT EXISTS word_burst_cache (
    cache_key TEXT PRIMARY KEY,
    result_json TEXT NOT NULL,
    diagnostics_json TEXT NOT NULL DEFAULT '{}'
);
CREATE TRIGGER IF NOT EXISTS lexical_note_insert AFTER INSERT ON lexical_notes BEGIN
    INSERT INTO lexical_terms(term, documents)
        SELECT key, 1 FROM json_each(NEW.counts_json) WHERE true
        ON CONFLICT(term) DO UPDATE SET documents = documents + 1;
    UPDATE lexical_meta SET value = CAST(value AS INTEGER) + 1 WHERE key = 'generation';
    DELETE FROM word_burst_cache;
    DELETE FROM word_burst_work;
END;
CREATE TRIGGER IF NOT EXISTS lexical_note_delete AFTER DELETE ON lexical_notes BEGIN
    UPDATE lexical_terms SET documents = documents - 1
        WHERE term IN (SELECT key FROM json_each(OLD.counts_json));
    UPDATE lexical_meta SET value = CAST(value AS INTEGER) + 1 WHERE key = 'generation';
    DELETE FROM word_burst_cache;
    DELETE FROM word_burst_work;
END;
CREATE TRIGGER IF NOT EXISTS lexical_note_update AFTER UPDATE ON lexical_notes
WHEN OLD.body_hash != NEW.body_hash OR OLD.cohort_day IS NOT NEW.cohort_day
    OR OLD.provenance != NEW.provenance OR OLD.counts_json != NEW.counts_json BEGIN
    UPDATE lexical_terms SET documents = documents - 1
        WHERE OLD.counts_json != NEW.counts_json
          AND term IN (SELECT key FROM json_each(OLD.counts_json));
    INSERT INTO lexical_terms(term, documents)
        SELECT key, 1 FROM json_each(NEW.counts_json) WHERE OLD.counts_json != NEW.counts_json
        ON CONFLICT(term) DO UPDATE SET documents = documents + 1;
    UPDATE lexical_meta SET value = CAST(value AS INTEGER) + 1 WHERE key = 'generation';
    DELETE FROM word_burst_cache;
    DELETE FROM word_burst_work;
END;
CREATE TRIGGER IF NOT EXISTS lexical_note_presence_invalid AFTER UPDATE OF counts_json
ON lexical_notes WHEN OLD.counts_json != NEW.counts_json BEGIN
    UPDATE lexical_notes SET presence = NULL WHERE path = NEW.path;
END;
CREATE TRIGGER IF NOT EXISTS lexical_event_insert AFTER INSERT ON lexical_events BEGIN
    UPDATE lexical_meta SET value = CAST(value AS INTEGER) + 1 WHERE key = 'generation';
    DELETE FROM word_burst_cache;
    DELETE FROM word_burst_work;
END;
CREATE TRIGGER IF NOT EXISTS lexical_event_update AFTER UPDATE ON lexical_events
WHEN OLD.path != NEW.path OR OLD.bin_start != NEW.bin_start
    OR OLD.previous_at != NEW.previous_at OR OLD.observed_at != NEW.observed_at
    OR OLD.terms_json != NEW.terms_json OR OLD.revisions_json != NEW.revisions_json
    OR OLD.evidence_hash != NEW.evidence_hash BEGIN
    UPDATE lexical_meta SET value = CAST(value AS INTEGER) + 1 WHERE key = 'generation';
    DELETE FROM word_burst_cache;
    DELETE FROM word_burst_work;
END;
CREATE TRIGGER IF NOT EXISTS lexical_event_delete AFTER DELETE ON lexical_events BEGIN
    UPDATE lexical_meta SET value = CAST(value AS INTEGER) + 1 WHERE key = 'generation';
    DELETE FROM word_burst_cache;
    DELETE FROM word_burst_work;
END;
CREATE TRIGGER IF NOT EXISTS lexical_event_presence_invalid AFTER UPDATE OF terms_json
ON lexical_events WHEN OLD.terms_json != NEW.terms_json BEGIN
    UPDATE lexical_events SET presence = NULL
        WHERE path = NEW.path AND bin_start = NEW.bin_start;
END;
