import { useEffect, useState } from 'react'

const DURATIONS = [5, 15, 25]

type Screen = 'home' | 'choose' | 'timer' | 'finished'

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [duration, setDuration] = useState(5)
  const [secondsLeft, setSecondsLeft] = useState(5 * 60)
  const [timeMultiplier, setTimeMultiplier] = useState<1 | 5 | 10>(1)

  useEffect(() => {
    if (screen !== 'timer') return

    const interval = window.setInterval(() => {
      setSecondsLeft((current) => Math.max(0, current - timeMultiplier))
    }, 1000)

    return () => window.clearInterval(interval)
  }, [screen, timeMultiplier])

  useEffect(() => {
    if (screen === 'timer' && secondsLeft === 0) {
      setScreen('finished')
    }
  }, [screen, secondsLeft])

  function beginSession(minutes: number) {
    setDuration(minutes)
    setSecondsLeft(minutes * 60)
    setTimeMultiplier(1)
    setScreen('timer')
  }

  function returnHome() {
    setScreen('home')
  }

  const progress = duration > 0 ? secondsLeft / (duration * 60) : 0

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="wordmark">Focus<span>.</span></div>
        <div className="topbar-note">Un espacio para ti</div>
      </header>

      {screen === 'home' && (
        <section className="home-content">
          <div className="welcome-mark" aria-hidden="true">✳</div>
          <p className="eyebrow">A TU PROPIO RITMO</p>
          <h1>Un pequeño paso<br />también es avanzar.</h1>
          <p className="intro">No necesitas tener todo resuelto. Solo estar aquí ya es un comienzo.</p>
          <div className="home-actions">
            <button className="primary-button" onClick={() => setScreen('choose')}>
              Estoy listo para comenzar
              <span aria-hidden="true">→</span>
            </button>
            <button className="secondary-button" disabled>
              Ayúdame a comenzar
              <span className="coming-soon">Próximamente</span>
            </button>
          </div>
        </section>
      )}

      {screen === 'choose' && (
        <section className="session-content">
          <button className="back-button" onClick={returnHome}>← Volver</button>
          <p className="eyebrow">TU MOMENTO</p>
          <h1>¿Cuánto tiempo<br />te gustaría dedicar?</h1>
          <p className="intro">Elige lo que se sienta bien ahora. Siempre puedes empezar con poco.</p>
          <div className="duration-options">
            {DURATIONS.map((minutes) => (
              <button className="duration-button" key={minutes} onClick={() => beginSession(minutes)}>
                <strong>{minutes}</strong>
                <span>minutos</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {screen === 'timer' && (
        <section className="timer-content" aria-live="polite">
          <p className="eyebrow">ESTE MOMENTO ES TUYO</p>
          <h1>Ve a tu ritmo.</h1>
          <div className="hourglass-wrap" role="img" aria-label={`Queda el ${Math.round(progress * 100)} por ciento del tiempo`}>
            <svg className="hourglass" viewBox="0 0 180 240" aria-hidden="true">
              <defs>
                <clipPath id="glass-shape">
                  <path d="M43 25 H137 C137 76 119 91 96 116 C119 141 137 157 137 208 H43 C43 157 61 141 84 116 C61 91 43 76 43 25Z" />
                </clipPath>
              </defs>
              <path className="glass-outline" d="M43 25 H137 C137 76 119 91 96 116 C119 141 137 157 137 208 H43 C43 157 61 141 84 116 C61 91 43 76 43 25Z" />
              <g clipPath="url(#glass-shape)">
                <rect className="sand-top" x="43" y={25 + (1 - progress) * 83} width="94" height={progress * 83} />
                <path className="sand-bottom" d={`M43 208 L137 208 L137 ${208 - (1-progress)*75} Q90 ${208 - (1-progress)*95} 43 ${208 - (1-progress)*75} Z`} />
              </g>
              <path className="sand-stream" d="M90 104 L90 157" />
              <path className="glass-cap" d="M35 20 H145 M35 213 H145" />
            </svg>
          </div>
          <div className="digital-time" aria-label={`Tiempo restante: ${formatTime(secondsLeft)}`}>{formatTime(secondsLeft)}</div>
          <p className="timer-caption">Un momento a la vez.</p>
          {import.meta.env.DEV && (
            <div className="test-speed" aria-label="Velocidad de prueba">
              <span>Velocidad de prueba</span>
              <div className="test-speed-options">
                {([1, 5, 10] as const).map((speed) => (
                  <button
                    key={speed}
                    type="button"
                    className={timeMultiplier === speed ? 'test-speed-button active' : 'test-speed-button'}
                    aria-pressed={timeMultiplier === speed}
                    onClick={() => setTimeMultiplier(speed)}
                  >
                    x{speed}
                  </button>
                ))}
              </div>
            </div>
          )}
          <button className="text-button" onClick={returnHome}>Terminar sesión</button>
        </section>
      )}

      {screen === 'finished' && (
        <section className="finished-content">
          <div className="finished-mark" aria-hidden="true">✳</div>
          <p className="eyebrow">TIEMPO COMPLETADO</p>
          <h1>Lo hiciste.<br />Gracias por este momento.</h1>
          <p className="intro">No importa cuánto hayas avanzado. Haberlo intentado también cuenta.</p>
          <button className="primary-button" onClick={returnHome}>Volver al inicio <span aria-hidden="true">→</span></button>
        </section>
      )}

      <footer className="footer">Con calma, un paso a la vez.</footer>
    </main>
  )
}
