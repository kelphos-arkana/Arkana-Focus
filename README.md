# Arkana Focus

Un compañero de enfoque amable, flexible y sin presión.

## Filosofía
- Sin anuncios, suscripciones esenciales, rachas, puntuaciones ni castigos.
- La persona puede pausar, cancelar u omitir cualquier paso.
- La mascota acompaña, nunca exige cuidados ni reciprocidad.
- Los datos se guardan localmente; no se requiere cuenta.
- Los avisos externos se limitan al fin de un temporizador y requieren permiso.

## Funciones de esta versión
- Onboarding y elección de cuervo, gato o capibara (placeholders geométricos).
- Inicio con acceso a concentración, preparación, rutinas y progreso.
- Tres rutinas de preparación editables/restaurables.
- Temporizadores con pausa, extensión, finalización anticipada y opción sin límite.
- Rutinas personalizadas con listas editables.
- Registro manual de actividad, tiempo o tareas sin usar temporizador.
- Resumen de actividad sin puntuaciones ni rachas.
- Modo «Hoy vamos despacio».
- Ajustes de accesibilidad básicos y privacidad local.
- Base PWA y caché offline.

## Desarrollo
- Node.js 20+
- npm install
- npm run dev
- npm run build
- npm run preview

## Notas técnicas
El temporizador se calcula con marcas de tiempo y no depende de contar ticks. Si el navegador suspende la aplicación, el tiempo se recalcula al volver. Las notificaciones del navegador no garantizan ejecución puntual cuando la PWA está cerrada; para una notificación fiable en Android será necesario validar una solución nativa o un servicio compatible en una fase posterior.
