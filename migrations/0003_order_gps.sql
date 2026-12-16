-- GPS coordinates for delivery destinations
ALTER TABLE customer_orders ADD COLUMN delivery_latitude REAL;
ALTER TABLE customer_orders ADD COLUMN delivery_longitude REAL;
ALTER TABLE customer_orders ADD COLUMN delivery_accuracy REAL;
