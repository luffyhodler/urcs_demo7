// Shared in-memory storage for demo purposes.
// NOTE: This data will NOT persist across server restarts.
// For production, replace with a real database (Supabase, Postgres, etc.).
export const store = {
  users: {}, // sessionId -> { history: [{value, timestamp}], best, lastAttempt }
}