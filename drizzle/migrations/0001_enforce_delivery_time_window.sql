ALTER TABLE public.meal_orders
  ADD CONSTRAINT meal_orders_delivery_time_window
  CHECK (delivery_time IS NULL OR (delivery_time >= TIME '12:00' AND delivery_time <= TIME '14:30'));