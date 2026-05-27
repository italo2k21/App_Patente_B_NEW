type Translations = Record<string, { it: string; es: string }>;

export const T: Translations = {
  // Nav
  brand_title: { it: 'Patente B 2025', es: 'Patente B 2025' },
  brand_sub: { it: 'Simulatore Ufficiale MIT', es: 'Simulador Oficial MIT' },

  // Stats
  streak_day: { it: '{n} giorno', es: '{n} día' },
  streak_days: { it: '{n} giorni', es: '{n} días' },
  xp_count: { it: '{n} XP', es: '{n} XP' },
  hearts_count: { it: '{n}/{max}', es: '{n}/{max}' },

  // Hero
  hero_badge: { it: '✅ AGGIORNATO 2025 · D.Lgs. 285/1992', es: '✅ ACTUALIZADO 2025 · D.Lgs. 285/1992' },
  hero_title: { it: 'Quiz Patente B\nItalia 2025', es: 'Quiz Patente B\nItalia 2025' },
  hero_sub: {
    it: 'Simulazione ufficiale del Ministero dei Trasporti. Domande reali con spiegazioni e immagini.',
    es: 'Simulación oficial del Ministerio de Transportes. Preguntas reales con explicaciones e imágenes.',
  },
  hero_questions: { it: 'DOMANDE', es: 'PREGUNTAS' },
  hero_categories: { it: 'CATEGORIE', es: 'CATEGORÍAS' },
  hero_languages: { it: 'LINGUE', es: 'IDIOMAS' },
  hero_700plus: { it: '700+', es: '700+' },
  hero_13: { it: '13', es: '13' },
  hero_it_es: { it: 'IT/ES', es: 'IT/ES' },

  // Mascot
  mascot_greeting: { it: 'Ciao! Pronto per allenarti oggi? 🚗', es: '¡Hola! ¿Listo para entrenar hoy? 🚗' },
  mascot_good_job: { it: 'Ottimo lavoro! 🎉', es: '¡Buen trabajo! 🎉' },
  mascot_keep_going: { it: 'Continua così! 💪', es: '¡Sigue así! 💪' },
  mascot_encourage: { it: 'Dai, riprova! 🔄', es: '¡Vamos, inténtalo de nuevo! 🔄' },
  mascot_streak: {
    it: 'Continua così! Allenati ogni giorno per mantenere vivo il fuoco.',
    es: '¡Sigue así! Entrena cada día para mantener vivo el fuego.',
  },

  // Game modes
  sec_modes: { it: 'Modalità di gioco', es: 'Modos de juego' },
  mode_sim_title: { it: 'Simulazione Esame', es: 'Simulación Examen' },
  mode_sim_desc: { it: '30 domande casuali — 30 min — max 4 errori', es: '30 preguntas aleatorias — 30 min — máx 4 errores' },
  mode_study_title: { it: 'Modalità Studio', es: 'Modo Estudio' },
  mode_study_desc: { it: 'Studia per argomento con spiegazioni', es: 'Estudia por tema con explicaciones' },
  mode_thematic_title: { it: 'Quiz Tematico', es: 'Quiz Temático' },
  mode_thematic_desc: { it: 'Scegli una categoria specifica', es: 'Elige una categoría específica' },
  mode_saved_title: { it: 'Domande Salvate', es: 'Preguntas Guardadas' },
  mode_saved_desc: { it: 'Ripassa le domande marcate', es: 'Repasa las preguntas marcadas' },
  badge_official: { it: 'UFFICIALE', es: 'OFICIAL' },

  // Categories
  sec_categories: { it: 'Categorie rapide', es: 'Categorías rápidas' },

  // Progress
  sec_progress: { it: 'Il tuo progresso', es: 'Tu progreso' },
  prog_completed: { it: 'Quiz completati', es: 'Quizzes completados' },
  prog_accuracy: { it: 'Percentuale di successo', es: 'Porcentaje de éxito' },
  prog_accuracy_label: { it: 'accuratezza', es: 'precisión' },

  // Footer
  law_footer: {
    it: 'Codice della Strada D.Lgs. 285/1992 — Aggiornamento 2025\nMinistero delle Infrastrutture e dei Trasporti',
    es: 'Código de Circulación D.Lgs. 285/1992 — Actualización 2025\nMinisterio de Infraestructuras y Transportes',
  },

  // Quiz screen
  quiz_back: { it: 'Indietro', es: 'Atrás' },
  quiz_mode_sim: { it: 'Simulazione', es: 'Simulación' },
  quiz_mode_study: { it: 'Studio', es: 'Estudio' },
  quiz_mode_thematic: { it: 'Tematico', es: 'Temático' },
  quiz_mode_saved: { it: 'Salvate', es: 'Guardadas' },
  quiz_question: { it: '{n} / {total}', es: '{n} / {total}' },
  quiz_errors: { it: '❌ {n}/4', es: '❌ {n}/4' },
  quiz_check: { it: 'Controlla', es: 'Comprobar' },
  quiz_next: { it: 'Avanti', es: 'Siguiente' },
  quiz_finish: { it: 'Fine', es: 'Finalizar' },
  quiz_save: { it: 'Salva domanda', es: 'Guardar pregunta' },

  // Feedback
  feedback_correct: { it: 'Corretto! 🎉', es: '¡Correcto! 🎉' },
  feedback_wrong: { it: 'Sbagliato! 😅', es: '¡Incorrecto! 😅' },
  feedback_law: { it: 'Riferimento: {law}', es: 'Referencia: {law}' },
  feedback_xp: { it: '+{n} XP', es: '+{n} XP' },

  // Results
  result_pass: { it: 'PROMOSSO ✓', es: 'APROBADO ✓' },
  result_fail: { it: 'BOCCIATO ✗', es: 'REPROBADO ✗' },
  result_correct: { it: 'Corrette', es: 'Correctas' },
  result_errors: { it: 'Errori', es: 'Errores' },
  result_time: { it: 'Tempo', es: 'Tiempo' },
  result_sub_pass: { it: 'Hai superato la simulazione d\'esame!', es: '¡Has superado la simulación de examen!' },
  result_sub_fail: { it: 'Non hai superato la simulazione. Riprova!', es: 'No has superado la simulación. ¡Inténtalo de nuevo!' },
  result_questions: { it: 'Riepilogo domande', es: 'Resumen de preguntas' },
  result_new_quiz: { it: 'Nuovo Quiz', es: 'Nuevo Quiz' },
  result_review: { it: 'Rivedi Errori', es: 'Revisar Errores' },
  result_home: { it: 'Home', es: 'Inicio' },

  // Settings
  settings_title: { it: 'Impostazioni', es: 'Configuración' },
  settings_timer: { it: 'Timer', es: 'Temporizador' },
  settings_timer_desc: { it: 'Mostra il countdown durante il quiz', es: 'Mostrar cuenta atrás durante el quiz' },
  settings_explanations: { it: 'Spiegazioni', es: 'Explicaciones' },
  settings_explanations_desc: { it: 'Mostra spiegazioni dopo ogni risposta', es: 'Mostrar explicaciones tras cada respuesta' },
  settings_vibration: { it: 'Vibrazione', es: 'Vibración' },
  settings_vibration_desc: { it: 'Vibra per risposte corrette/sbagliate', es: 'Vibrar para respuestas correctas/incorrectas' },
  settings_shuffle: { it: 'Mescola', es: 'Aleatorizar' },
  settings_shuffle_desc: { it: 'Mescola l\'ordine delle domande', es: 'Aleatorizar el orden de las preguntas' },
  settings_reset: { it: 'Resetta Progresso', es: 'Resetear Progreso' },
  settings_reset_confirm: { it: 'Sei sicuro? Tutto il progresso sarà perso.', es: '¿Estás seguro? Todo el progreso se perderá.' },

  // Game Over
  gameover_title: { it: 'Vite Esaurite!', es: '¡Vidas Agotadas!' },
  gameover_sub: { it: 'Hai perso tutte le vite. Allenati e riprova!', es: 'Has perdido todas las vidas. ¡Entrena e inténtalo de nuevo!' },
  gameover_practice: { it: 'Pratica (+1 ❤️)', es: 'Práctica (+1 ❤️)' },
  gameover_retry: { it: 'Riprova', es: 'Reintentar' },
  gameover_home: { it: 'Home', es: 'Inicio' },

  // Dialog
  exit_title: { it: 'Vuoi uscire?', es: '¿Quieres salir?' },
  exit_sub: { it: 'Il progresso del quiz attuale sarà perso.', es: 'El progreso del quiz actual se perderá.' },
  exit_confirm: { it: 'Esci', es: 'Salir' },
  exit_cancel: { it: 'Annulla', es: 'Cancelar' },

  // Study
  study_title: { it: 'Modalità Studio', es: 'Modo Estudio' },
  study_select: { it: 'Scegli un argomento', es: 'Elige un tema' },

  // Vocab panels
  vocab_es: { it: '🇪🇸 Español', es: '🇪🇸 Español' },
  vocab_it: { it: '🇮🇹 Italiano', es: '🇮🇹 Italiano' },
  vocab_hint_es: { it: 'Las palabras clave de la pregunta aparecerán aquí 📖', es: 'Las palabras clave de la pregunta aparecerán aquí 📖' },
  vocab_hint_it: { it: 'Le parole chiave della domanda appariranno qui 📖', es: 'Las palabras clave de la pregunta aparecerán aquí 📖' },

  // Dictionary
  dict_title: { it: 'Dizionario Segnali', es: 'Diccionario de Señales' },
  dict_subtitle: { it: 'Impara i segnali stradali e il loro significato', es: 'Aprende las señales de tráfico y su significado' },
  dict_search: { it: 'Cerca un segnale...', es: 'Buscar una señal...' },
  dict_all: { it: 'Tutti', es: 'Todos' },
  dict_pericolo: { it: 'Pericolo', es: 'Peligro' },
  dict_precedenza: { it: 'Precedenza', es: 'Prioridad' },
  dict_divieto: { it: 'Divieto', es: 'Prohibición' },
  dict_obbligo: { it: 'Obbligo', es: 'Obligación' },
  dict_indicazione: { it: 'Indicazione', es: 'Indicación' },
  dict_temporaneo: { it: 'Temporaneo', es: 'Temporal' },
  dict_complementare: { it: 'Complementare', es: 'Complementaria' },
  dict_pannello: { it: 'Pannello Integrativo', es: 'Panel Integrativo' },
  dict_semaforo: { it: 'Semafori', es: 'Semáforos' },
  dict_orizzontale: { it: 'Segnaletica Orizzontale', es: 'Señalización Horizontal' },
  dict_signs_count: { it: '{n} segnali', es: '{n} señales' },
  dict_description: { it: 'Descrizione', es: 'Descripción' },
  dict_shape: { it: 'Forma', es: 'Forma' },
  dict_colors: { it: 'Colori', es: 'Colores' },
  dict_category: { it: 'Categoria', es: 'Categoría' },
  dict_page: { it: 'Pagina', es: 'Página' },
  dict_no_results: { it: 'Nessun segnale trovato', es: 'Ninguna señal encontrada' },
  dict_no_results_desc: { it: 'Prova con un altro termine di ricerca', es: 'Prueba con otro término de búsqueda' },
  dict_learn: { it: 'Impara i Segnali', es: 'Aprende las Señales' },
  dict_learn_desc: { it: 'Studia le immagini e il significato dei segnali stradali', es: 'Estudia las imágenes y el significado de las señales de tráfico' },
  dict_flashcard: { it: 'Modalità Flashcard', es: 'Modo Flashcard' },
  dict_flashcard_desc: { it: 'Indovina il significato del segnale', es: 'Adivina el significado de la señal' },
  dict_flip: { it: 'Tocca per girare', es: 'Toca para voltear' },
  dict_known: { it: 'Lo so', es: 'Lo sé' },
  dict_studying: { it: 'Sto studiando', es: 'Estoy estudiando' },
  dict_progress: { it: '{known} di {total} imparati', es: '{known} de {total} aprendidos' },

  // Sign Quiz Mode
  dict_quiz_mode: { it: 'Quiz Segnali', es: 'Quiz de Señales' },
  dict_quiz_mode_desc: { it: 'Indovina il significato del segnale tra 4 opzioni', es: 'Adivina el significado de la señal entre 4 opciones' },
  dict_quiz_start: { it: 'Inizia Quiz', es: 'Iniciar Quiz' },
  dict_quiz_question: { it: 'Quale è il significato di questo segnale?', es: '¿Cuál es el significado de esta señal?' },
  dict_quiz_correct: { it: 'Corretto! 🎉', es: '¡Correcto! 🎉' },
  dict_quiz_wrong: { it: 'Sbagliato 😅', es: 'Incorrecto 😅' },
  dict_quiz_answer_was: { it: 'La risposta corretta era:', es: 'La respuesta correcta era:' },
  dict_quiz_next: { it: 'Avanti', es: 'Siguiente' },
  dict_quiz_results: { it: 'Risultati Quiz', es: 'Resultados del Quiz' },
  dict_quiz_score: { it: 'Hai ottenuto {n}/{total}!', es: '¡Obtuviste {n}/{total}!' },
  dict_quiz_xp_earned: { it: '+{n} XP guadagnati!', es: '¡+{n} XP ganados!' },
  dict_quiz_retry: { it: 'Riprova', es: 'Reintentar' },
  dict_quiz_back_dict: { it: 'Torna al Dizionario', es: 'Volver al Diccionario' },
  dict_quiz_of: { it: '{n} di {total}', es: '{n} de {total}' },

  // Learning Progress
  dict_learned_progress: { it: 'Progresso apprendimento', es: 'Progreso de aprendizaje' },
  dict_learned_pct: { it: '{pct}% imparati', es: '{pct}% aprendidos' },
  dict_sign_learned: { it: 'Imparato ✓', es: 'Aprendido ✓' },
  dict_sign_not_learned: { it: 'Da imparare', es: 'Por aprender' },
  dict_mark_learned: { it: 'Segna come imparato', es: 'Marcar como aprendido' },

  // Spanish descriptions toggle
  dict_show_spanish: { it: 'Mostrar en Español', es: 'Mostrar en Español' },
  dict_show_italian: { it: 'Mostra in Italiano', es: 'Mostrar en Italiano' },
  dict_description_es: { it: 'Descrizione (ES)', es: 'Descripción (ES)' },
  dict_description_it: { it: 'Descrizione (IT)', es: 'Descripción (IT)' },

  // Enhanced Dictionary UI
  dict_grid_view: { it: 'Griglia', es: 'Cuadrícula' },
  dict_card_view: { it: 'Flashcard', es: 'Flashcard' },
  dict_quiz_view: { it: 'Quiz', es: 'Quiz' },
  dict_close: { it: 'Chiudi', es: 'Cerrar' },
  dict_total_signs: { it: '{n} segnali totali', es: '{n} señales totales' },

  // Home - Continue section
  home_continue: { it: 'Continua da dove sei rimasto', es: 'Continúa donde te quedaste' },
  home_continue_desc: { it: 'Hai già iniziato ad allenarti. Riprendi!', es: 'Ya empezaste a entrenar. ¡Continúa!' },
  home_signs_learned: { it: 'Segnali imparati', es: 'Señales aprendidas' },
  home_sign_quiz_score: { it: 'Miglior punteggio Quiz Segnali', es: 'Mejor puntuación Quiz Señales' },

  // Dark mode
  mode_night: { it: 'Modo Notturno', es: 'Modo Nocturno' },
  mode_day: { it: 'Modo Giorno', es: 'Modo Día' },

  // Misc
  loading: { it: 'Caricamento...', es: 'Cargando...' },
  no_saved: { it: 'Nessuna domanda salvata', es: 'Ninguna pregunta guardada' },
  no_saved_desc: { it: 'Segna le domande durante il quiz per ripassarle qui', es: 'Marca las preguntas durante el quiz para repasarlas aquí' },

  // Auth
  auth_login: { it: 'Accedi', es: 'Iniciar sesión' },
  auth_register: { it: 'Registrati', es: 'Registrarse' },
  auth_username: { it: 'Nome utente', es: 'Nombre de usuario' },
  auth_password: { it: 'Password', es: 'Contraseña' },
  auth_confirm_password: { it: 'Conferma password', es: 'Confirmar contraseña' },
  auth_email: { it: 'Email (opzionale)', es: 'Email (opcional)' },
  auth_display_name: { it: 'Nome visualizzato (opzionale)', es: 'Nombre para mostrar (opcional)' },
  auth_login_btn: { it: 'Accedi', es: 'Iniciar sesión' },
  auth_register_btn: { it: 'Registrati', es: 'Registrarse' },
  auth_no_account: { it: 'Non hai un account?', es: '¿No tienes cuenta?' },
  auth_has_account: { it: 'Hai già un account?', es: '¿Ya tienes cuenta?' },
  auth_guest: { it: 'Continua senza registrazione', es: 'Continuar sin registro' },
  auth_guest_desc: { it: 'Il tuo progresso sarà salvato solo localmente', es: 'Tu progreso se guardará solo localmente' },
  auth_welcome: { it: 'Bentornato!', es: '¡Bienvenido!' },
  auth_welcome_new: { it: 'Crea il tuo account', es: 'Crea tu cuenta' },
  auth_subtitle: { it: 'Accedi per salvare il tuo progresso nel cloud', es: 'Inicia sesión para guardar tu progreso en la nube' },
  auth_register_subtitle: { it: 'Registrati per sincronizzare i tuoi dati', es: 'Regístrate para sincronizar tus datos' },
  auth_password_mismatch: { it: 'Le password non corrispondono', es: 'Las contraseñas no coinciden' },
  auth_invalid_credentials: { it: 'Credenziali non valide', es: 'Credenciales no válidas' },
  auth_username_short: { it: 'Il nome utente deve avere almeno 3 caratteri', es: 'El nombre de usuario debe tener al menos 3 caracteres' },
  auth_password_short: { it: 'La password deve avere almeno 6 caratteri', es: 'La contraseña debe tener al menos 6 caracteres' },
  auth_username_taken: { it: 'Nome utente già in uso', es: 'Nombre de usuario ya en uso' },
  auth_logging_in: { it: 'Accesso in corso...', es: 'Iniciando sesión...' },
  auth_registering: { it: 'Registrazione in corso...', es: 'Registrándose...' },
  auth_or: { it: 'oppure', es: 'o' },

  // Profile
  profile_title: { it: 'Profilo', es: 'Perfil' },
  profile_member_since: { it: 'Membro da', es: 'Miembro desde' },
  profile_total_xp: { it: 'XP Totali', es: 'XP Totales' },
  profile_streak: { it: 'Serie attuale', es: 'Racha actual' },
  profile_pass_rate: { it: 'Tasso di superamento', es: 'Tasa de aprobación' },
  profile_signs_learned: { it: 'Segnali imparati', es: 'Señales aprendidas' },
  profile_quizzes_completed: { it: 'Quiz completati', es: 'Quizzes completados' },
  profile_exam_readiness: { it: 'Prontezza esame', es: 'Preparación para el examen' },
  profile_recent_quizzes: { it: 'Quiz recenti', es: 'Quizzes recientes' },
  profile_logout: { it: 'Esci', es: 'Cerrar sesión' },
  profile_edit_name: { it: 'Modifica nome', es: 'Editar nombre' },
  profile_save_name: { it: 'Salva', es: 'Guardar' },
  profile_cancel: { it: 'Annulla', es: 'Cancelar' },
  profile_mode_exam: { it: 'Esame', es: 'Examen' },
  profile_mode_practice: { it: 'Pratica', es: 'Práctica' },
  profile_mode_study: { it: 'Studio', es: 'Estudio' },
  profile_passed: { it: 'Superato', es: 'Aprobado' },
  profile_failed: { it: 'Non superato', es: 'No aprobado' },
  profile_no_history: { it: 'Nessun quiz completato ancora', es: 'Ningún quiz completado aún' },
  profile_days_ago: { it: '{n} giorni fa', es: 'Hace {n} días' },
  profile_today: { it: 'Oggi', es: 'Hoy' },
  profile_yesterday: { it: 'Ieri', es: 'Ayer' },

  // Home auth
  home_welcome: { it: 'Ciao, {name}! 👋', es: '¡Hola, {name}! 👋' },
  home_register_prompt: { it: 'Registrate per salvare il tuo progresso nel cloud ☁️', es: 'Regístrate para guardar tu progreso en la nube ☁️' },
  home_register_btn: { it: 'Accedi / Registrati', es: 'Iniciar sesión / Registrarse' },
  home_profile: { it: 'Profilo', es: 'Perfil' },

  // Settings auth
  settings_logout: { it: 'Esci dall\'account', es: 'Cerrar sesión' },
  settings_login: { it: 'Accedi', es: 'Iniciar sesión' },
  settings_logout_confirm: { it: 'Vuoi uscire dal tuo account?', es: '¿Quieres cerrar tu sesión?' },

  // Tour Guide
  tour_btn_title: { it: 'Guida Interattiva', es: 'Guía Interactiva' },
  tour_welcome_title: { it: '🧭 Benvenuto nella Guida!', es: '🧭 ¡Bienvenido a la Guía!' },
  tour_welcome_desc: { it: 'Ti guideremo attraverso tutte le funzionalità dell\'app. Scoprirai come cambiare lingua, usare i diversi modi di studio e molto altro!', es: 'Te guiaremos por todas las funciones de la app. ¡Descubrirás cómo cambiar idioma, usar los diferentes modos de estudio y mucho más!' },
  tour_complete_title: { it: '🎉 Tour Completato!', es: '🎉 ¡Tour Completado!' },
  tour_complete_desc: { it: 'Ora conosci tutte le funzionalità! Inizia con una Simulazione Esame per testare le tue conoscenze. Buono studio!', es: '¡Ahora conoces todas las funciones! Comienza con una Simulación de Examen para probar tus conocimientos. ¡Buen estudio!' },
};
