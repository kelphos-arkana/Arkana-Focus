import { useState } from 'react'

type Companion = 'cuervo' | 'gato' | 'capibara'

const companions: {
  id: Companion
  name: string
  description: string
  shape: string
}[] = [
  {
    id: 'cuervo',
    name: 'Cuervo',
    description: 'Curiosidad e ingenio',
    shape: 'circle',
  },
  {
    id: 'gato',
    name: 'Gato',
    description: 'Calma e independencia',
    shape: 'square',
  },
  {
    id: 'capibara',
    name: 'Capibara',
    description: 'Paciencia y tranquilidad',
    shape: 'triangle',
  },
]

function App() {
  const [selected, setSelected] = useState<Companion | null>(null)
  const [started, setStarted] = useState(false)

  if (started) {
    return (
      <main className="app-shell">
        <section className="welcome-card home-card" aria-labelledby="home-title">
          <p className="eyebrow">ARKANA FOCUS</p>
          <h1 id="home-title">Vamos a tu ritmo.</h1>
          <p className="intro">
            No tenemos que hacerlo todo hoy. Podemos empezar con algo pequeño,
            prepararnos un poco o simplemente descansar.
          </p>
          <div className="home-actions">
            <button className="primary-button" onClick={() => setStarted(false)}>
              Volver a elegir compañero
            </button>
          </div>
          <p className="quiet-note">Esta es nuestra primera versión. Poco a poco construiremos este espacio.</p>
        </section>
      </main>
    )
  }

  return (
    <main className="app-shell">
      <section className="welcome-card" aria-labelledby="welcome-title">
        <p className="eyebrow">ARKANA FOCUS</p>
        <h1 id="welcome-title">Un espacio para avanzar a tu ritmo.</h1>
        <p className="intro">
          A veces comenzar cuesta. No tienes que hacerlo todo ni hacerlo
          perfecto. Podemos dar el primer paso juntos.
        </p>

        <h2>Elige a quien te acompañará</h2>
        <p className="helper-text">
          Cada compañero tiene su propia personalidad. Puedes cambiar de
          opinión más adelante.
        </p>

        <div className="companion-list">
          {companions.map((companion) => (
            <button
              className={`companion-option ${selected === companion.id ? 'selected' : ''}`}
              key={companion.id}
              onClick={() => setSelected(companion.id)}
              aria-pressed={selected === companion.id}
            >
              <span className={`placeholder-shape ${companion.shape}`} aria-hidden="true">
                {companion.name}
              </span>
              <span className="companion-copy">
                <strong>{companion.name}</strong>
                <span>{companion.description}</span>
              </span>
              <span className="selection-mark" aria-hidden="true">
                {selected === companion.id ? '✓' : ''}
              </span>
            </button>
          ))}
        </div>

        <button
          className="primary-button"
          disabled={!selected}
          onClick={() => setStarted(true)}
        >
          Comenzar
        </button>
        <p className="quiet-note">
          Sin prisas, sin rachas y sin reproches. Tú decides cómo avanzar.
        </p>
      </section>
    </main>
  )
}

export default App