const API_URL = 'http://localhost:3000/api'

export async function autentificare(email, parola) {
  const response = await fetch(`${API_URL}/auth/autentificare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, parola }),
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.eroare || `Eroare la autentificare (${response.status})`)
  }

  return {
    token: data.token,
    email: data.utilizator?.email || data.email || email,
  }
}

export async function inregistrare(email, parola) {
  const response = await fetch(`${API_URL}/auth/inregistrare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, parola }),
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.eroare || `Eroare la înregistrare (${response.status})`)
  }

  if (data.token) {
    return {
      token: data.token,
      email: data.utilizator?.email || data.email || email,
    }
  }

  return autentificare(email, parola)
}