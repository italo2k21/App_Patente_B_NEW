export const CATS = [
  { id: 'precedenza', it: 'Precedenza', es: 'Prioridad', icon: '➡️' },
  { id: 'segnali_obbligo', it: 'Segnali di obbligo', es: 'Señales de obligación', icon: '🔵' },
  { id: 'segnali_divieto', it: 'Segnali di divieto', es: 'Señales de prohibición', icon: '🚫' },
  { id: 'segnali_pericolo', it: 'Segnali di pericolo', es: 'Señales de peligro', icon: '⚠️' },
  { id: 'velocita', it: 'Velocità', es: 'Velocidad', icon: '⚡' },
  { id: 'sorpasso', it: 'Sorpasso', es: 'Adelantamiento', icon: '🏎️' },
  { id: 'segnaletica_orizz', it: 'Segnaletica orizzontale', es: 'Señalización horizontal', icon: '🛣️' },
  { id: 'semafori', it: 'Semafori', es: 'Semáforos', icon: '🚦' },
  { id: 'comportamento', it: 'Comportamento alla guida', es: 'Comportamiento al volante', icon: '🙋' },
  { id: 'veicolo', it: 'Veicolo e manutenzione', es: 'Vehículo y mantenimiento', icon: '🔧' },
  { id: 'sicurezza', it: 'Sicurezza stradale', es: 'Seguridad vial', icon: '🛡️' },
  { id: 'norme_speciali', it: 'Norme speciali', es: 'Normas especiales', icon: '⚖️' },
  { id: 'incidenti', it: 'Incidenti e soccorso', es: 'Accidentes y socorro', icon: '🚑' },
] as const;

export type CatId = (typeof CATS)[number]['id'];
