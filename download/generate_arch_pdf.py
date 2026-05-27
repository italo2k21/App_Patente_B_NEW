#!/usr/bin/env python3
"""Generate Architecture & Structure PDF for Quiz Patente B project."""

import os, sys, hashlib
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch, cm
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.lib import colors
from reportlab.lib.utils import simpleSplit
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, CondPageBreak, KeepTogether, HRFlowable
)
from reportlab.platypus.tableofcontents import TableOfContents
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily

# ━━ Color Palette (auto-generated) ━━
ACCENT       = colors.HexColor('#4b29b0')
TEXT_PRIMARY  = colors.HexColor('#242321')
TEXT_MUTED    = colors.HexColor('#7d7871')
BG_SURFACE   = colors.HexColor('#e2ded8')
BG_PAGE      = colors.HexColor('#f4f2f0')
TABLE_HEADER_COLOR = ACCENT
TABLE_HEADER_TEXT  = colors.white
TABLE_ROW_EVEN     = colors.white
TABLE_ROW_ODD      = BG_SURFACE

# ━━ Font Registration ━━
pdfmetrics.registerFont(TTFont('NotoSerifSC', '/usr/share/fonts/truetype/noto-serif-sc/NotoSerifSC-Regular.ttf'))
pdfmetrics.registerFont(TTFont('NotoSerifSC-Bold', '/usr/share/fonts/truetype/noto-serif-sc/NotoSerifSC-Bold.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuSans', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuSans-Bold', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuSerif', '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuSerif-Bold', '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuMono', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))
pdfmetrics.registerFont(TTFont('SarasaMonoSC', '/usr/share/fonts/truetype/chinese/SarasaMonoSC-Regular.ttf'))
pdfmetrics.registerFont(TTFont('SarasaMonoSC-Bold', '/usr/share/fonts/truetype/chinese/SarasaMonoSC-Bold.ttf'))

registerFontFamily('NotoSerifSC', normal='NotoSerifSC', bold='NotoSerifSC-Bold')
registerFontFamily('DejaVuSans', normal='DejaVuSans', bold='DejaVuSans-Bold')
registerFontFamily('DejaVuSerif', normal='DejaVuSerif', bold='DejaVuSerif-Bold')
registerFontFamily('SarasaMonoSC', normal='SarasaMonoSC', bold='SarasaMonoSC-Bold')

# ━━ Styles ━━
styles = {}
styles['title'] = ParagraphStyle(
    name='Title', fontName='DejaVuSerif', fontSize=22, leading=28,
    textColor=ACCENT, alignment=TA_LEFT, spaceBefore=6, spaceAfter=12
)
styles['h1'] = ParagraphStyle(
    name='H1', fontName='DejaVuSerif', fontSize=18, leading=24,
    textColor=ACCENT, alignment=TA_LEFT, spaceBefore=18, spaceAfter=10
)
styles['h2'] = ParagraphStyle(
    name='H2', fontName='DejaVuSerif', fontSize=14, leading=20,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT, spaceBefore=14, spaceAfter=8
)
styles['h3'] = ParagraphStyle(
    name='H3', fontName='DejaVuSerif', fontSize=12, leading=17,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT, spaceBefore=10, spaceAfter=6
)
styles['body'] = ParagraphStyle(
    name='Body', fontName='DejaVuSerif', fontSize=10.5, leading=17,
    textColor=TEXT_PRIMARY, alignment=TA_JUSTIFY, spaceBefore=0, spaceAfter=6,
    firstLineIndent=0
)
styles['body_indent'] = ParagraphStyle(
    name='BodyIndent', fontName='DejaVuSerif', fontSize=10.5, leading=17,
    textColor=TEXT_PRIMARY, alignment=TA_JUSTIFY, spaceBefore=0, spaceAfter=6,
    leftIndent=18
)
styles['code'] = ParagraphStyle(
    name='Code', fontName='DejaVuSans', fontSize=8.5, leading=13,
    textColor=colors.HexColor('#1a1a2e'), alignment=TA_LEFT, spaceBefore=0, spaceAfter=4,
    leftIndent=12, backColor=colors.HexColor('#f5f3f0')
)
styles['code_block'] = ParagraphStyle(
    name='CodeBlock', fontName='DejaVuSans', fontSize=8, leading=12,
    textColor=colors.HexColor('#2d2d2d'), alignment=TA_LEFT, spaceBefore=4, spaceAfter=4,
    leftIndent=14, backColor=colors.HexColor('#f5f3f0'), borderPadding=6
)
styles['muted'] = ParagraphStyle(
    name='Muted', fontName='DejaVuSerif', fontSize=9, leading=14,
    textColor=TEXT_MUTED, alignment=TA_LEFT, spaceBefore=0, spaceAfter=4
)
styles['table_header'] = ParagraphStyle(
    name='TableHeader', fontName='DejaVuSerif', fontSize=10,
    textColor=colors.white, alignment=TA_CENTER
)
styles['table_cell'] = ParagraphStyle(
    name='TableCell', fontName='DejaVuSerif', fontSize=9.5, leading=14,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT
)
styles['table_cell_center'] = ParagraphStyle(
    name='TableCellCenter', fontName='DejaVuSerif', fontSize=9.5, leading=14,
    textColor=TEXT_PRIMARY, alignment=TA_CENTER
)
styles['toc_h1'] = ParagraphStyle(
    name='TOCH1', fontName='DejaVuSerif', fontSize=13, leading=20,
    leftIndent=20, textColor=TEXT_PRIMARY
)
styles['toc_h2'] = ParagraphStyle(
    name='TOCH2', fontName='DejaVuSerif', fontSize=11, leading=18,
    leftIndent=40, textColor=TEXT_MUTED
)

# ━━ Document Template ━━
PAGE_W, PAGE_H = A4
LEFT_M = 1.0 * inch
RIGHT_M = 1.0 * inch
TOP_M = 0.9 * inch
BOT_M = 0.9 * inch
AVAILABLE_W = PAGE_W - LEFT_M - RIGHT_M

class TocDocTemplate(SimpleDocTemplate):
    def afterFlowable(self, flowable):
        if hasattr(flowable, 'bookmark_name'):
            level = getattr(flowable, 'bookmark_level', 0)
            text = getattr(flowable, 'bookmark_text', '')
            key = getattr(flowable, 'bookmark_key', '')
            self.notify('TOCEntry', (level, text, self.page, key))

def add_heading(text, style, level=0):
    key = 'h_%s' % hashlib.md5(text.encode()).hexdigest()[:8]
    p = Paragraph('<a name="%s"/>%s' % (key, text), style)
    p.bookmark_name = text
    p.bookmark_level = level
    p.bookmark_text = text
    p.bookmark_key = key
    return p

def make_table(data, col_widths, caption=None):
    """Create a styled table with header."""
    elements = []
    t = Table(data, colWidths=col_widths, hAlign='CENTER')
    style_cmds = [
        ('BACKGROUND', (0, 0), (-1, 0), TABLE_HEADER_COLOR),
        ('TEXTCOLOR', (0, 0), (-1, 0), TABLE_HEADER_TEXT),
        ('GRID', (0, 0), (-1, -1), 0.5, TEXT_MUTED),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
    ]
    for i in range(1, len(data)):
        bg = TABLE_ROW_EVEN if i % 2 == 1 else TABLE_ROW_ODD
        style_cmds.append(('BACKGROUND', (0, i), (-1, i), bg))
    t.setStyle(TableStyle(style_cmds))
    elements.append(Spacer(1, 18))
    elements.append(t)
    if caption:
        elements.append(Spacer(1, 6))
        elements.append(Paragraph(caption, styles['muted']))
    elements.append(Spacer(1, 18))
    return elements

# ━━ Build Story ━━
story = []

# -- TOC --
toc = TableOfContents()
toc.levelStyles = [styles['toc_h1'], styles['toc_h2']]
story.append(Paragraph('<b>Contenido</b>', styles['title']))
story.append(Spacer(1, 12))
story.append(toc)
story.append(PageBreak())

# ════════════════════════════════════════════════════════════════
# SECTION 1: Resumen del Proyecto
# ════════════════════════════════════════════════════════════════
story.append(add_heading('<b>1. Resumen del Proyecto</b>', styles['h1'], level=0))

story.append(Paragraph(
    'El proyecto <b>Quiz Patente B Italia 2025</b> es una aplicacion web fullstack disenada como simulador '
    'del examen teorico de la licencia de conducir italiana (Patente B). La aplicacion ofrece mas de 700 '
    'preguntas oficiales actualizadas, organizadas en 13 categorias tematicas, con soporte bilingue completo '
    'en italiano y espanol. Incorpora un sistema de gamificacion con puntos XP, rachas de estudio, vidas, '
    'y progreso visual para mantener la motivacion del usuario durante la preparacion del examen.',
    styles['body']
))
story.append(Paragraph(
    'La arquitectura sigue el patron de aplicacion de pagina unica (SPA) con gestion de estado centralizada '
    'via Zustand, persistencia en localStorage con sincronizacion al servidor cuando el usuario esta autenticado. '
    'El backend utiliza Next.js API Routes con Prisma ORM sobre SQLite, implementando un sistema de autenticacion '
    'personalizado con tokens HMAC-SHA256. La interfaz esta construida con React 19 y Tailwind CSS 4, incluyendo '
    'soporte completo para modo oscuro mediante next-themes, un sistema de tour interactivo guiado, y componentes '
    'shadcn/ui para la interfaz de usuario.',
    styles['body']
))
story.append(Paragraph(
    'La aplicacion incluye un diccionario visual de 226 senales de trafico italianas con imagenes reales, '
    'flashcards interactivas con efecto 3D, y un quiz especializado de senales. El diseno visual esta inspirado '
    'en Duolingo con gradientes, sombras tipo "Duolingo button" (shadow + active:translate-y), glass morphism, '
    'y una barra de colores de la bandera italiana como elemento decorativo recurrente.',
    styles['body']
))

# ════════════════════════════════════════════════════════════════
# SECTION 2: Stack Tecnologico
# ════════════════════════════════════════════════════════════════
story.append(add_heading('<b>2. Stack Tecnologico</b>', styles['h1'], level=0))

story.append(Paragraph(
    'El proyecto utiliza un stack moderno centrado en el ecosistema Next.js 16 con React 19, complementado '
    'con herramientas de gestion de estado, estilizado, base de datos y autenticacion. A continuacion se '
    'detalla cada componente del stack y su funcion dentro de la arquitectura del proyecto.',
    styles['body']
))

tech_data = [
    [Paragraph('<b>Categoria</b>', styles['table_header']),
     Paragraph('<b>Tecnologia</b>', styles['table_header']),
     Paragraph('<b>Version</b>', styles['table_header']),
     Paragraph('<b>Funcion</b>', styles['table_header'])],
    [Paragraph('Framework', styles['table_cell']),
     Paragraph('Next.js', styles['table_cell']),
     Paragraph('16.1.1', styles['table_cell_center']),
     Paragraph('Framework fullstack con App Router y Turbopack', styles['table_cell'])],
    [Paragraph('UI Library', styles['table_cell']),
     Paragraph('React', styles['table_cell']),
     Paragraph('19.0.0', styles['table_cell_center']),
     Paragraph('Biblioteca de interfaces con hooks y componentes', styles['table_cell'])],
    [Paragraph('Lenguaje', styles['table_cell']),
     Paragraph('TypeScript', styles['table_cell']),
     Paragraph('5.x', styles['table_cell_center']),
     Paragraph('Tipado estatico para seguridad en tiempo de compilacion', styles['table_cell'])],
    [Paragraph('Estilos', styles['table_cell']),
     Paragraph('Tailwind CSS', styles['table_cell']),
     Paragraph('4.x', styles['table_cell_center']),
     Paragraph('Framework utility-first con modo oscuro', styles['table_cell'])],
    [Paragraph('Componentes UI', styles['table_cell']),
     Paragraph('shadcn/ui', styles['table_cell']),
     Paragraph('new-york', styles['table_cell_center']),
     Paragraph('40+ componentes accesibles basados en Radix UI', styles['table_cell'])],
    [Paragraph('Estado Global', styles['table_cell']),
     Paragraph('Zustand', styles['table_cell']),
     Paragraph('5.0.6', styles['table_cell_center']),
     Paragraph('Gestion de estado con persist middleware', styles['table_cell'])],
    [Paragraph('ORM', styles['table_cell']),
     Paragraph('Prisma', styles['table_cell']),
     Paragraph('6.11.1', styles['table_cell_center']),
     Paragraph('ORM type-safe para SQLite', styles['table_cell'])],
    [Paragraph('Base de Datos', styles['table_cell']),
     Paragraph('SQLite', styles['table_cell']),
     Paragraph('Local', styles['table_cell_center']),
     Paragraph('Base de datos embebida con archivo custom.db', styles['table_cell'])],
    [Paragraph('Tema Oscuro', styles['table_cell']),
     Paragraph('next-themes', styles['table_cell']),
     Paragraph('0.4.6', styles['table_cell_center']),
     Paragraph('Gestion de tema claro/oscuro con class strategy', styles['table_cell'])],
    [Paragraph('Iconos', styles['table_cell']),
     Paragraph('lucide-react', styles['table_cell']),
     Paragraph('0.525', styles['table_cell_center']),
     Paragraph('Iconos SVG para la interfaz', styles['table_cell'])],
    [Paragraph('Animaciones', styles['table_cell']),
     Paragraph('framer-motion', styles['table_cell']),
     Paragraph('12.23', styles['table_cell_center']),
     Paragraph('Animaciones y transiciones avanzadas', styles['table_cell'])],
    [Paragraph('Runtime', styles['table_cell']),
     Paragraph('Bun', styles['table_cell']),
     Paragraph('1.x', styles['table_cell_center']),
     Paragraph('Runtime JavaScript rapido para dev y build', styles['table_cell'])],
]
story.extend(make_table(tech_data, [80, 80, 55, AVAILABLE_W - 215], 'Tabla 1: Stack tecnologico del proyecto'))

# ════════════════════════════════════════════════════════════════
# SECTION 3: Estructura de Directorios
# ════════════════════════════════════════════════════════════════
story.append(add_heading('<b>3. Estructura de Directorios</b>', styles['h1'], level=0))

story.append(Paragraph(
    'El proyecto sigue la convencion estandar de Next.js 16 con App Router, donde la carpeta src/app '
    'contiene las rutas y paginas, src/components alberga los componentes React, y src/lib incluye la '
    'logica de negocio, datos y utilidades. A continuacion se presenta el arbol completo del proyecto, '
    'excluyendo node_modules, .next y directorios de skills internos que no forman parte del runtime.',
    styles['body']
))

dir_lines = [
    '/home/z/my-project/',
    '  +-- .env                          # Variables de entorno (DATABASE_URL)',
    '  +-- package.json                  # Dependencias y scripts npm/bun',
    '  +-- next.config.ts                # Configuracion Next.js (standalone, strictMode off)',
    '  +-- components.json               # Configuracion shadcn/ui (new-york style)',
    '  +-- postcss.config.mjs            # PostCSS con plugin Tailwind CSS v4',
    '  +-- eslint.config.mjs             # Configuracion ESLint',
    '  +-- Caddyfile                     # Reverse proxy Caddy (puerto 81 -> 3000)',
    '  +-- prisma/',
    '  |   +-- schema.prisma             # 3 modelos: User, QuizHistory, UserProgress',
    '  +-- db/',
    '  |   +-- custom.db                 # Base de datos SQLite',
    '  +-- public/',
    '  |   +-- signs/                    # ~180 imagenes de senales de trafico',
    '  |   +-- signs-data.json           # Metadatos de senales',
    '  |   +-- icons/                    # Iconos PWA (192, 512, apple-touch)',
    '  |   +-- manifest.json             # Manifest PWA',
    '  |   +-- sw.js                     # Service Worker',
    '  |   +-- logo.svg                  # Logo del proyecto',
    '  +-- src/',
    '      +-- app/',
    '      |   +-- layout.tsx            # RootLayout con ThemeProvider, Toaster, fonts',
    '      |   +-- page.tsx              # Pagina principal: router de pantallas',
    '      |   +-- globals.css           # Estilos CSS, variables, animaciones',
    '      |   +-- error.tsx             # Error boundary',
    '      |   +-- global-error.tsx      # Global error boundary',
    '      |   +-- api/',
    '      |       +-- auth/login/route.ts',
    '      |       +-- auth/logout/route.ts',
    '      |       +-- auth/me/route.ts',
    '      |       +-- auth/register/route.ts',
    '      |       +-- progress/sync/route.ts',
    '      |       +-- progress/load/route.ts',
    '      |       +-- quiz-history/route.ts',
    '      +-- components/',
    '      |   +-- ThemeProvider.tsx      # Wrapper next-themes',
    '      |   +-- quiz/',
    '      |   |   +-- HomeScreen.tsx     # Dashboard principal con modo de quiz',
    '      |   |   +-- QuizScreen.tsx     # Pantalla de quiz con timer y feedback',
    '      |   |   +-- ResultsScreen.tsx  # Resultados con score ring y confetti',
    '      |   |   +-- StudyScreen.tsx    # Mapa de estudio por categorias',
    '      |   |   +-- DictionaryScreen.tsx # Diccionario de senales y flashcards',
    '      |   |   +-- AuthScreen.tsx     # Login/Registro con modo invitado',
    '      |   |   +-- SettingsScreen.tsx # Configuraciones y Game Over',
    '      |   |   +-- ProfileScreen.tsx  # Perfil de usuario autenticado',
    '      |   |   +-- TourGuide.tsx      # Tour interactivo con overlay y spotlight',
    '      |   |   +-- VisualRenderer.tsx # Renderizador de visuales (senales, semaforos)',
    '      |   +-- ui/                    # 40+ componentes shadcn/ui',
    '      +-- hooks/',
    '      |   +-- use-hydrated.ts        # Hook para hidratacion Zustand',
    '      |   +-- use-mobile.ts          # Deteccion de dispositivo movil',
    '      |   +-- use-toast.ts           # Hook para notificaciones toast',
    '      +-- lib/',
    '          +-- store.ts               # Estado global Zustand (persist + localStorage)',
    '          +-- auth.ts                # Hash/verify passwords + JWT HMAC-SHA256',
    '          +-- db.ts                  # Singleton PrismaClient',
    '          +-- audio.ts               # Efectos de sonido (correct/wrong/level)',
    '          +-- utils.ts               # Utilidades generales (cn helper)',
    '          +-- data/',
    '              +-- questions.ts       # 700+ preguntas bilingues con visuales',
    '              +-- categories.ts      # 13 categorias tematicas',
    '              +-- translations.ts    # Diccionario completo IT/ES',
    '              +-- traffic-signs.json # Datos de 226 senales de trafico',
]

for line in dir_lines:
    if line.strip().startswith('+--') or line.strip().startswith('|'):
        story.append(Paragraph(line.replace('<', '&lt;').replace('>', '&gt;'), styles['code_block']))
    else:
        story.append(Paragraph(line.replace('<', '&lt;').replace('>', '&gt;'), styles['code_block']))

# ════════════════════════════════════════════════════════════════
# SECTION 4: Arquitectura de la Aplicacion
# ════════════════════════════════════════════════════════════════
story.append(add_heading('<b>4. Arquitectura de la Aplicacion</b>', styles['h1'], level=0))

story.append(add_heading('<b>4.1 Patron Arquitectonico</b>', styles['h2'], level=1))
story.append(Paragraph(
    'La aplicacion sigue un patron SPA (Single Page Application) con enrutamiento basado en estado en lugar '
    'de rutas de URL. El componente principal page.tsx actua como router declarativo: segun el valor de '
    '<b>screen</b> en el store Zustand, renderiza la pantalla correspondiente. Este patron elimina la necesidad '
    'de un router dedicado y permite transiciones instantaneas sin recarga de pagina. Las pantallas disponibles '
    'son: home, quiz, results, study, dictionary, settings, gameover, login y profile.',
    styles['body']
))
story.append(Paragraph(
    'El flujo de datos es unidireccional: los componentes leen estado del store Zustand, disparan acciones '
    'que actualizan el store, y React re-renderiza los componentes afectados. La persistencia se logra '
    'mediante el middleware persist de Zustand que serializa el estado parcial a localStorage bajo la clave '
    '"patente-b-storage". Cuando el usuario esta autenticado, los cambios se sincronizan al servidor '
    'automaticamente mediante las rutas API /api/progress/sync y /api/progress/load.',
    styles['body']
))

story.append(add_heading('<b>4.2 Flujo de Navegacion</b>', styles['h2'], level=1))
story.append(Paragraph(
    'La navegacion se gestiona completamente a traves del estado <b>screen</b> del store Zustand. '
    'El flujo principal es: AuthScreen (login/registro/invitado) -> HomeScreen (dashboard) -> QuizScreen '
    '(simulacion/tematico/estudio) -> ResultsScreen (resultados con score). Desde HomeScreen tambien se '
    'puede navegar a StudyScreen (mapa de categorias), DictionaryScreen (senales y flashcards), '
    'SettingsScreen (configuracion), y ProfileScreen (perfil). La pantalla de GameOver se muestra cuando '
    'las vidas llegan a cero.',
    styles['body']
))

nav_data = [
    [Paragraph('<b>Pantalla</b>', styles['table_header']),
     Paragraph('<b>Componente</b>', styles['table_header']),
     Paragraph('<b>Funcion Principal</b>', styles['table_header'])],
    [Paragraph('login', styles['table_cell_center']),
     Paragraph('AuthScreen', styles['table_cell']),
     Paragraph('Autenticacion con login, registro o modo invitado', styles['table_cell'])],
    [Paragraph('home', styles['table_cell_center']),
     Paragraph('HomeScreen', styles['table_cell']),
     Paragraph('Dashboard con modos de quiz, estadisticas, progreso', styles['table_cell'])],
    [Paragraph('quiz', styles['table_cell_center']),
     Paragraph('QuizScreen', styles['table_cell']),
     Paragraph('Quiz interactivo con timer, opciones, feedback', styles['table_cell'])],
    [Paragraph('results', styles['table_cell_center']),
     Paragraph('ResultsScreen', styles['table_cell']),
     Paragraph('Resultados con anillo de score, confetti, revision', styles['table_cell'])],
    [Paragraph('study', styles['table_cell_center']),
     Paragraph('StudyScreen', styles['table_cell']),
     Paragraph('Mapa de progreso por categorias con roadmap', styles['table_cell'])],
    [Paragraph('dictionary', styles['table_cell_center']),
     Paragraph('DictionaryScreen', styles['table_cell']),
     Paragraph('Diccionario de 226 senales + flashcards 3D', styles['table_cell'])],
    [Paragraph('settings', styles['table_cell_center']),
     Paragraph('SettingsScreen', styles['table_cell']),
     Paragraph('Configuraciones: timer, explicaciones, vibracion', styles['table_cell'])],
    [Paragraph('gameover', styles['table_cell_center']),
     Paragraph('GameOverScreen', styles['table_cell']),
     Paragraph('Pantalla de fin de vidas con opcion de continuar', styles['table_cell'])],
    [Paragraph('profile', styles['table_cell_center']),
     Paragraph('ProfileScreen', styles['table_cell']),
     Paragraph('Perfil de usuario autenticado con historial', styles['table_cell'])],
]
story.extend(make_table(nav_data, [65, 95, AVAILABLE_W - 160], 'Tabla 2: Pantallas de la aplicacion'))

# ════════════════════════════════════════════════════════════════
# SECTION 5: Gestion de Estado (Zustand)
# ════════════════════════════════════════════════════════════════
story.append(add_heading('<b>5. Gestion de Estado (Zustand)</b>', styles['h1'], level=0))

story.append(Paragraph(
    'El estado global de la aplicacion se gestiona con Zustand v5 utilizando el middleware <b>persist</b> '
    'para sincronizar con localStorage. El store esta definido en src/lib/store.ts y contiene toda la logica '
    'de la aplicacion: idioma, configuracion, estadisticas de juego, progreso, quiz actual, autenticacion, '
    'y tour guiado. El estado persistido se almacena bajo la clave "patente-b-storage" y se parcializa para '
    'incluir solo los datos esenciales, excluyendo funciones y estado transitorio.',
    styles['body']
))

story.append(add_heading('<b>5.1 Estructura del Estado</b>', styles['h2'], level=1))

state_data = [
    [Paragraph('<b>Propiedad</b>', styles['table_header']),
     Paragraph('<b>Tipo</b>', styles['table_header']),
     Paragraph('<b>Persistido</b>', styles['table_header']),
     Paragraph('<b>Descripcion</b>', styles['table_header'])],
    [Paragraph('lang', styles['table_cell']),
     Paragraph("'it' | 'es'", styles['table_cell']),
     Paragraph('Si', styles['table_cell_center']),
     Paragraph('Idioma de la interfaz', styles['table_cell'])],
    [Paragraph('settings', styles['table_cell']),
     Paragraph('object', styles['table_cell']),
     Paragraph('Si', styles['table_cell_center']),
     Paragraph('Timer, explicaciones, vibracion, shuffle', styles['table_cell'])],
    [Paragraph('xp / streak / lives', styles['table_cell']),
     Paragraph('number', styles['table_cell']),
     Paragraph('Si', styles['table_cell_center']),
     Paragraph('Estadisticas de gamificacion', styles['table_cell'])],
    [Paragraph('progress', styles['table_cell']),
     Paragraph('{answered, correct, total}', styles['table_cell']),
     Paragraph('Si', styles['table_cell_center']),
     Paragraph('Progreso de preguntas respondidas', styles['table_cell'])],
    [Paragraph('quiz', styles['table_cell']),
     Paragraph('QuizState | null', styles['table_cell']),
     Paragraph('No', styles['table_cell_center']),
     Paragraph('Estado del quiz actual (preguntas, respuestas)', styles['table_cell'])],
    [Paragraph('screen', styles['table_cell']),
     Paragraph('Screen', styles['table_cell']),
     Paragraph('No', styles['table_cell_center']),
     Paragraph('Pantalla activa de la aplicacion', styles['table_cell'])],
    [Paragraph('user / token', styles['table_cell']),
     Paragraph('AuthUser | null', styles['table_cell']),
     Paragraph('Si', styles['table_cell_center']),
     Paragraph('Datos del usuario autenticado y token', styles['table_cell'])],
    [Paragraph('bookmarks', styles['table_cell']),
     Paragraph('number[]', styles['table_cell']),
     Paragraph('Si', styles['table_cell_center']),
     Paragraph('Indices de preguntas guardadas', styles['table_cell'])],
    [Paragraph('learnedSigns', styles['table_cell']),
     Paragraph('string[]', styles['table_cell']),
     Paragraph('Si', styles['table_cell_center']),
     Paragraph('Nombres de senales aprendidas', styles['table_cell'])],
    [Paragraph('stars', styles['table_cell']),
     Paragraph('Record&lt;string, number&gt;', styles['table_cell']),
     Paragraph('Si', styles['table_cell_center']),
     Paragraph('Estrellas por categoria (0-3)', styles['table_cell'])],
    [Paragraph('tourCompleted', styles['table_cell']),
     Paragraph('boolean', styles['table_cell']),
     Paragraph('Si', styles['table_cell_center']),
     Paragraph('Si el tour guiado fue completado', styles['table_cell'])],
]
story.extend(make_table(state_data, [80, 100, 55, AVAILABLE_W - 235], 'Tabla 3: Propiedades del store Zustand'))

story.append(add_heading('<b>5.2 Hidratacion y SSR</b>', styles['h2'], level=1))
story.append(Paragraph(
    'Para evitar errores de hidratacion (hydration mismatch), el store implementa un patron de almacenamiento '
    'seguro para SSR: en el servidor, el storage devuelve null en getItem y no-op en setItem. Ademas, el flag '
    '_hasHydrated se establece en true solo despues de que Zustand completa la rehidratacion desde localStorage. '
    'La pagina principal (page.tsx) muestra una pantalla de carga animada hasta que _hasHydrated sea true, '
    'garantizando que los componentes nunca se rendericen con estado no hidratado.',
    styles['body']
))

# ════════════════════════════════════════════════════════════════
# SECTION 6: Base de Datos (Prisma + SQLite)
# ════════════════════════════════════════════════════════════════
story.append(add_heading('<b>6. Base de Datos (Prisma + SQLite)</b>', styles['h1'], level=0))

story.append(Paragraph(
    'La capa de datos utiliza Prisma ORM con SQLite como motor de base de datos. El archivo de base de datos '
    'se ubica en db/custom.db y la cadena de conexion se configura mediante la variable de entorno DATABASE_URL '
    'en el archivo .env. Prisma genera un cliente type-safe que se instancia como singleton en src/lib/db.ts '
    'para evitar multiples conexiones en desarrollo.',
    styles['body']
))

story.append(add_heading('<b>6.1 Modelo de Datos</b>', styles['h2'], level=1))
story.append(Paragraph(
    'El esquema Prisma define tres modelos con relaciones en cascada. El modelo User es la entidad central '
    'con relaciones uno-a-muchos hacia QuizHistory y uno-a-uno hacia UserProgress. Cuando un usuario se '
    'elimina, sus registros de historial y progreso se eliminan automaticamente (onDelete: Cascade). A '
    'continuacion se detallan los tres modelos con sus campos y tipos.',
    styles['body']
))

db_data = [
    [Paragraph('<b>Modelo</b>', styles['table_header']),
     Paragraph('<b>Campo</b>', styles['table_header']),
     Paragraph('<b>Tipo</b>', styles['table_header']),
     Paragraph('<b>Descripcion</b>', styles['table_header'])],
    # User
    [Paragraph('User', styles['table_cell']),
     Paragraph('id', styles['table_cell']),
     Paragraph('String @id @default(cuid())', styles['table_cell']),
     Paragraph('Identificador unico del usuario', styles['table_cell'])],
    [Paragraph('User', styles['table_cell']),
     Paragraph('username', styles['table_cell']),
     Paragraph('String @unique', styles['table_cell']),
     Paragraph('Nombre de usuario unico', styles['table_cell'])],
    [Paragraph('User', styles['table_cell']),
     Paragraph('email', styles['table_cell']),
     Paragraph('String?', styles['table_cell']),
     Paragraph('Email opcional del usuario', styles['table_cell'])],
    [Paragraph('User', styles['table_cell']),
     Paragraph('passwordHash', styles['table_cell']),
     Paragraph('String', styles['table_cell']),
     Paragraph('Hash scrypt con salt (salt:derivedKey)', styles['table_cell'])],
    [Paragraph('User', styles['table_cell']),
     Paragraph('displayName', styles['table_cell']),
     Paragraph('String?', styles['table_cell']),
     Paragraph('Nombre para mostrar', styles['table_cell'])],
    # QuizHistory
    [Paragraph('QuizHistory', styles['table_cell']),
     Paragraph('id', styles['table_cell']),
     Paragraph('String @id @default(cuid())', styles['table_cell']),
     Paragraph('Identificador del registro', styles['table_cell'])],
    [Paragraph('QuizHistory', styles['table_cell']),
     Paragraph('userId', styles['table_cell']),
     Paragraph('String (FK -> User)', styles['table_cell']),
     Paragraph('Relacion con usuario', styles['table_cell'])],
    [Paragraph('QuizHistory', styles['table_cell']),
     Paragraph('mode', styles['table_cell']),
     Paragraph('String', styles['table_cell']),
     Paragraph('Modo: "exam", "practice", "study"', styles['table_cell'])],
    [Paragraph('QuizHistory', styles['table_cell']),
     Paragraph('totalQuestions', styles['table_cell']),
     Paragraph('Int', styles['table_cell']),
     Paragraph('Total de preguntas en el quiz', styles['table_cell'])],
    [Paragraph('QuizHistory', styles['table_cell']),
     Paragraph('correctAnswers', styles['table_cell']),
     Paragraph('Int', styles['table_cell']),
     Paragraph('Respuestas correctas', styles['table_cell'])],
    [Paragraph('QuizHistory', styles['table_cell']),
     Paragraph('errors / passed', styles['table_cell']),
     Paragraph('Int / Boolean', styles['table_cell']),
     Paragraph('Errores y si aprobo (errores <= 4)', styles['table_cell'])],
    # UserProgress
    [Paragraph('UserProgress', styles['table_cell']),
     Paragraph('id', styles['table_cell']),
     Paragraph('String @id @default(cuid())', styles['table_cell']),
     Paragraph('Identificador del progreso', styles['table_cell'])],
    [Paragraph('UserProgress', styles['table_cell']),
     Paragraph('userId', styles['table_cell']),
     Paragraph('String @unique (FK)', styles['table_cell']),
     Paragraph('Relacion uno-a-uno con User', styles['table_cell'])],
    [Paragraph('UserProgress', styles['table_cell']),
     Paragraph('xp / streak / lives', styles['table_cell']),
     Paragraph('Int', styles['table_cell']),
     Paragraph('Estadisticas de gamificacion', styles['table_cell'])],
    [Paragraph('UserProgress', styles['table_cell']),
     Paragraph('answered / correct / total', styles['table_cell']),
     Paragraph('Int', styles['table_cell']),
     Paragraph('Progreso de preguntas (default total=700)', styles['table_cell'])],
    [Paragraph('UserProgress', styles['table_cell']),
     Paragraph('learnedSigns', styles['table_cell']),
     Paragraph('String', styles['table_cell']),
     Paragraph('Nombres de senales separados por coma', styles['table_cell'])],
    [Paragraph('UserProgress', styles['table_cell']),
     Paragraph('stars / bookmarks', styles['table_cell']),
     Paragraph('String', styles['table_cell']),
     Paragraph('JSON serializado (catId->stars, indices)', styles['table_cell'])],
]
story.extend(make_table(db_data, [75, 80, 115, AVAILABLE_W - 270], 'Tabla 4: Campos del modelo de datos Prisma'))

# ════════════════════════════════════════════════════════════════
# SECTION 7: API Routes
# ════════════════════════════════════════════════════════════════
story.append(add_heading('<b>7. API Routes</b>', styles['h1'], level=0))

story.append(Paragraph(
    'El backend de la aplicacion esta implementado mediante Next.js API Routes bajo src/app/api/. Cada ruta '
    'exporta funciones async que manejan objetos NextRequest y devuelven NextResponse. La autenticacion se '
    'realiza mediante tokens HMAC-SHA256 transmitidos en el header Authorization (Bearer token) o en la cookie '
    'auth-token. A continuacion se describen las 7 rutas API del sistema.',
    styles['body']
))

api_data = [
    [Paragraph('<b>Ruta</b>', styles['table_header']),
     Paragraph('<b>Metodo</b>', styles['table_header']),
     Paragraph('<b>Autenticacion</b>', styles['table_header']),
     Paragraph('<b>Descripcion</b>', styles['table_header'])],
    [Paragraph('/api/auth/register', styles['table_cell']),
     Paragraph('POST', styles['table_cell_center']),
     Paragraph('No', styles['table_cell_center']),
     Paragraph('Crea usuario con hash scrypt, genera token, crea UserProgress', styles['table_cell'])],
    [Paragraph('/api/auth/login', styles['table_cell']),
     Paragraph('POST', styles['table_cell_center']),
     Paragraph('No', styles['table_cell_center']),
     Paragraph('Verifica credenciales con timingSafeEqual, devuelve token + cookie', styles['table_cell'])],
    [Paragraph('/api/auth/logout', styles['table_cell']),
     Paragraph('POST', styles['table_cell_center']),
     Paragraph('No', styles['table_cell_center']),
     Paragraph('Limpia la cookie auth-token del navegador', styles['table_cell'])],
    [Paragraph('/api/auth/me', styles['table_cell']),
     Paragraph('GET', styles['table_cell_center']),
     Paragraph('Token', styles['table_cell_center']),
     Paragraph('Verifica token y devuelve datos del usuario', styles['table_cell'])],
    [Paragraph('/api/progress/sync', styles['table_cell']),
     Paragraph('POST', styles['table_cell_center']),
     Paragraph('Token', styles['table_cell_center']),
     Paragraph('Sincroniza progreso local al servidor (upsert UserProgress)', styles['table_cell'])],
    [Paragraph('/api/progress/load', styles['table_cell']),
     Paragraph('GET', styles['table_cell_center']),
     Paragraph('Token', styles['table_cell_center']),
     Paragraph('Carga progreso del servidor y actualiza estado local', styles['table_cell'])],
    [Paragraph('/api/quiz-history', styles['table_cell']),
     Paragraph('POST/GET', styles['table_cell_center']),
     Paragraph('Token', styles['table_cell_center']),
     Paragraph('Guarda historial de quiz (POST) o lo recupera (GET, max 50)', styles['table_cell'])],
]
story.extend(make_table(api_data, [95, 55, 70, AVAILABLE_W - 220], 'Tabla 5: API Routes del proyecto'))

# ════════════════════════════════════════════════════════════════
# SECTION 8: Sistema de Autenticacion
# ════════════════════════════════════════════════════════════════
story.append(add_heading('<b>8. Sistema de Autenticacion</b>', styles['h1'], level=0))

story.append(Paragraph(
    'La aplicacion implementa un sistema de autenticacion personalizado (sin dependencias externas como NextAuth) '
    'definido en src/lib/auth.ts. Utiliza el modulo crypto nativo de Node.js para todas las operaciones '
    'criptograficas, garantizando seguridad sin dependencias adicionales.',
    styles['body']
))

story.append(add_heading('<b>8.1 Hash de Contrasenas</b>', styles['h2'], level=1))
story.append(Paragraph(
    'Las contrasenas se hashean utilizando scryptSync con un salt aleatorio de 16 bytes. El formato de '
    'almacenamiento es "salt:derivedKey" donde ambos componentes estan en formato hexadecimal. La verificacion '
    'utiliza timingSafeEqual para prevenir ataques de timing, comparando el hash derivado de la contrasena '
    'proporcionada con el hash almacenado de forma constante en el tiempo.',
    styles['body']
))

story.append(add_heading('<b>8.2 Tokens de Sesion</b>', styles['h2'], level=1))
story.append(Paragraph(
    'Los tokens de sesion se generan firmando un payload JSON (userId + timestamp) con HMAC-SHA256 utilizando '
    'un secreto configurado via la variable AUTH_SECRET. El token se codifica en Base64 y se transmite tanto '
    'en el header Authorization como en una cookie httpOnly. Los tokens expiran automaticamente despues de 30 '
    'dias. La verificacion decodifica el token, recalcula la firma HMAC y la compara con timingSafeEqual para '
    'detectar cualquier modificacion del payload.',
    styles['body']
))

story.append(add_heading('<b>8.3 Flujo de Autenticacion</b>', styles['h2'], level=1))
story.append(Paragraph(
    'Cuando la aplicacion carga, page.tsx verifica si existe un token almacenado. Si existe, realiza una '
    'peticion a /api/auth/me para validar el token contra el servidor. Si el token es valido, se carga el '
    'progreso del usuario desde /api/progress/load. Si el token es invalido o ha expirado, se ejecuta el '
    'logout automaticamente. Los usuarios no autenticados pueden usar la aplicacion como invitados, con '
    'progreso almacenado solo en localStorage sin sincronizacion al servidor.',
    styles['body']
))

# ════════════════════════════════════════════════════════════════
# SECTION 9: Componentes Principales
# ════════════════════════════════════════════════════════════════
story.append(add_heading('<b>9. Componentes Principales</b>', styles['h1'], level=0))

story.append(add_heading('<b>9.1 HomeScreen</b>', styles['h2'], level=1))
story.append(Paragraph(
    'El dashboard principal de la aplicacion, con mas de 600 lineas de codigo. Presenta una barra de navegacion '
    'con selector de idioma y modo oscuro, estadisticas de gamificacion (racha, XP, vidas), un hero section '
    'con el masctoa del auto y burbuja de dialogo, seis modos de quiz como tarjetas con gradientes tematicos '
    '(simulacion, estudio, diccionario, tematico, guardadas, flashcards), un slider horizontal de categorias '
    'con botones de navegacion y deteccion de scroll, y una seccion de progreso con anillos SVG circulares '
    'y barras de progreso. Utiliza useSyncExternalStore para evitar mismatches de hidratacion con next-themes.',
    styles['body']
))

story.append(add_heading('<b>9.2 QuizScreen</b>', styles['h2'], level=1))
story.append(Paragraph(
    'La pantalla de quiz implementa la experiencia central del examen. Incluye un timer configurable con '
    'formato mm:ss, un contador de errores con limite de 4 para simulacion, barajamiento Fisher-Yates de '
    'opciones para evitar memorizacion de posiciones, retroalimentacion visual inmediata al responder '
    '(colores verde/rojo), un drawer de explicacion con referencia legal, sistema de marcadores para guardar '
    'preguntas dificiles, y efectos de sonido y vibracion configurables. El progreso se muestra con una barra '
    'verde tipo Duolingo.',
    styles['body']
))

story.append(add_heading('<b>9.3 VisualRenderer</b>', styles['h2'], level=1))
story.append(Paragraph(
    'Componente especializado que renderiza cinco tipos de visuales para las preguntas: RoadSignImage (imagenes '
    'reales de senales desde public/signs/), SpeedDisc (discos de velocidad con borde rojo/azul), SemaforoSVG '
    '(semoforo interactivo con luces LED), RoadMarkingSVG (marcas viales con SVG inline: linea continua, '
    'discontinua, pasos peatonales, flechas), e InfoBox (cajas informativas con iconos). El mapeo de nombres '
    'de senales a archivos de imagen se gestiona mediante SIGN_IMAGE_MAP.',
    styles['body']
))

story.append(add_heading('<b>9.4 TourGuide</b>', styles['h2'], level=1))
story.append(Paragraph(
    'Sistema de tour interactivo con 11 pasos que guia al usuario por las funcionalidades principales. '
    'Implementa un overlay oscuro con spotlight radial gradient para resaltar elementos objetivo, tooltips '
    'con posicionamiento dinamico (top, bottom, left, right, center), y navegacion con animaciones fade. '
    'Se carga con dynamic() y ssr:false para evitar errores de SSR. El tour se inicia automaticamente '
    'para usuarios nuevos y se puede reactivar desde el boton flotante con animacion de engranaje.',
    styles['body']
))

# ════════════════════════════════════════════════════════════════
# SECTION 10: Sistema de Gamificacion
# ════════════════════════════════════════════════════════════════
story.append(add_heading('<b>10. Sistema de Gamificacion</b>', styles['h1'], level=0))

story.append(Paragraph(
    'La gamificacion es un pilar central del diseno de la aplicacion, inspirada en Duolingo. Cada respuesta '
    'correcta otorga +10 XP, cada respuesta incorrecta resta una vida (maximo 5). La racha (streak) incrementa '
    'cuando el usuario aprueba un quiz con 80% o mas de aciertos. El progreso se mide con dos metricas: '
    'completitud (preguntas respondidas / total 700) y precision (respuestas correctas / respondidas). Las '
    'categorias tienen un sistema de estrellas (0-3) que se desbloquean al completar quizzes tematicos.',
    styles['body']
))

game_data = [
    [Paragraph('<b>Mecanica</b>', styles['table_header']),
     Paragraph('<b>Regla</b>', styles['table_header']),
     Paragraph('<b>Efecto</b>', styles['table_header'])],
    [Paragraph('XP', styles['table_cell']),
     Paragraph('+10 por respuesta correcta', styles['table_cell']),
     Paragraph('Motivacion por acumulacion de puntos', styles['table_cell'])],
    [Paragraph('Vidas', styles['table_cell']),
     Paragraph('-1 por error, max 5, recuperable', styles['table_cell']),
     Paragraph('Consecuencia por errores, urgency', styles['table_cell'])],
    [Paragraph('Racha', styles['table_cell']),
     Paragraph('+1 si aprueba con >= 80%', styles['table_cell']),
     Paragraph('Consistencia diaria, habit formation', styles['table_cell'])],
    [Paragraph('Estrellas', styles['table_cell']),
     Paragraph('0-3 por categoria al completar quiz', styles['table_cell']),
     Paragraph('Progreso granular por tema', styles['table_cell'])],
    [Paragraph('Game Over', styles['table_cell']),
     Paragraph('Vidas = 0, opcion de continuar', styles['table_cell']),
     Paragraph('Perdida significativa, incentivo de estudio', styles['table_cell'])],
    [Paragraph('Confetti', styles['table_cell']),
     Paragraph('Si aprueba (>= 80%)', styles['table_cell']),
     Paragraph('Celebracion visual, positive reinforcement', styles['table_cell'])],
]
story.extend(make_table(game_data, [80, AVAILABLE_W * 0.4, AVAILABLE_W - 80 - AVAILABLE_W * 0.4], 'Tabla 6: Mecanicas de gamificacion'))

# ════════════════════════════════════════════════════════════════
# SECTION 11: Datos y Contenido
# ════════════════════════════════════════════════════════════════
story.append(add_heading('<b>11. Datos y Contenido</b>', styles['h1'], level=0))

story.append(add_heading('<b>11.1 Preguntas (questions.ts)</b>', styles['h2'], level=1))
story.append(Paragraph(
    'El archivo src/lib/data/questions.ts contiene el array QUESTIONS con mas de 700 preguntas bilingues. '
    'Cada pregunta sigue la interfaz Question con campos: cat (categoria), q_it/q_es (pregunta en italiano/'
    'espanol), visual (objeto VisualData para representacion grafica), opts_it/opts_es (4 opciones de respuesta), '
    'correct (indice de la respuesta correcta), exp_it/exp_es (explicacion detallada), y law (referencia al '
    'articulo del Codice della Strada). Los visuales pueden ser de 5 tipos: sign (imagen de senal), speed '
    '(disco de velocidad), semaforo (semaforo), road (marca vial SVG), e info (caja informativa).',
    styles['body']
))

story.append(add_heading('<b>11.2 Categorias (categories.ts)</b>', styles['h2'], level=1))

cat_data = [
    [Paragraph('<b>ID</b>', styles['table_header']),
     Paragraph('<b>Italiano</b>', styles['table_header']),
     Paragraph('<b>Espanol</b>', styles['table_header']),
     Paragraph('<b>Icono</b>', styles['table_header'])],
    [Paragraph('precedenza', styles['table_cell']),
     Paragraph('Precedenza', styles['table_cell']),
     Paragraph('Prioridad', styles['table_cell']),
     Paragraph('->', styles['table_cell_center'])],
    [Paragraph('segnali_obbligo', styles['table_cell']),
     Paragraph('Segnali di obbligo', styles['table_cell']),
     Paragraph('Senales de obligacion', styles['table_cell']),
     Paragraph('azul', styles['table_cell_center'])],
    [Paragraph('segnali_divieto', styles['table_cell']),
     Paragraph('Segnali di divieto', styles['table_cell']),
     Paragraph('Senales de prohibicion', styles['table_cell']),
     Paragraph('prohibido', styles['table_cell_center'])],
    [Paragraph('segnali_pericolo', styles['table_cell']),
     Paragraph('Segnali di pericolo', styles['table_cell']),
     Paragraph('Senales de peligro', styles['table_cell']),
     Paragraph('alerta', styles['table_cell_center'])],
    [Paragraph('velocita', styles['table_cell']),
     Paragraph('Velocita', styles['table_cell']),
     Paragraph('Velocidad', styles['table_cell']),
     Paragraph('rayo', styles['table_cell_center'])],
    [Paragraph('sorpasso', styles['table_cell']),
     Paragraph('Sorpasso', styles['table_cell']),
     Paragraph('Adelantamiento', styles['table_cell']),
     Paragraph('coche', styles['table_cell_center'])],
    [Paragraph('segnaletica_orizz', styles['table_cell']),
     Paragraph('Segnaletica orizzontale', styles['table_cell']),
     Paragraph('Senalizacion horizontal', styles['table_cell']),
     Paragraph('carretera', styles['table_cell_center'])],
    [Paragraph('semafori', styles['table_cell']),
     Paragraph('Semafori', styles['table_cell']),
     Paragraph('Semaforos', styles['table_cell']),
     Paragraph('semaforo', styles['table_cell_center'])],
    [Paragraph('comportamento', styles['table_cell']),
     Paragraph('Comportamento alla guida', styles['table_cell']),
     Paragraph('Comportamiento al volante', styles['table_cell']),
     Paragraph('persona', styles['table_cell_center'])],
    [Paragraph('veicolo', styles['table_cell']),
     Paragraph('Veicolo e manutenzione', styles['table_cell']),
     Paragraph('Vehiculo y mantenimiento', styles['table_cell']),
     Paragraph('llave', styles['table_cell_center'])],
    [Paragraph('sicurezza', styles['table_cell']),
     Paragraph('Sicurezza stradale', styles['table_cell']),
     Paragraph('Seguridad vial', styles['table_cell']),
     Paragraph('escudo', styles['table_cell_center'])],
    [Paragraph('norme_speciali', styles['table_cell']),
     Paragraph('Norme speciali', styles['table_cell']),
     Paragraph('Normas especiales', styles['table_cell']),
     Paragraph('balanza', styles['table_cell_center'])],
    [Paragraph('incidenti', styles['table_cell']),
     Paragraph('Incidenti e soccorso', styles['table_cell']),
     Paragraph('Accidentes y socorro', styles['table_cell']),
     Paragraph('ambulancia', styles['table_cell_center'])],
]
story.extend(make_table(cat_data, [90, 120, 120, AVAILABLE_W - 330], 'Tabla 7: Categorias del quiz'))

# ════════════════════════════════════════════════════════════════
# SECTION 12: Configuracion y Despliegue
# ════════════════════════════════════════════════════════════════
story.append(add_heading('<b>12. Configuracion y Despliegue</b>', styles['h1'], level=0))

story.append(add_heading('<b>12.1 Variables de Entorno</b>', styles['h2'], level=1))
story.append(Paragraph(
    'El archivo .env contiene la unica variable de entorno requerida: DATABASE_URL, que apunta al archivo '
    'SQLite local. Adicionalmente, la variable AUTH_SECRET se utiliza en src/lib/auth.ts con un valor por '
    'defecto para desarrollo. Para produccion, ambas variables deben configurarse con valores seguros. '
    'La cadena de conexion SQLite sigue el formato: file:/home/z/my-project/db/custom.db.',
    styles['body']
))

story.append(add_heading('<b>12.2 Scripts NPM</b>', styles['h2'], level=1))

scripts_data = [
    [Paragraph('<b>Script</b>', styles['table_header']),
     Paragraph('<b>Comando</b>', styles['table_header']),
     Paragraph('<b>Descripcion</b>', styles['table_header'])],
    [Paragraph('dev', styles['table_cell']),
     Paragraph('next dev -p 3000', styles['table_cell']),
     Paragraph('Servidor de desarrollo con Turbopack en puerto 3000', styles['table_cell'])],
    [Paragraph('build', styles['table_cell']),
     Paragraph('next build + cp static', styles['table_cell']),
     Paragraph('Build de produccion con output standalone', styles['table_cell'])],
    [Paragraph('start', styles['table_cell']),
     Paragraph('NODE_ENV=production bun server.js', styles['table_cell']),
     Paragraph('Servidor de produccion usando Bun', styles['table_cell'])],
    [Paragraph('lint', styles['table_cell']),
     Paragraph('eslint .', styles['table_cell']),
     Paragraph('Analisis estatico de codigo', styles['table_cell'])],
    [Paragraph('db:push', styles['table_cell']),
     Paragraph('prisma db push', styles['table_cell']),
     Paragraph('Sincroniza schema con la base de datos', styles['table_cell'])],
    [Paragraph('db:generate', styles['table_cell']),
     Paragraph('prisma generate', styles['table_cell']),
     Paragraph('Genera el cliente Prisma', styles['table_cell'])],
    [Paragraph('db:migrate', styles['table_cell']),
     Paragraph('prisma migrate dev', styles['table_cell']),
     Paragraph('Crea y aplica migraciones', styles['table_cell'])],
    [Paragraph('db:reset', styles['table_cell']),
     Paragraph('prisma migrate reset', styles['table_cell']),
     Paragraph('Resetea la base de datos completamente', styles['table_cell'])],
]
story.extend(make_table(scripts_data, [70, 140, AVAILABLE_W - 210], 'Tabla 8: Scripts del proyecto'))

story.append(add_heading('<b>12.3 Configuracion Next.js</b>', styles['h2'], level=1))
story.append(Paragraph(
    'El archivo next.config.ts configura el output como "standalone" para despliegue optimizado en contenedores '
    'Docker. TypeScript ignoreBuildErrors esta habilitado para agilizar el build, y reactStrictMode esta '
    'desactivado para evitar doble renderizado que podria causar problemas con el tour guiado y el estado '
    'hidratado. El campo allowedDevOrigins incluye el dominio de preview para permitir la conexion desde '
    'el entorno de desarrollo remoto.',
    styles['body']
))

story.append(add_heading('<b>12.4 PWA y Service Worker</b>', styles['h2'], level=1))
story.append(Paragraph(
    'La aplicacion incluye soporte basico para Progressive Web App con un manifest.json en public/, iconos en '
    'multiples tamanos (192x192 y 512x512 para Android, apple-touch-icon para iOS), y un Service Worker '
    '(sw.js) registrado automaticamente desde el layout.tsx. La metadata del viewport esta configurada con '
    'userScalable=false y maximumScale=1 para evitar zoom accidental en dispositivos moviles, y el tema de '
    'color (#1cb0f6) para la barra de navegacion del navegador en Android.',
    styles['body']
))

# ════════════════════════════════════════════════════════════════
# SECTION 13: Dependencias Clave
# ════════════════════════════════════════════════════════════════
story.append(add_heading('<b>13. Dependencias Clave</b>', styles['h1'], level=0))

story.append(Paragraph(
    'El proyecto incluye mas de 50 dependencias de produccion y varias de desarrollo. Las mas relevantes '
    'para la arquitectura se resumen a continuacion, agrupadas por funcion dentro del sistema.',
    styles['body']
))

dep_data = [
    [Paragraph('<b>Grupo</b>', styles['table_header']),
     Paragraph('<b>Packages</b>', styles['table_header']),
     Paragraph('<b>Rol</b>', styles['table_header'])],
    [Paragraph('Core Framework', styles['table_cell']),
     Paragraph('next, react, react-dom', styles['table_cell']),
     Paragraph('Framework fullstack y renderizado', styles['table_cell'])],
    [Paragraph('State Management', styles['table_cell']),
     Paragraph('zustand', styles['table_cell']),
     Paragraph('Estado global con persist middleware', styles['table_cell'])],
    [Paragraph('Database', styles['table_cell']),
     Paragraph('@prisma/client, prisma', styles['table_cell']),
     Paragraph('ORM type-safe para SQLite', styles['table_cell'])],
    [Paragraph('UI Components', styles['table_cell']),
     Paragraph('@radix-ui/* (25+ packages)', styles['table_cell']),
     Paragraph('Primitivos accesibles para shadcn/ui', styles['table_cell'])],
    [Paragraph('Styling', styles['table_cell']),
     Paragraph('tailwindcss, tailwind-merge, clsx', styles['table_cell']),
     Paragraph('Utilidades CSS y merge de clases', styles['table_cell'])],
    [Paragraph('Theming', styles['table_cell']),
     Paragraph('next-themes, class-variance-authority', styles['table_cell']),
     Paragraph('Modo oscuro y variantes de componentes', styles['table_cell'])],
    [Paragraph('Audio/Media', styles['table_cell']),
     Paragraph('sharp', styles['table_cell']),
     Paragraph('Procesamiento de imagenes optimizado', styles['table_cell'])],
    [Paragraph('Notifications', styles['table_cell']),
     Paragraph('sonner', styles['table_cell']),
     Paragraph('Sistema de notificaciones toast', styles['table_cell'])],
    [Paragraph('Validation', styles['table_cell']),
     Paragraph('zod, react-hook-form', styles['table_cell']),
     Paragraph('Validacion de esquemas y formularios', styles['table_cell'])],
    [Paragraph('Data Query', styles['table_cell']),
     Paragraph('@tanstack/react-query', styles['table_cell']),
     Paragraph('Gestion de estado servidor-cliente', styles['table_cell'])],
]
story.extend(make_table(dep_data, [85, 150, AVAILABLE_W - 235], 'Tabla 9: Dependencias clave del proyecto'))

# ════════════════════════════════════════════════════════════════
# SECTION 14: Convenciones de Diseno
# ════════════════════════════════════════════════════════════════
story.append(add_heading('<b>14. Convenciones de Diseno</b>', styles['h1'], level=0))

story.append(Paragraph(
    'La interfaz del proyecto sigue convenciones de diseno consistentes inspiradas en Duolingo, con un sistema '
    'de colores basado en la bandera italiana (#009246 verde, #1cb0f6 azul, #CE2B37 rojo) y elementos '
    'decorativos recurrentes. Los botones principales utilizan el patron "Duolingo button" con sombra inferior '
    'y efecto de presion (shadow-[0_3px_0_#color] active:translate-y-1 active:shadow-none). Las tarjetas '
    'de modo de quiz usan gradientes tematicos con bordes de color y sombras coordinadas.',
    styles['body']
))
story.append(Paragraph(
    'El glass morphism se aplica en tarjetas y paneles con la clase .glass (background blanco semitransparente '
    '+ backdrop-blur + borde sutil). La barra de bandera italiana aparece en la parte superior de cada pantalla '
    'como elemento de identidad visual. Los anillos de progreso SVG (CircularProgress) usan strokeDasharray '
    'y strokeDashoffset para animar el avance. Las animaciones CSS personalizadas incluyen shimmer (badge '
    'dorada), float (mascota), pulse-glow (elementos activos), y tour-spin/tour-pulse (boton del tour).',
    styles['body']
))
story.append(Paragraph(
    'El modo oscuro esta completamente implementado con variantes dark: en todos los componentes. La estrategia '
    'de tema utiliza next-themes con el atributo class en el elemento html (suppressHydrationWarning), '
    'permitiendo que Tailwind CSS v4 aplique las variantes oscuras mediante el custom-variant dark (&:is(.dark *)). '
    'Las variables CSS en globals.css definen paletas completas para ambos modos usando oklch para colores.',
    styles['body']
))

# ━━ Build Document ━━
output_path = '/home/z/my-project/download/arquitectura_patente_b.pdf'

doc = TocDocTemplate(
    output_path,
    pagesize=A4,
    leftMargin=LEFT_M,
    rightMargin=RIGHT_M,
    topMargin=TOP_M,
    bottomMargin=BOT_M,
    title='Arquitectura del Proyecto Quiz Patente B Italia 2025',
    author='Z.ai',
    creator='Z.ai',
    subject='Documento de arquitectura y estructura del proyecto Quiz Patente B',
)

doc.multiBuild(story)
print(f"PDF generated: {output_path}")
