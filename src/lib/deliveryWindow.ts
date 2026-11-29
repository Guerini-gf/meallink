/**
 * Delivery window for employee orders.
 *
 * The kitchen only accepts deliveries between 12:00 and 14:30. The same range is
 * enforced in the database (CHECK constraint on meal_orders.delivery_time), so
 * these constants are the single source of truth for the UI.
 */
export const DELIVERY_MIN = "12:00";
export const DELIVERY_MAX = "14:30";
/** 15-minute steps, as the kitchen prepares deliveries in quarters of an hour. */
export const DELIVERY_STEP = 900;
export const DEFAULT_DELIVERY_TIME = "12:30";

const toMinutes = (value: string): number => {
  const match = /^(\d{1,2}):(\d{2})/.exec(String(value).trim());
  if (!match) return NaN;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (minutes > 59 || hours > 23) return NaN;
  return hours * 60 + minutes;
};

const MIN_MINUTES = toMinutes(DELIVERY_MIN);
const MAX_MINUTES = toMinutes(DELIVERY_MAX);

/** True only for a HH:MM time inside the 12:00–14:30 window (bounds included). */
export const isWithinDeliveryWindow = (value: string | null | undefined): boolean => {
  const minutes = toMinutes(String(value ?? ""));
  if (Number.isNaN(minutes)) return false;
  return minutes >= MIN_MINUTES && minutes <= MAX_MINUTES;
};

/** Returns the time as HH:MM when it is inside the window, otherwise the default. */
export const clampToDeliveryWindow = (value: string | null | undefined): string =>
  isWithinDeliveryWindow(value) ? String(value).trim().slice(0, 5) : DEFAULT_DELIVERY_TIME;
