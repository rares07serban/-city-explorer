import { useEffect, useState } from 'react'
import { getStatistici } from '../api/statistici.js'

export default function PanouStatistici() {
  const [prag, setPrag] = useState('3')
  const [tara, setTara] = useState('')
  const [date, setDate] = useState(null)
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)

  useEffect(() => {
    async function incarca() {
      setIncarcare(true)
      setEroare(null)
      try {
        const rez = await getStatistici(prag, tara)
        setDate(rez)
      } catch (err) {
        setEroare(err.message)
      } finally {
        setIncarcare(false)
      }
    }
    incarca()
  }, [prag, tara])

  return (
    <section className="panou">
      <h2>Statistici</h2>

      <div className="panou-controale">
        <label>
          Cel puțin{' '}
          <input
            type="number"
            min="1"
            value={prag}
            onChange={(e) => setPrag(e.target.value)}
          />{' '}
          zile
        </label>

        <label>
          Țara{' '}
          <input
            type="text"
            placeholder="toate"
            value={tara}
            onChange={(e) => setTara(e.target.value)}
          />
        </label>
      </div>

      {incarcare && <p className="stare">Se calculează statisticile...</p>}
      {eroare && <p className="eroare-camp">{eroare}</p>}

      {!incarcare && !eroare && date && (
        date.destinatii === 0 ? (
          <p>Nicio destinație nu îndeplinește condițiile.</p>
        ) : (
          <ul>
            <li>Destinații: {date.destinatii}</li>
            <li>Total zile: {date.zile}</li>
            <li>Media: {date.medie} zile</li>
          </ul>
        )
      )}
    </section>
  )
}