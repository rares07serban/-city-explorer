import { useState } from 'react'
import { autentificare, inregistrare } from '../api/auth.js'

export default function FormularAuth({ utilizator, onAutentificat, onIesire, mesaj }) {
  const [modInregistrare, setModInregistrare] = useState(false)
  const [email, setEmail] = useState('')
  const [parola, setParola] = useState('')
  const [seTrimite, setSeTrimite] = useState(false)
  const [eroare, setEroare] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setEroare(null)
    setSeTrimite(true)

    try {
      const dateAuth = modInregistrare
        ? await inregistrare(email.trim(), parola)
        : await autentificare(email.trim(), parola)

      onAutentificat(dateAuth)
      setEmail('')
      setParola('')
    } catch (err) {
      setEroare(err.message)
    } finally {
      setSeTrimite(false)
    }
  }

  if (utilizator) {
    return (
      <section className="panou" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <span>
          Autentificat ca: <strong>{utilizator.email}</strong>
        </span>
        <button type="button" onClick={() => onIesire()}>
          Ieșire
        </button>
      </section>
    )
  }

  return (
    <section className="panou" style={{ marginBottom: '1rem' }}>
      <h2>{modInregistrare ? 'Înregistrare cont nou' : 'Autentificare'}</h2>
      {mesaj && <p className="eroare-camp">{mesaj}</p>}

      <form className="formular" onSubmit={handleSubmit}>
        <div className="camp">
          <input
            type="email"
            placeholder="Email (ex: student@upb.ro)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="camp">
          <input
            type="password"
            placeholder="Parolă"
            value={parola}
            onChange={(e) => setParola(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={seTrimite}>
          {seTrimite
            ? 'Se procesează...'
            : modInregistrare
              ? 'Creează cont'
              : 'Intră în cont'}
        </button>

        <button
          type="button"
          onClick={() => {
            setModInregistrare((v) => !v)
            setEroare(null)
          }}
        >
          {modInregistrare ? 'Am deja cont' : 'Cont nou'}
        </button>
      </form>

      {eroare && <p className="eroare-camp">{eroare}</p>}
    </section>
  )
}