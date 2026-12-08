const baseUrl = import.meta.env.VITE_API_URL;

export async function api(path, { token, method = 'GET', body, signal } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method, signal,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.errors ? `${data.message} ${data.errors.join(' ')}` : data.message);
    error.status = response.status;
    throw error;
  }
  return data;
}
