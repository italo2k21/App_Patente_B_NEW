export const CATS = [
  { id: 'veicoli', it: 'I Veicoli', es: 'Los Vehículos', icon: '🚗' },
  { id: 'strada', it: 'La Strada', es: 'La Calle', icon: '🛣️' },
  { id: 'segnaletica', it: 'Segnaletica Stradale', es: 'Señalización Vial', icon: '🚸' },
  { id: 'equipaggiamento', it: 'Equipaggiamento', es: 'Equipamiento', icon: '💡' },
  { id: 'norme_comportamento', it: 'Norme di Comportamento', es: 'Normas de Comportamiento', icon: '📋' },
  { id: 'documenti', it: 'Documenti', es: 'Documentos', icon: '📄' },
  { id: 'incidenti', it: 'Incidenti e Assicurazione', es: 'Accidentes y Seguros', icon: '⚠️' },
  { id: 'primo_soccorso', it: 'Primo Soccorso', es: 'Primeros Auxilios', icon: '🚑' },
  { id: 'sicurezza_inquinamento', it: 'Sicurezza e Inquinamento', es: 'Seguridad y Contaminación', icon: '🛡️' },
  { id: 'veicolo_motore', it: 'Il Veicolo a Motore', es: 'El Vehículo a Motor', icon: '🔧' },
] as const;

export type CatId = (typeof CATS)[number]['id'];
