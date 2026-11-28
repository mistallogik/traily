CREATE TABLE assets (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, department TEXT NOT NULL, category TEXT NOT NULL,
  criticality TEXT NOT NULL, initial_status TEXT NOT NULL, service_date TEXT NOT NULL,
  next_service TEXT NOT NULL, commissioned TEXT NOT NULL, cost INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT, request_key TEXT NOT NULL UNIQUE,
  asset_id TEXT NOT NULL REFERENCES assets(id),
  problem TEXT NOT NULL, impact TEXT NOT NULL, severity TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('New','In progress','Pending verification','Verified')),
  reporter TEXT NOT NULL, created_at TEXT NOT NULL, assigned_at TEXT, assigned_to TEXT,
  repair TEXT, part TEXT, cost INTEGER, check_result TEXT, evidence TEXT,
  submitted_at TEXT, verified_at TEXT, verification_note TEXT, verified_by TEXT
);
--> statement-breakpoint
CREATE UNIQUE INDEX one_open_order_per_asset ON orders(asset_id) WHERE status <> 'Verified';
--> statement-breakpoint
CREATE TABLE roles (user_id TEXT PRIMARY KEY, role TEXT NOT NULL);
