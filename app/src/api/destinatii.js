const API_URL = 'http://localhost:3000/api'

async function aruncaEroareHttp(response) {
  const data = await response.json().catch(() => ({}))
  const err = new Error(data.eroare || `Serverul a răspuns cu ${response.status}`)
  err.status = response.status
  throw err
}

export async function getDestinatii() {
  const response = await fetch(`${API_URL}/destinatii`)
  if (!response.ok) {
    await aruncaEroareHttp(response)
  }
  return response.json()
}

export async function postDestinatie(d, token) {
  const response = await fetch(`${API_URL}/destinatii`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(d),
  })
  if (!response.ok) {
    await aruncaEroareHttp(response)
  }
  return response.json()
}

export async function patchVizitat(id, vizitat, token) {
  const response = await fetch(`${API_URL}/destinatii/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ vizitat }),
  })
  if (!response.ok) {
    await aruncaEroareHttp(response)
  }
  return response.json()
}

export async function deleteDestinatie(id, token) {
  const response = await fetch(`${API_URL}/destinatii/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
  if (!response.ok) {
    await aruncaEroareHttp(response)
  }
}