-- OlaPrestige: track WhatsApp confirmation and MTN MoMo withdrawal fees.
-- Existing orders are treated as already received to avoid retroactive reclassification.
ALTER TABLE customer_orders
  ADD COLUMN whatsapp_confirmation TEXT NOT NULL DEFAULT 'confirmed'
  CHECK(whatsapp_confirmation IN ('pending','confirmed'));

ALTER TABLE customer_orders
  ADD COLUMN momo_withdrawal_fee INTEGER NOT NULL DEFAULT 0
  CHECK(momo_withdrawal_fee >= 0);
