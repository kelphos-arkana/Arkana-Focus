import { useState } from 'react'

export default function App() {
  const [started, setStarted] = useState(false)

  return (
    <main className="page">
      <section className="welcome" aria-labelledby="welcome-title">
        <p className="brand">ARKANA FOCUS</p>
        <h1 id="welcome-title">Un espacio para avanzar a tu ritmo.</h1>
        <p className="intro">
          No tienes que hacerlo todo ni hacerlo perfecto. Podemos empezar con un
          pequeño paso.
        </p>
        <button className="start-button" onClick={() => setStarted(true)}>
          {started ? '¡Todo está funcionando!' : 'Comenzar'}
        </button>
        {started && (
          <p className="confirmation" role="status">
            La aplicación responde correctamente. Esta es nuestra base limpia.
          </p>
        )}
      </section>
      <footer>Un proyecto de Arkana Crafts</footer>
    </main>
  )
}
