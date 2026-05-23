const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

export async function createSession(payload) {
  const res = await fetch(`${API_BASE}/api/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json();
}

export async function stepSession(sessionId, action) {
  const res = await fetch(`${API_BASE}/api/sessions/${sessionId}/step`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(action)
  });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json();
}

export async function getResult(sessionId) {
  const res = await fetch(`${API_BASE}/api/sessions/${sessionId}/result`);
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json();
}
