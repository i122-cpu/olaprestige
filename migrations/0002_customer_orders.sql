-- OlaPrestige order management
-- Additive migration: preserves existing customer, review and session records.

CREATE TABLE IF NOT EXISTS customer_orders (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL CHECK(length(customer_name) BETWEEN 2 AND 100),
  customer_phone TEXT NOT NULL CHECK(length(customer_phone) BETWEEN 6 AND 24),
  fulfillment TEXT NOT NULL CHECK(fulfillment IN ('delivery','pickup')),
  delivery_zone TEXT,
  delivery_address TEXT,
  customer_note TEXT,
  payment_method TEXT NOT NULL CHECK(payment_method IN ('cash','momo')),
  subtotal INTEGER NOT NULL CHECK(subtotal >= 0),
  delivery_fee INTEGER NOT NULL DEFAULT 0 CHECK(delivery_fee >= 0),
  total INTEGER NOT NULL CHECK(total = subtotal + delivery_fee),
  currency TEXT NOT NULL DEFAULT 'XOF' CHECK(currency = 'XOF'),
  status TEXT NOT NULL DEFAULT 'received' CHECK(status IN ('received','confirmed','preparing','out_for_delivery','completed','cancelled')),
  whatsapp_opened_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS customer_order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES customer_orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  product_name_fr TEXT NOT NULL,
  product_name_en TEXT NOT NULL,
  unit_price INTEGER NOT NULL CHECK(unit_price > 0),
  quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 99),
  line_total INTEGER NOT NULL CHECK(line_total = unit_price * quantity)
);

CREATE TABLE IF NOT EXISTS customer_order_status_events (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES customer_orders(id) ON DELETE CASCADE,
  old_status TEXT,
  new_status TEXT NOT NULL CHECK(new_status IN ('received','confirmed','preparing','out_for_delivery','completed','cancelled')),
  changed_by_customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_customer_orders_customer_created
  ON customer_orders(customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_customer_orders_status_created
  ON customer_orders(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order
  ON customer_order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_events_order_created
  ON customer_order_status_events(order_id, created_at ASC);
