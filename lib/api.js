// The only place in the app that calls fetch.
export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed. Please try again');
  return data; // the cookie is sent automatically on same-site requests
}

export const CATEGORIES = ['Web Development', 'Programming', 'Design', 'Data', 'Language'];
