import { useState, useEffect } from 'react'
import { getNevizitate, totalZile } from './utils/destinatii.js'
import {
  getDestinatii,
  postDestinatie,
  patchVizitat,
  deleteDestinatie,
} from './api/destinatii.js'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import FormularAuth from './components/FormularAuth.jsx'
import Cautare from './components/Cautare.jsx'
import PanouStatistici from './components/PanouStatistici.jsx'
import Rezumat from './components/Rezumat.jsx'
import './App.css'

const CHEIE_STORAGE = 'city_explorer_auth'

export default function App() {
  const [destinatii, setDestinatii] = useState([])
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)
  const [seTrimite, setSeTrimite] = useState(false)
  const [cautare, setCautare] = useState('')
  const [mesajAuth, setMesajAuth] = useState(null)

  const [auth, setAuth] = useState(() => {
    try {
      const salvat = localStorage.getItem(CHEIE_STORAGE)
      return salvat ? JSON.parse(salvat) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    async function incarca() {
      try {
        const date = await getDestinatii()
        setDestinatii(date)
      } catch (err) {
        setEroare(err.message)
      } finally {
        setIncarcare(false)
      }
    }
    incarca()
  }, [])

  function handleAutentificat(dateAuth) {
    localStorage.setItem(CHEIE_STORAGE, JSON.stringify(dateAuth))
    setAuth(dateAuth)
    setMesajAuth(null)
  }

  function handleIesire(motiv = null) {
    localStorage.removeItem(CHEIE_STORAGE)
    setAuth(null)
    setMesajAuth(motiv)
  }

  function gestioneazaEroareProtejata(err, mesajImplicit) {
    if (err.status === 401) {
      handleIesire('Sesiunea a expirat sau tokenul este invalid. Autentifică-te din nou.')
      return
    }
    alert(err.message || mesajImplicit)
  }

  async function handleToggle(id) {
    if (!auth?.token) {
      setMesajAuth('Autentifică-te pentru a modifica destinațiile.')
      return
    }
    const destinatie = destinatii.find((d) => d.id === id)
    try {
      const salvata = await patchVizitat(id, !destinatie.vizitat, auth.token)
      setDestinatii((curent) => curent.map((d) => (d.id === id ? salvata : d)))
    } catch (err) {
      gestioneazaEroareProtejata(err, 'Nu am putut actualiza destinația.')
    }
  }

  async function handleAdd(destinatieNoua) {
    if (!auth?.token) {
      setMesajAuth('Autentifică-te pentru a adăuga destinații.')
      return
    }
    setSeTrimite(true)
    try {
      const salvata = await postDestinatie(destinatieNoua, auth.token)
      setDestinatii((curent) => [...curent, salvata])
    } catch (err) {
      gestioneazaEroareProtejata(err, 'Nu am putut adăuga destinația.')
    } finally {
      setSeTrimite(false)
    }
  }

  async function handleDelete(id) {
    if (!auth?.token) {
      setMesajAuth('Autentifică-te pentru a șterge destinații.')
      return
    }
    try {
      await deleteDestinatie(id, auth.token)
      setDestinatii((curent) => curent.filter((d) => d.id !== id))
    } catch (err) {
      gestioneazaEroareProtejata(err, 'Nu am putut șterge destinația.')
    }
  }

  if (incarcare) {
    return (
      <main>
        <h1>City Explorer</h1>
        <p className="stare">Se încarcă destinațiile...</p>
      </main>
    )
  }

  if (eroare) {
    return (
      <main>
        <h1>City Explorer</h1>
        <p className="stare eroare">Nu am putut încărca datele: {eroare}</p>
      </main>
    )
  }

  const nevizitate = getNevizitate(destinatii)
  const textCautat = cautare.trim().toLowerCase()
  const afisate = destinatii.filter(
    (d) =>
      d.oras.toLowerCase().includes(textCautat) ||
      d.tara.toLowerCase().includes(textCautat)
  )

  return (
    <main>
      <h1>City Explorer</h1>

      <FormularAuth
        utilizator={auth}
        onAutentificat={handleAutentificat}
        onIesire={handleIesire}
        mesaj={mesajAuth}
      />

      <Rezumat
        total={destinatii.length}
        nevizitate={nevizitate.length}
        zile={totalZile(nevizitate)}
      />

      {auth ? (
        <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />
      ) : (
        <p className="info">Autentifică-te pentru a adăuga, modifica sau șterge destinații.</p>
      )}

      <Cautare valoare={cautare} onChange={setCautare} />
      <PanouStatistici />

      {destinatii.length === 0 ? (
        <p className="gol">Nu există nicio destinație. Adaugă prima din formular.</p>
      ) : afisate.length === 0 ? (
        <p className="gol">Niciun rezultat pentru „{cautare}”.</p>
      ) : (
        <ListaDestinatii
          destinatii={afisate}
          onToggle={handleToggle}
          onDelete={handleDelete}
        />
      )}
    </main>
  )
}