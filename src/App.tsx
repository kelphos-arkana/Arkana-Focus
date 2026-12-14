import { useEffect, useMemo, useState } from 'react'

type Pet = 'cuervo' | 'gato' | 'capibara'
type Page = 'home' | 'prepare' | 'focus' | 'routines' | 'progress' | 'settings'
type Pillar = 'body' | 'mind' | 'space'
type Routine = { id: string; name: string; minutes: number; items: string[]; kind: 'body' | 'mind' | 'space' | 'custom' }
type Session = { id: string; startedAt: number; endedAt: number; seconds: number; label: string; kind: string; mood?: string }
type Timer = { startedAt: number; duration: number; pausedAt: number | null; remainingWhenPaused: number; label: string; kind: string } | null

const defaults: Routine[] = [
  { id: 'body', name: 'Preparar mi cuerpo', minutes: 4, kind: 'body', items: ['Estirar los brazos hacia arriba cómodamente', 'Estirar suavemente las piernas', 'Darme un abrazo suave', 'Abrir y cerrar las manos lentamente', 'Mover los hombros con suavidad', 'Sentir los pies apoyados', 'Observar tres sensaciones físicas'] },
  { id: 'mind', name: 'Preparar mi mente', minutes: 4, kind: 'mind', items: ['Respirar tranquilamente', 'Identificar qué ocupa mi pensamiento', 'Anotar pendientes sin ordenarlos', 'Elegir una sola cosa', 'Pensar en un primer paso pequeño', 'Dejar lo demás para después'] },
  { id: 'space', name: 'Preparar mi espacio', minutes: 5, kind: 'space', items: ['Tener agua cerca', 'Cerrar pestañas que distraen', 'Silenciar el teléfono si me ayuda', 'Despejar un pequeño espacio', 'Preparar los materiales', 'Elegir música o silencio', 'Acomodarme con comodidad'] },
]
const petInfo: Record<Pet, { name: string; phrase: string; shape: string }> = {
  cuervo: { name: 'Cuervo', phrase: 'Podemos observarlo y encontrar un primer paso.', shape: 'circle' },
  gato: { name: 'Gato', phrase: 'Sin prisa. Empezar también puede ser muy pequeño.', shape: 'square' },
  capibara: { name: 'Capibara', phrase: 'Vamos con calma. No hay nada que demostrar.', shape: 'triangle' },
}
const durationOptions = [5, 10, 15, 25, 45, 60]
const read = <T,>(key: string, fallback: T): T => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback } catch { return fallback }
}
const save = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage may be unavailable */ } }
const formatTime = (seconds: number) => {
  const safe = Math.max(0, Math.floor(seconds))
  return String(Math.floor(safe / 60)).padStart(2, '0') + ':' + String(safe % 60).padStart(2, '0')
}
const makeId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

function App() {
  const [pet, setPet] = useState<Pet>(() => read('af-pet', 'cuervo'))
  const [onboarded, setOnboarded] = useState(() => read('af-onboarded', false))
  const [page, setPage] = useState<Page>(() => read('af-onboarded', false) ? 'home' : 'home')
  const [tutorial, setTutorial] = useState(false)
  const [tutorialStep, setTutorialStep] = useState(0)
  const [slowDay, setSlowDay] = useState(false)
  const [routines, setRoutines] = useState<Routine[]>(() => read('af-routines', defaults))
  const [sessions, setSessions] = useState<Session[]>(() => read('af-sessions', []))
  const [timer, setTimer] = useState<Timer>(() => read('af-timer', null))
  const [now, setNow] = useState(Date.now())
  const [selectedRoutine, setSelectedRoutine] = useState<Routine | null>(null)
  const [checked, setChecked] = useState<string[]>([])
  const [duration, setDuration] = useState(25)
  const [customDuration, setCustomDuration] = useState('20')
  const [activity, setActivity] = useState('Concentrarme')
  const [showBreak, setShowBreak] = useState(false)
  const [showMood, setShowMood] = useState(false)
  const [editing, setEditing] = useState<Routine | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [routineName, setRoutineName] = useState('')
  const [routineItems, setRoutineItems] = useState('')
  const [routineMinutes, setRoutineMinutes] = useState('15')
  const [registerOpen, setRegisterOpen] = useState(false)
  const [registerType, setRegisterType] = useState<'time' | 'task' | 'activity'>('activity')
  const [registerLabel, setRegisterLabel] = useState('')
  const [registerMinutes, setRegisterMinutes] = useState('30')
  const [reportPreference, setReportPreference] = useState<'weekly' | 'monthly' | 'none'>(() => read('af-report', 'none'))
  const [petMessages, setPetMessages] = useState(true)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [largeText, setLargeText] = useState(false)
  const [highContrast, setHighContrast] = useState(false)
  const [notificationEnabled, setNotificationEnabled] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => { save('af-pet', pet) }, [pet])
  useEffect(() => { save('af-onboarded', onboarded) }, [onboarded])
  useEffect(() => { save('af-routines', routines) }, [routines])
  useEffect(() => { save('af-sessions', sessions) }, [sessions])
  useEffect(() => { save('af-timer', timer) }, [timer])
  useEffect(() => { save('af-report', reportPreference) }, [reportPreference])
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(id)
  }, [])

  const remaining = useMemo(() => {
    if (!timer) return 0
    if (timer.pausedAt !== null) return timer.remainingWhenPaused
    return Math.max(0, Math.ceil((timer.startedAt + timer.duration * 1000 - now) / 1000))
  }, [timer, now])

  useEffect(() => {
    if (!timer || timer.duration === 0 || timer.pausedAt !== null || remaining > 0) return
    const ended: Session = { id: makeId(), startedAt: timer.startedAt, endedAt: now, seconds: timer.duration, label: timer.label, kind: timer.kind }
    setSessions(old => [...old, ended])
    setTimer(null)
    setShowBreak(true)
    setNotice('Terminó el tiempo que habíamos elegido.')
    if (notificationEnabled && 'Notification' in window && Notification.permission === 'granted') {
      try { new Notification('Arkana Focus', { body: 'Terminó el tiempo que habíamos elegido.' }) } catch { /* browser may block notifications */ }
    }
  }, [remaining, timer, now, notificationEnabled])

  const companion = petInfo[pet]
  const activeRoutine = selectedRoutine
  const totalMinutes = Math.round(sessions.reduce((sum, item) => sum + item.seconds, 0) / 60)
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  const weekSessions = sessions.filter(item => item.endedAt >= weekAgo)
  const weekMinutes = Math.round(weekSessions.reduce((sum, item) => sum + item.seconds, 0) / 60)

  const go = (next: Page) => { setPage(next); setNotice(''); setRegisterOpen(false); setShowBreak(false); setShowMood(false) }
  const startTimer = (minutes: number, label: string, kind: string) => {
    const mins = minutes === 0 ? 0 : Math.max(1, Math.min(240, minutes))
    setTimer({ startedAt: Date.now(), duration: mins * 60, pausedAt: null, remainingWhenPaused: mins * 60, label, kind })
    setShowBreak(false)
    setNotice('')
    setPage('focus')
  }
  const finishTimer = (cancelled = false) => {
    if (!timer) return
    const seconds = timer.pausedAt !== null ? timer.duration - timer.remainingWhenPaused : Math.min(timer.duration, Math.max(0, Math.floor((Date.now() - timer.startedAt) / 1000)))
    if (seconds > 0) setSessions(old => [...old, { id: makeId(), startedAt: timer.startedAt, endedAt: Date.now(), seconds, label: timer.label, kind: timer.kind }])
    setTimer(null)
    setShowMood(true)
    setNotice(cancelled ? 'Podemos dejarlo aquí. No pasa nada.' : '¡Bien hecho! Gracias por dedicarte este tiempo.')
  }
  const pauseTimer = () => {
    if (!timer) return
    if (timer.pausedAt === null) setTimer({ ...timer, pausedAt: Date.now(), remainingWhenPaused: remaining })
    else setTimer({ ...timer, startedAt: Date.now() - (timer.duration - timer.remainingWhenPaused) * 1000, pausedAt: null })
  }
  const extendTimer = (mins: number) => {
    if (!timer) return
    const next = timer.pausedAt !== null
      ? { ...timer, duration: timer.duration + mins * 60, remainingWhenPaused: timer.remainingWhenPaused + mins * 60 }
      : { ...timer, duration: timer.duration + mins * 60 }
    setTimer(next)
  }
  const chooseRoutine = (routine: Routine) => { setSelectedRoutine(routine); setChecked([]); setPage('prepare') }
  const finishRoutine = () => { setNotice('¡Muy bien! Ya dedicamos un ratito a prepararnos.'); setSelectedRoutine(null); setChecked([]); setPage('home') }
  const saveRoutine = () => {
    const items = routineItems.split('\n').map(x => x.trim()).filter(Boolean)
    if (!routineName.trim() || items.length === 0) return
    const item: Routine = { id: editing?.id || makeId(), name: routineName.trim(), minutes: Math.max(1, Number(routineMinutes) || 15), items, kind: 'custom' }
    setRoutines(old => editing ? old.map(r => r.id === editing.id ? item : r) : [...old, item])
    setEditing(null); setEditorOpen(false); setRoutineName(''); setRoutineItems(''); setRoutineMinutes('15')
  }
  const openEditor = (routine?: Routine) => {
    setEditing(routine || null)
    setEditorOpen(true)
    setRoutineName(routine?.name || '')
    setRoutineItems(routine?.items.join('\n') || '')
    setRoutineMinutes(String(routine?.minutes || 15))
  }
  const registerActivity = () => {
    if (!registerLabel.trim()) return
    const mins = registerType === 'time' ? Math.max(1, Number(registerMinutes) || 1) : 0
    setSessions(old => [...old, { id: makeId(), startedAt: Date.now() - mins * 60000, endedAt: Date.now(), seconds: mins * 60, label: registerLabel.trim(), kind: 'registro manual' }])
    setRegisterLabel(''); setRegisterOpen(false); setNotice('¡Qué bien! Gracias por contármelo.')
  }
  const enableNotifications = async () => {
    if (!('Notification' in window)) { setNotice('Este navegador no admite notificaciones.'); return }
    const permission = await Notification.requestPermission()
    setNotificationEnabled(permission === 'granted')
    setNotice(permission === 'granted' ? 'Aviso de fin de temporizador activado.' : 'No activamos notificaciones. Puedes seguir usando los temporizadores.')
  }

  if (!onboarded) {
    return <main className="app-shell"><section className="panel onboarding">
      <Brand />
      <div className="welcome-copy"><span className="sun-mark">✦</span><h1>Un espacio para avanzar a tu ritmo.</h1><p>A veces comenzar cuesta. No tienes que hacerlo todo ni hacerlo perfecto. Podemos dar el primer paso juntos.</p></div>
      <h2>Elige a quien te acompañará</h2><p className="muted">Puedes cambiar de compañero más adelante.</p>
      <PetPicker selected={pet} onSelect={setPet} />
      <button className="btn primary full" onClick={() => { setOnboarded(true); setTutorial(true); setTutorialStep(0) }}>Comenzar</button>
      <p className="micro center">Sin prisas, sin rachas y sin reproches. Tú decides cómo avanzar.</p>
    </section></main>
  }

  return <main className={'app-shell ' + (largeText ? 'large-text ' : '') + (highContrast ? 'high-contrast' : '')}>
    <div className="app-frame">
      <header className="topbar"><button className="brand-button" onClick={() => go('home')} aria-label="Ir al inicio"><Brand /></button><div className="topbar-right"><span className="pet-chip">{companion.name}</span><button className="icon-button" onClick={() => go('settings')} aria-label="Configuración">⚙</button></div></header>
      {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Cerrar aviso">×</button></div>}
      {page === 'home' && <section className="page-content">
        <div className="hero-card"><div className="hero-text"><p className="eyebrow">TU ESPACIO, TU RITMO</p><h1>{slowDay ? 'Hoy vamos despacio.' : '¿Qué te gustaría hacer?'}</h1><p>{slowDay ? 'No tenemos que hacerlo todo hoy.' : 'Podemos empezar con algo pequeño, prepararnos o simplemente descansar.'}</p></div><PetBadge pet={pet} /><div className="hero-actions"><button className="btn primary" onClick={() => go('focus')}>Estoy listo</button><button className="btn secondary" onClick={() => go('prepare')}>Ayúdame a comenzar</button></div></div>
        <div className="quick-grid"><button className="quick-card" onClick={() => go('routines')}><span className="quick-icon lavender">☷</span><strong>Mis rutinas</strong><small>Preparaciones y actividades</small></button><button className="quick-card" onClick={() => go('progress')}><span className="quick-icon peach">◷</span><strong>Mi progreso</strong><small>Un registro sin puntuaciones</small></button></div>
        <div className="home-lower"><button className={'slow-toggle ' + (slowDay ? 'active' : '')} onClick={() => setSlowDay(v => { const next = !v; setDuration(next ? 5 : 25); return next })}><span>☁</span><span><strong>Hoy vamos despacio</strong><small>{slowDay ? 'Modo tranquilo activado' : 'Menos estímulos y pasos más pequeños'}</small></span><span className="toggle">{slowDay ? 'Sí' : 'No'}</span></button><button className="text-button" onClick={() => { setRegisterOpen(true); setRegisterType('activity') }}>＋ Registrar algo que hice</button></div>
        {timer && <div className="resume-card"><div><strong>Tienes una sesión en curso</strong><small>{timer.label} · {formatTime(remaining)} restantes</small></div><button className="btn small primary" onClick={() => go('focus')}>Volver</button></div>}
      </section>}

      {page === 'prepare' && <section className="page-content">
        <PageHeading eyebrow="PREPARARNOS" title="¿Qué te ayudaría a comenzar?" subtitle="Elige lo que te venga mejor. También puedes ir directamente a concentrarte." onBack={() => go('home')} />
        {!activeRoutine ? <div className="pillar-grid">
          <button className="pillar-card body-card" onClick={() => chooseRoutine(routines.find(r => r.id === 'body') || defaults[0])}><span className="pillar-icon">☀</span><strong>Preparar mi cuerpo</strong><small>Un poco de movimiento suave</small></button>
          <button className="pillar-card mind-card" onClick={() => chooseRoutine(routines.find(r => r.id === 'mind') || defaults[1])}><span className="pillar-icon">✧</span><strong>Preparar mi mente</strong><small>Despejar un poco el pensamiento</small></button>
          <button className="pillar-card space-card" onClick={() => chooseRoutine(routines.find(r => r.id === 'space') || defaults[2])}><span className="pillar-icon">⌂</span><strong>Preparar mi espacio</strong><small>Acomodar el entorno</small></button>
        </div> : <div className="routine-session">
          <div className="routine-session-head"><div><span className="eyebrow">UN MOMENTO PARA TI</span><h2>{activeRoutine.name}</h2><p>{activeRoutine.minutes} minutos sugeridos · Puedes marcar en cualquier orden u omitir pasos.</p></div><button className="close-button" onClick={() => setSelectedRoutine(null)}>×</button></div>
          <div className="checklist">{activeRoutine.items.map((item, index) => <label className={'check-row ' + (checked.includes(item) ? 'checked' : '')} key={item}><input type="checkbox" checked={checked.includes(item)} onChange={e => setChecked(old => e.target.checked ? [...old, item] : old.filter(x => x !== item))} /><span className="check-number">{index + 1}</span><span>{item}</span></label>)}</div>
          <div className="routine-progress"><span>{checked.length} de {activeRoutine.items.length} pasos, a tu manera</span><div className="progress-track"><span style={{ width: (checked.length / activeRoutine.items.length * 100) + '%' }} /></div></div>
          <div className="button-row"><button className="btn secondary" onClick={() => setNotice(companion.phrase)}>¿Qué significa un paso?</button><button className="btn primary" onClick={finishRoutine}>Terminar por ahora</button></div>
          <button className="text-button" onClick={() => startTimer(activeRoutine.minutes, activeRoutine.name, 'preparación')}>Iniciar temporizador opcional</button>
        </div>}
        <div className="soft-note"><strong>Recuerda:</strong> prepararte ya puede ser suficiente por hoy. No hay pasos obligatorios.</div>
        <button className="text-button" onClick={() => go('focus')}>Prefiero empezar a concentrarme →</button>
      </section>}

      {page === 'focus' && <section className="page-content">
        <PageHeading eyebrow="TIEMPO PARA TI" title={timer ? timer.label : '¿Cuánto tiempo te gustaría dedicar?'} subtitle={timer ? 'Puedes pausar, extender o terminar cuando quieras.' : 'No hay una duración correcta. Elige la que te resulte amable.'} onBack={() => go('home')} />
        {!timer ? <div className="timer-setup">
          <div className="duration-grid">{(slowDay ? [5, 10, 15] : durationOptions).map(n => <button className={'duration-option ' + (duration === n ? 'selected' : '')} key={n} onClick={() => setDuration(n)}><strong>{n}</strong><small>min</small></button>)}</div>
          <div className="custom-duration"><label htmlFor="custom-minutes">O elige otro tiempo</label><div><input id="custom-minutes" type="number" min="1" max="240" value={customDuration} onChange={e => setCustomDuration(e.target.value)} /><span>minutos</span></div><button className="text-button" onClick={() => setDuration(Math.max(1, Math.min(240, Number(customDuration) || 1)))}>Usar este tiempo</button></div>
          <label className="field-label" htmlFor="activity">¿Qué vas a hacer? (opcional)</label><input id="activity" className="text-input" value={activity} onChange={e => setActivity(e.target.value)} placeholder="Por ejemplo: leer, estudiar, dibujar..." />
          <button className="btn primary full start-button" onClick={() => startTimer(duration, activity.trim() || 'Tiempo para mí', 'concentración')}>Comenzar {duration} minutos</button>
          <button className="btn secondary full" onClick={() => startTimer(0, activity.trim() || 'Tiempo sin límite', 'sin límite')}>Sin temporizador</button>
        </div> : <div className="timer-card">
          <div className="timer-orbit"><div className="timer-inner"><span>{timer.duration === 0 ? '∞' : formatTime(remaining)}</span><small>{timer.pausedAt !== null ? 'En pausa' : timer.duration === 0 ? 'A tu ritmo' : 'TIEMPO RESTANTE'}</small></div></div>
          <p className="timer-caption">{timer.label}</p>
          <div className="timer-controls"><button className="btn secondary" onClick={pauseTimer}>{timer.pausedAt !== null ? 'Continuar' : 'Pausar'}</button><button className="btn primary" onClick={() => finishTimer(false)}>Terminar</button></div>
          <div className="timer-extras"><button className="text-button" onClick={() => extendTimer(5)}>＋ 5 minutos</button><button className="text-button" onClick={() => extendTimer(10)}>＋ 10 minutos</button><button className="text-button" onClick={() => finishTimer(true)}>Cancelar sesión</button></div>
          <p className="micro center">Terminar antes también está bien. El tiempo que te diste ya cuenta.</p>
        </div>}
        {showBreak && <div className="modal-backdrop"><div className="dialog"><span className="dialog-spark">✦</span><h2>¡Bien hecho!</h2><p>Terminó el tiempo que habíamos elegido. ¿Cuál es el siguiente paso?</p><div className="dialog-actions"><button className="btn primary" onClick={() => { setShowBreak(false); startTimer(5, 'Descanso', 'descanso') }}>Descanso</button><button className="btn secondary" onClick={() => { setShowBreak(false); go('focus') }}>Seguir concentrado</button><button className="btn quiet" onClick={() => { setShowBreak(false); go('home') }}>Por ahora es suficiente</button></div></div></div>}
        {showMood && <div className="modal-backdrop"><div className="dialog"><h2>¿Cómo te sientes?</h2><p>No hay respuestas buenas o malas.</p><div className="mood-grid">{['Muy bien','Bien','Cansado','Frustrado'].map(m => <button className="mood-button" key={m} onClick={() => { setSessions(old => old.map((s,i) => i === old.length - 1 ? {...s, mood:m} : s)); setShowMood(false); go('home') }}>{m}</button>)}</div><button className="text-button" onClick={() => { setShowMood(false); go('home') }}>Prefiero no responder</button></div></div>}
      </section>}

      {page === 'routines' && <section className="page-content">
        <PageHeading eyebrow="A TU MANERA" title="Mis rutinas" subtitle="Pequeñas listas para actividades que quieras preparar o realizar." onBack={() => go('home')} />
        <button className="btn primary full" onClick={() => openEditor()}>＋ Crear una rutina</button>
        <div className="routine-list">{routines.map(r => <article className="routine-card" key={r.id}><div><strong>{r.name}</strong><small>{r.items.length} pasos · {r.minutes} min sugeridos</small></div><div className="routine-actions"><button className="btn small secondary" onClick={() => openEditor(r)}>Editar</button><button className="btn small primary" onClick={() => chooseRoutine(r)}>Abrir</button></div></article>)}</div>
        {editorOpen ? <div className="modal-backdrop"><div className="dialog editor-dialog"><button className="dialog-close" onClick={() => { setEditing(null); setEditorOpen(false); setRoutineName('') }}>×</button><h2>{editing ? 'Editar rutina' : 'Crear rutina'}</h2><label className="field-label">Nombre</label><input className="text-input" value={routineName} onChange={e => setRoutineName(e.target.value)} placeholder="Ej. Preparar mi taller" /><label className="field-label">Actividades (una por línea)</label><textarea className="text-area" rows={6} value={routineItems} onChange={e => setRoutineItems(e.target.value)} placeholder={'Preparar materiales\nOrdenar la mesa\nTener agua cerca'} /><label className="field-label">Tiempo sugerido en minutos</label><input className="text-input" type="number" min="1" max="240" value={routineMinutes} onChange={e => setRoutineMinutes(e.target.value)} /><div className="dialog-actions"><button className="btn secondary" onClick={() => { setEditing(null); setEditorOpen(false); setRoutineName('') }}>Cancelar</button><button className="btn primary" disabled={!routineName.trim() || !routineItems.trim()} onClick={saveRoutine}>Guardar rutina</button></div></div></div> : null}
        <button className="text-button" onClick={() => { setRoutines(defaults); setNotice('Restauramos las rutinas originales.') }}>Restaurar rutinas originales</button>
      </section>}

      {page === 'progress' && <section className="page-content">
        <PageHeading eyebrow="SIN JUICIOS" title="Mi progreso" subtitle="Un registro de lo que has hecho, también fuera de Arkana Focus." onBack={() => go('home')} />
        <div className="stats-grid"><div className="stat-card"><strong>{totalMinutes}</strong><span>minutos registrados</span></div><div className="stat-card"><strong>{sessions.length}</strong><span>actividades registradas</span></div></div>
        <div className="week-card"><div><span className="eyebrow">ÚLTIMOS 7 DÍAS</span><h2>{weekMinutes} minutos</h2><p>{weekSessions.length} registros. Cada uno representa tiempo que decidiste dedicar.</p></div><div className="week-symbol">☀</div></div>
        <div className="section-heading"><h2>Actividad reciente</h2><button className="text-button" onClick={() => { setRegisterOpen(true); setRegisterType('activity') }}>＋ Registrar</button></div>
        {sessions.length === 0 ? <div className="empty-state"><span>✧</span><strong>Aquí aparecerá tu actividad</strong><p>Puedes registrar algo incluso si no usaste un temporizador.</p><button className="btn secondary" onClick={() => { setRegisterOpen(true); setRegisterType('activity') }}>Registrar algo que hice</button></div> : <div className="history-list">{[...sessions].reverse().slice(0,12).map(s => <div className="history-row" key={s.id}><span className="history-dot" /><div><strong>{s.label}</strong><small>{new Date(s.endedAt).toLocaleDateString('es-MX', { day:'numeric', month:'short' })} · {s.kind}{s.mood ? ' · ' + s.mood : ''}</small></div><b>{s.seconds ? Math.round(s.seconds/60) + ' min' : 'Hecho'}</b><button className="delete-button" aria-label="Eliminar registro" onClick={() => setSessions(old => old.filter(x => x.id !== s.id))}>×</button></div>)}</div>}
        <p className="micro">Los registros se guardan en este dispositivo. Puedes corregirlos eliminándolos.</p>
        <div className="report-setting"><strong>Informes de actividad</strong><p>Solo cuando tú quieras consultarlos. No enviaremos recordatorios.</p><select value={reportPreference} onChange={e => setReportPreference(e.target.value as typeof reportPreference)}><option value="none">No mostrar informes</option><option value="weekly">Resumen semanal</option><option value="monthly">Resumen mensual</option></select></div>
      </section>}

      {page === 'settings' && <section className="page-content">
        <PageHeading eyebrow="TU ESPACIO" title="Configuración" subtitle="Ajusta Arkana Focus para que se sienta cómodo." onBack={() => go('home')} />
        <div className="settings-group"><h2>Compañero</h2><PetPicker selected={pet} onSelect={setPet} compact /></div>
        <div className="settings-group"><h2>Cómo se siente</h2><SettingRow title="Mensajes de la mascota" description="Mensajes breves cuando ocurre algo importante." value={petMessages} onChange={setPetMessages} /><SettingRow title="Sonidos" description="Desactivados por defecto." value={soundEnabled} onChange={setSoundEnabled} /></div>
        <div className="settings-group"><h2>Accesibilidad</h2><SettingRow title="Texto más grande" description="Aumentar el tamaño de lectura." value={largeText} onChange={setLargeText} /><SettingRow title="Contraste reforzado" description="Mayor contraste entre texto y fondo." value={highContrast} onChange={setHighContrast} /></div>
        <div className="settings-group"><h2>Notificaciones</h2><p className="muted">Solo se usará un aviso cuando termine un temporizador. No enviamos recordatorios ni avisos de actividad.</p><button className="btn secondary" onClick={enableNotifications}>{notificationEnabled ? 'Aviso de temporizador activado' : 'Activar aviso al terminar'}</button></div>
        <div className="settings-group"><h2>Privacidad</h2><p className="muted">Tus rutinas, preferencias y registros se guardan localmente en este dispositivo. No necesitas crear una cuenta.</p><button className="text-button danger-text" onClick={() => { if (window.confirm('¿Quieres borrar todos los datos guardados en este dispositivo? Esta acción no se puede deshacer.')) { localStorage.clear(); window.location.reload() } }}>Borrar todos mis datos</button></div>
        <div className="settings-group"><h2>Primera visita</h2><button className="text-button" onClick={() => { setTutorial(true); setTutorialStep(0) }}>Volver a ver el recorrido</button></div>
      </section>}

      {registerOpen && <div className="modal-backdrop"><div className="dialog editor-dialog"><button className="dialog-close" onClick={() => setRegisterOpen(false)}>×</button><h2>Registrar algo que hice</h2><p>No necesitas haber usado el temporizador.</p><div className="segmented">{([{id:'activity',label:'Actividad'},{id:'time',label:'Tiempo'},{id:'task',label:'Tarea'}] as const).map(x => <button className={registerType === x.id ? 'active' : ''} key={x.id} onClick={() => setRegisterType(x.id)}>{x.label}</button>)}</div><label className="field-label">{registerType === 'task' ? '¿Qué terminaste?' : '¿Qué hiciste?'}</label><input className="text-input" value={registerLabel} onChange={e => setRegisterLabel(e.target.value)} placeholder="Ej. Limpié mi habitación" />{registerType === 'time' && <><label className="field-label">Tiempo aproximado en minutos</label><input className="text-input" type="number" min="1" value={registerMinutes} onChange={e => setRegisterMinutes(e.target.value)} /></>}<div className="dialog-actions"><button className="btn secondary" onClick={() => setRegisterOpen(false)}>Cancelar</button><button className="btn primary" disabled={!registerLabel.trim()} onClick={registerActivity}>Guardar registro</button></div></div></div>}
      {tutorial && <div className="modal-backdrop"><div className="dialog tutorial-dialog"><span className="dialog-spark">✦</span><span className="eyebrow">UN RECORRIDO BREVE · {tutorialStep + 1} DE 4</span><h2>{['Tu espacio principal','Prepararnos también cuenta','Un rato de concentración','Tu progreso, a tu manera'][tutorialStep]}</h2><p>{['Desde aquí puedes empezar directamente o pedir ayuda para dar el primer paso.','Las rutinas son pequeñas sugerencias. Puedes cambiar, omitir o terminar cuando quieras.','Elige cuánto tiempo quieres dedicar. Pausa, extiende o termina sin penalizaciones.','Puedes registrar actividades aunque no hayas usado la app. Tus datos son privados y locales.'][tutorialStep]}</p><div className="tutorial-dots">{[0,1,2,3].map(n => <span className={n === tutorialStep ? 'current' : ''} key={n} />)}</div><div className="dialog-actions"><button className="btn quiet" onClick={() => setTutorial(false)}>Saltar</button><button className="btn primary" onClick={() => tutorialStep === 3 ? setTutorial(false) : setTutorialStep(s => s + 1)}>{tutorialStep === 3 ? 'Ir al inicio' : 'Siguiente'}</button></div></div></div>}
    </div>
  </main>
}

function Brand() { return <div className="brand"><span className="brand-mark">✦</span><span>ARKANA <b>FOCUS</b></span></div> }
function PetPicker({ selected, onSelect, compact = false }: { selected: Pet; onSelect: (pet: Pet) => void; compact?: boolean }) {
  return <div className={'pet-picker ' + (compact ? 'compact' : '')}>{(Object.keys(petInfo) as Pet[]).map(p => <button key={p} className={'pet-choice ' + (selected === p ? 'chosen' : '')} onClick={() => onSelect(p)} aria-pressed={selected === p}><PetBadge pet={p} /><strong>{petInfo[p].name}</strong><small>{p === 'cuervo' ? 'Curiosidad e ingenio' : p === 'gato' ? 'Calma e independencia' : 'Paciencia y tranquilidad'}</small></button>)}</div>
}
function PetBadge({ pet }: { pet: Pet }) { return <span className={'pet-placeholder ' + petInfo[pet].shape}>{petInfo[pet].name}</span> }
function PageHeading({ eyebrow, title, subtitle, onBack }: { eyebrow: string; title: string; subtitle: string; onBack: () => void }) { return <div className="page-heading"><button className="back-button" onClick={onBack}>← Inicio</button><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div> }
function SettingRow({ title, description, value, onChange }: { title: string; description: string; value: boolean; onChange: (value: boolean) => void }) { return <label className="setting-row"><span><strong>{title}</strong><small>{description}</small></span><input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} /></label> }

export default App
