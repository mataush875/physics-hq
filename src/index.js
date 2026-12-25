export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/state") {
      await env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS user_state (id TEXT PRIMARY KEY, payload TEXT NOT NULL, updated_at TEXT NOT NULL)"
      ).run();

      if (request.method === "GET") {
        const row = await env.DB
          .prepare("SELECT payload, updated_at FROM user_state WHERE id = ?1")
          .bind("default")
          .first();
        return Response.json({
          state: row ? JSON.parse(row.payload) : null,
          updated_at: row?.updated_at ?? null,
        });
      }

      if (request.method === "POST") {
        const body = await request.json();
        const updatedAt = new Date().toISOString();
        await env.DB
          .prepare(
            "INSERT INTO user_state (id, payload, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at"
          )
          .bind("default", JSON.stringify(body), updatedAt)
          .run();
        return Response.json({ ok: true, updated_at: updatedAt });
      }
    }

    return env.ASSETS.fetch(request);
  },
};
