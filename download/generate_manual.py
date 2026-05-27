#!/usr/bin/env python3
"""
Generate PDF Manual: Comandos para Compilar y Ejecutar la App Patente B desde VSCode
"""
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch, cm
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, KeepTogether, CondPageBreak
)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily

# ── Font Registration ─
pdfmetrics.registerFont(TTFont('LiberationSerif', '/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf'))
pdfmetrics.registerFont(TTFont('LiberationSerifBold', '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'))
pdfmetrics.registerFont(TTFont('LiberationSans', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'))
pdfmetrics.registerFont(TTFont('LiberationSansBold', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuMono', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuMonoBold', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'))
registerFontFamily('LiberationSerif', normal='LiberationSerif', bold='LiberationSerifBold')
registerFontFamily('LiberationSans', normal='LiberationSans', bold='LiberationSansBold')
registerFontFamily('DejaVuMono', normal='DejaVuMono', bold='DejaVuMonoBold')

# ── Color Palette (auto-generated) ──
ACCENT       = colors.HexColor('#522fbe')
TEXT_PRIMARY  = colors.HexColor('#191a1b')
TEXT_MUTED    = colors.HexColor('#6d7479')
BG_SURFACE   = colors.HexColor('#dadee1')
BG_PAGE      = colors.HexColor('#eef0f2')

TABLE_HEADER_COLOR = ACCENT
TABLE_HEADER_TEXT  = colors.white
TABLE_ROW_EVEN     = colors.white
TABLE_ROW_ODD      = BG_SURFACE

# ── Page setup ──
PAGE_W, PAGE_H = A4
LEFT_MARGIN = 1.0 * inch
RIGHT_MARGIN = 1.0 * inch
TOP_MARGIN = 0.8 * inch
BOTTOM_MARGIN = 0.8 * inch
AVAILABLE_W = PAGE_W - LEFT_MARGIN - RIGHT_MARGIN

# ── Styles ──
h1_style = ParagraphStyle(
    name='H1', fontName='LiberationSerif', fontSize=20, leading=28,
    spaceBefore=18, spaceAfter=10, textColor=ACCENT, alignment=TA_LEFT
)
h2_style = ParagraphStyle(
    name='H2', fontName='LiberationSerif', fontSize=15, leading=22,
    spaceBefore=14, spaceAfter=8, textColor=ACCENT, alignment=TA_LEFT
)
h3_style = ParagraphStyle(
    name='H3', fontName='LiberationSerif', fontSize=12, leading=18,
    spaceBefore=10, spaceAfter=6, textColor=TEXT_PRIMARY, alignment=TA_LEFT
)
body_style = ParagraphStyle(
    name='Body', fontName='LiberationSerif', fontSize=10.5, leading=17,
    spaceBefore=0, spaceAfter=6, textColor=TEXT_PRIMARY, alignment=TA_JUSTIFY
)
code_style = ParagraphStyle(
    name='Code', fontName='DejaVuMono', fontSize=9, leading=14,
    spaceBefore=4, spaceAfter=4, textColor=colors.HexColor('#1a1a2e'),
    backColor=colors.HexColor('#f4f4f8'), leftIndent=12, rightIndent=12,
    borderPadding=(6, 6, 6, 6), alignment=TA_LEFT
)
caption_style = ParagraphStyle(
    name='Caption', fontName='LiberationSerif', fontSize=9, leading=14,
    spaceBefore=3, spaceAfter=6, textColor=TEXT_MUTED, alignment=TA_CENTER
)
header_cell_style = ParagraphStyle(
    name='HeaderCell', fontName='LiberationSerif', fontSize=10,
    textColor=colors.white, alignment=TA_CENTER
)
cell_style = ParagraphStyle(
    name='Cell', fontName='LiberationSerif', fontSize=10,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT
)
cell_center = ParagraphStyle(
    name='CellCenter', fontName='LiberationSerif', fontSize=10,
    textColor=TEXT_PRIMARY, alignment=TA_CENTER
)
code_cell = ParagraphStyle(
    name='CodeCell', fontName='DejaVuMono', fontSize=9,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT
)

# ── Helpers ──
def make_table(headers, rows, col_ratios=None):
    """Create a styled table with header and rows."""
    if col_ratios is None:
        col_ratios = [1.0 / len(headers)] * len(headers)
    col_widths = [r * AVAILABLE_W for r in col_ratios]

    data = [[Paragraph(f'<b>{h}</b>', header_cell_style) for h in headers]]
    for row in rows:
        data.append([Paragraph(str(c), cell_style) for c in row])

    t = Table(data, colWidths=col_widths, hAlign='CENTER')
    style_cmds = [
        ('BACKGROUND', (0, 0), (-1, 0), TABLE_HEADER_COLOR),
        ('TEXTCOLOR', (0, 0), (-1, 0), TABLE_HEADER_TEXT),
        ('GRID', (0, 0), (-1, -1), 0.5, TEXT_MUTED),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]
    for i in range(1, len(data)):
        bg = TABLE_ROW_EVEN if i % 2 == 1 else TABLE_ROW_ODD
        style_cmds.append(('BACKGROUND', (0, i), (-1, i), bg))
    t.setStyle(TableStyle(style_cmds))
    return t

def code_block(text):
    """Format a code block."""
    safe = text.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    return Paragraph(safe, code_style)

def h1(text):
    return Paragraph(f'<b>{text}</b>', h1_style)

def h2(text):
    return Paragraph(f'<b>{text}</b>', h2_style)

def h3(text):
    return Paragraph(f'<b>{text}</b>', h3_style)

def p(text):
    return Paragraph(text, body_style)

def bullet(text):
    return Paragraph(f'<bullet>&bull;</bullet> {text}', ParagraphStyle(
        name='Bullet', parent=body_style, leftIndent=24, bulletIndent=12
    ))

# ── Build Document ──
OUTPUT_PATH = '/home/z/my-project/download/manual_compilacion_patente_b.pdf'

doc = SimpleDocTemplate(
    OUTPUT_PATH,
    pagesize=A4,
    leftMargin=LEFT_MARGIN,
    rightMargin=RIGHT_MARGIN,
    topMargin=TOP_MARGIN,
    bottomMargin=BOTTOM_MARGIN,
    title='Manual de Compilacion - App Patente B',
    author='Z.ai',
    creator='Z.ai',
    subject='Guia tecnica para compilar y ejecutar la aplicacion Quiz Patente B desde VSCode',
)

story = []

# ═══════════════════════════════════════════════════════
# COVER / TITLE PAGE
# ═══════════════════════════════════════════════════════
story.append(Spacer(1, 80))
title_style = ParagraphStyle(
    name='CoverTitle', fontName='LiberationSerif', fontSize=32, leading=40,
    textColor=ACCENT, alignment=TA_CENTER, spaceAfter=20
)
subtitle_style = ParagraphStyle(
    name='CoverSub', fontName='LiberationSerif', fontSize=16, leading=24,
    textColor=TEXT_MUTED, alignment=TA_CENTER, spaceAfter=12
)
meta_style = ParagraphStyle(
    name='CoverMeta', fontName='LiberationSerif', fontSize=11, leading=16,
    textColor=TEXT_MUTED, alignment=TA_CENTER
)

story.append(Paragraph('<b>Manual de Compilacion y Ejecucion</b>', title_style))
story.append(Paragraph('<b>App Quiz Patente B Italia</b>', ParagraphStyle(
    name='CoverApp', fontName='LiberationSerif', fontSize=22, leading=30,
    textColor=TEXT_PRIMARY, alignment=TA_CENTER, spaceAfter=30
)))
story.append(Spacer(1, 20))

# Accent line
line_data = [['']]
line_table = Table(line_data, colWidths=[AVAILABLE_W * 0.4], rowHeights=[3])
line_table.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, -1), ACCENT),
    ('LINEBELOW', (0, 0), (-1, -1), 0, colors.white),
    ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
]))
story.append(line_table)

story.append(Spacer(1, 30))
story.append(Paragraph('Guia Tecnica para Desarrolladores', subtitle_style))
story.append(Paragraph('Next.js 16 + React 19 + Tailwind CSS 4 + Prisma + SQLite', subtitle_style))
story.append(Spacer(1, 40))
story.append(Paragraph('Fecha: Mayo 2026', meta_style))
story.append(Paragraph('Version: 0.2.0', meta_style))
story.append(Paragraph('Stack: Next.js 16.1 / Turbopack / App Router', meta_style))

story.append(PageBreak())

# ═══════════════════════════════════════════════════════
# TABLE OF CONTENTS
# ═══════════════════════════════════════════════════════
story.append(Paragraph('<b>Tabla de Contenidos</b>', ParagraphStyle(
    name='TOCTitle', fontName='LiberationSerif', fontSize=20, leading=28,
    textColor=ACCENT, spaceBefore=10, spaceAfter=20
)))

toc_items = [
    ('1', 'Descripcion del Proyecto'),
    ('2', 'Requisitos Previos'),
    ('3', 'Estructura del Proyecto'),
    ('4', 'Instalacion y Configuracion Inicial'),
    ('5', 'Comandos Principales (package.json)'),
    ('6', 'Base de Datos (Prisma + SQLite)'),
    ('7', 'Variables de Entorno'),
    ('8', 'Arquitectura de la Aplicacion'),
    ('9', 'Componentes Principales'),
    ('10', 'Rutas API'),
    ('11', 'Gestion de Estado (Zustand)'),
    ('12', 'Sistema de Autenticacion'),
    ('13', 'Ejecucion en Modo Desarrollo (VSCode)'),
    ('14', 'Compilacion para Produccion'),
    ('15', 'Solucion de Problemas Comunes'),
    ('16', 'Notas sobre el Componente TourGuide'),
]

toc_style = ParagraphStyle(
    name='TOCItem', fontName='LiberationSerif', fontSize=11, leading=22,
    textColor=TEXT_PRIMARY, leftIndent=20
)
for num, title in toc_items:
    story.append(Paragraph(f'<b>{num}.</b>  {title}', toc_style))

story.append(PageBreak())

# ═══════════════════════════════════════════════════════
# 1. DESCRIPCION DEL PROYECTO
# ═══════════════════════════════════════════════════════
story.append(h1('1. Descripcion del Proyecto'))
story.append(p(
    'La aplicacion <b>Quiz Patente B Italia</b> es un simulador interactivo del examen teorico de conducir '
    'italiano (Patente B), disenado como una Progressive Web App (PWA) bilingue en italiano y espanol. '
    'Incluye mas de 700 preguntas oficiales actualizadas, 13 categorias tematicas, 226 senales de trafico '
    'con imagenes, un diccionario visual con flashcards, sistema de gamificacion (XP, rachas, vidas), '
    'autenticacion de usuarios con sincronizacion cloud, y un sistema de guia interactiva (tour) para '
    'nuevos usuarios.'
))
story.append(p(
    'El proyecto utiliza el framework Next.js 16.1 con Turbopack como bundler de desarrollo, React 19 '
    'para la interfaz de usuario, Tailwind CSS 4 para el sistema de estilos, Zustand para la gestion de '
    'estado del lado del cliente, Prisma ORM con SQLite para la persistencia de datos en el servidor, y '
    'shadcn/ui como libreria de componentes. La aplicacion esta disenada con un enfoque mobile-first, '
    'soportando modo oscuro y claro, y funciona completamente offline gracias a un Service Worker.'
))

story.append(Spacer(1, 10))
story.append(make_table(
    ['Parametro', 'Valor'],
    [
        ['Nombre del proyecto', 'nextjs_tailwind_shadcn_ts'],
        ['Version', '0.2.0'],
        ['Framework', 'Next.js 16.1 (App Router + Turbopack)'],
        ['UI Framework', 'React 19'],
        ['Estilos', 'Tailwind CSS 4 + tw-animate-css'],
        ['Componentes', 'shadcn/ui (Radix UI)'],
        ['Estado', 'Zustand 5 con persist en localStorage'],
        ['Base de datos', 'SQLite via Prisma 6'],
        ['Runtime', 'Bun (gestor de paquetes)'],
        ['Puerto de desarrollo', '3000'],
        ['Modo de salida', 'standalone'],
    ],
    col_ratios=[0.35, 0.65]
))
story.append(Paragraph('Tabla 1: Parametros generales del proyecto', caption_style))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 2. REQUISITOS PREVIOS
# ═══════════════════════════════════════════════════════
story.append(h1('2. Requisitos Previos'))
story.append(p(
    'Antes de comenzar a trabajar con el proyecto, asegurese de tener instaladas las siguientes '
    'herramientas en su sistema. Todas son necesarias para el correcto funcionamiento del entorno de '
    'desarrollo, la compilacion y la ejecucion de la aplicacion tanto en modo desarrollo como en produccion.'
))

story.append(h2('2.1 Herramientas Obligatorias'))
story.append(make_table(
    ['Herramienta', 'Version Minima', 'Proposito'],
    [
        ['Node.js', '18.x o superior', 'Runtime de JavaScript para Next.js'],
        ['Bun', '1.x', 'Gestor de paquetes y runtime alternativo'],
        ['Git', '2.x', 'Control de versiones'],
        ['VSCode', '1.85+', 'Editor de codigo recomendado'],
    ],
    col_ratios=[0.25, 0.25, 0.50]
))
story.append(Paragraph('Tabla 2: Herramientas obligatorias', caption_style))

story.append(h2('2.2 Extensiones Recomendadas para VSCode'))
story.append(p(
    'Para una experiencia de desarrollo optima con Next.js y TypeScript, se recomienda instalar las '
    'siguientes extensiones en Visual Studio Code. Estas extensiones proporcionan resaltado de sintaxis, '
    'autocompletado inteligente, formateo automatico y herramientas de depuracion que agilizan '
    'significativamente el flujo de trabajo diario.'
))
story.append(bullet('<b>ES7+ React/Redux/React-Native snippets</b> - Snippets de codigo para React'))
story.append(bullet('<b>Tailwind CSS IntelliSense</b> - Autocompletado de clases Tailwind'))
story.append(bullet('<b>Prisma</b> - Soporte para esquemas Prisma'))
story.append(bullet('<b>Prettier - Code formatter</b> - Formateo automatico'))
story.append(bullet('<b>Error Lens</b> - Muestra errores inline'))
story.append(bullet('<b>Thunder Client</b> - Cliente HTTP para probar APIs'))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 3. ESTRUCTURA DEL PROYECTO
# ═══════════════════════════════════════════════════════
story.append(h1('3. Estructura del Proyecto'))
story.append(p(
    'A continuacion se detalla la estructura de directorios y archivos principales del proyecto. '
    'Comprender esta estructura es fundamental para navegar eficientemente por el codigo, localizar '
    'componentes especificos y realizar modificaciones sin romper dependencias existentes. La raiz del '
    'proyecto se encuentra en <font name="DejaVuMono">/home/z/my-project/</font>.'
))
story.append(code_block(
    'patente-b/\n'
    '  src/\n'
    '    app/                    # App Router de Next.js\n'
    '      page.tsx              # Pagina principal (cliente)\n'
    '      layout.tsx            # Layout raiz con fuentes y providers\n'
    '      globals.css           # Estilos globales + animaciones\n'
    '      error.tsx             # Error boundary a nivel de pagina\n'
    '      global-error.tsx      # Error boundary global\n'
    '      api/                  # Rutas API (backend)\n'
    '        route.ts            # GET /api (health check)\n'
    '        auth/               # Autenticacion\n'
    '          register/route.ts # POST registro\n'
    '          login/route.ts    # POST login\n'
    '          me/route.ts       # GET usuario actual\n'
    '          logout/route.ts   # POST cerrar sesion\n'
    '        quiz-history/route.ts # POST historial de quizzes\n'
    '        progress/\n'
    '          sync/route.ts     # POST sincronizar progreso\n'
    '          load/route.ts     # GET cargar progreso\n'
    '    components/\n'
    '      quiz/                 # Componentes de la app\n'
    '        HomeScreen.tsx      # Dashboard principal\n'
    '        QuizScreen.tsx      # Pantalla de quiz\n'
    '        ResultsScreen.tsx   # Resultados del quiz\n'
    '        StudyScreen.tsx     # Modo estudio por tema\n'
    '        DictionaryScreen.tsx # Diccionario de senales\n'
    '        SettingsScreen.tsx  # Configuracion y game over\n'
    '        AuthScreen.tsx      # Login y registro\n'
    '        ProfileScreen.tsx   # Perfil de usuario\n'
    '        TourGuide.tsx       # Guia interactiva\n'
    '        VisualRenderer.tsx  # Render de imagenes\n'
    '      ui/                   # Componentes shadcn/ui\n'
    '      ThemeProvider.tsx     # Provider de tema (next-themes)\n'
    '    lib/\n'
    '      store.ts             # Estado global (Zustand)\n'
    '      auth.ts              # Utilidades de autenticacion\n'
    '      db.ts                # Cliente Prisma singleton\n'
    '      utils.ts             # Utilidades generales\n'
    '      audio.ts             # Funciones de audio\n'
    '      data/\n'
    '        questions.ts       # 700+ preguntas del quiz\n'
    '        categories.ts      # 13 categorias tematicas\n'
    '        translations.ts    # Traducciones IT/ES\n'
    '        traffic-signs.json # 226 senales de trafico\n'
    '    hooks/                 # Custom hooks\n'
    '  prisma/\n'
    '    schema.prisma          # Esquema de base de datos\n'
    '  db/\n'
    '    custom.db              # Base de datos SQLite\n'
    '  public/                  # Assets estaticos\n'
    '    signs/                 # Imagenes de senales\n'
    '    icons/                 # Iconos PWA\n'
    '  .env                     # Variables de entorno\n'
    '  next.config.ts           # Configuracion de Next.js\n'
    '  tsconfig.json            # Configuracion TypeScript\n'
    '  package.json             # Dependencias y scripts\n'
    '  tailwind.config.ts       # Configuracion Tailwind'
))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 4. INSTALACION Y CONFIGURACION INICIAL
# ═══════════════════════════════════════════════════════
story.append(h1('4. Instalacion y Configuracion Inicial'))
story.append(p(
    'Siga estos pasos en orden para configurar el proyecto desde cero en su equipo local. Cada paso es '
    'necesario y debe ejecutarse secuencialmente. Si ya tiene el proyecto clonado, puede omitir los '
    'primeros pasos e ir directamente a la instalacion de dependencias.'
))

story.append(h2('4.1 Clonar el Repositorio'))
story.append(p(
    'Si el proyecto esta hospedado en un repositorio Git, clone el codigo fuente en su maquina local. '
    'Si ya tiene los archivos del proyecto en su equipo, puede saltar este paso y navegar directamente '
    'al directorio del proyecto.'
))
story.append(code_block(
    '# Clonar el repositorio (si aplica)\n'
    'git clone &lt;url-del-repositorio&gt;\n'
    'cd patente-b\n'
    '\n'
    '# O simplemente navegar al directorio del proyecto\n'
    'cd /home/z/my-project'
))

story.append(h2('4.2 Instalar Dependencias'))
story.append(p(
    'El proyecto utiliza Bun como gestor de paquetes principal. Ejecute el siguiente comando para instalar '
    'todas las dependencias listadas en package.json. Esto descargara e instalara automaticamente Next.js, '
    'React, Tailwind CSS, Prisma, Zustand, y todas las demas librerias necesarias. El proceso puede tardar '
    'entre 1 y 3 minutos dependiendo de la velocidad de su conexion a Internet.'
))
story.append(code_block(
    '# Instalar dependencias con Bun\n'
    'bun install\n'
    '\n'
    '# Alternativa con npm (si Bun no esta disponible)\n'
    'npm install'
))

story.append(h2('4.3 Configurar la Base de Datos'))
story.append(p(
    'El proyecto utiliza Prisma ORM con SQLite como motor de base de datos. La base de datos se almacena '
    'en el archivo <font name="DejaVuMono">db/custom.db</font>. Antes de ejecutar la aplicacion por primera '
    'vez, es necesario generar el cliente de Prisma y crear las tablas en la base de datos. Estos comandos '
    'solo necesitan ejecutarse una vez, pero son seguros de ejecutar repetidamente sin perder datos.'
))
story.append(code_block(
    '# Generar el cliente Prisma (necesario despues de instalar)\n'
    'bun run db:generate\n'
    '\n'
    '# Crear/actualizar las tablas en la base de datos\n'
    'bun run db:push\n'
    '\n'
    '# (Opcional) Ver la base de datos en Prisma Studio\n'
    'npx prisma studio'
))

story.append(h2('4.4 Verificar la Variable de Entorno'))
story.append(p(
    'El archivo <font name="DejaVuMono">.env</font> en la raiz del proyecto contiene la unica variable de '
    'entorno requerida: <font name="DejaVuMono">DATABASE_URL</font>. Esta variable apunta al archivo de la '
    'base de datos SQLite. Verifique que el archivo exista y contenga la ruta correcta. Ademas, la clave '
    'de autenticacion <font name="DejaVuMono">AUTH_SECRET</font> se utiliza internamente con un valor por '
    'defecto si no esta definida en el entorno.'
))
story.append(code_block(
    '# Contenido del archivo .env\n'
    'DATABASE_URL=file:/home/z/my-project/db/custom.db\n'
    '\n'
    '# Para verificar el contenido del archivo:\n'
    'cat .env'
))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 5. COMANDOS PRINCIPALES
# ═══════════════════════════════════════════════════════
story.append(h1('5. Comandos Principales (package.json)'))
story.append(p(
    'A continuacion se describen todos los scripts definidos en el archivo package.json del proyecto. '
    'Estos comandos cubren todo el ciclo de vida de desarrollo: desde la ejecucion en modo desarrollo '
    'hasta la compilacion para produccion y la gestion de la base de datos. Todos los comandos se '
    'ejecutan utilizando Bun como runtime, pero tambien son compatibles con npm.'
))

story.append(make_table(
    ['Comando', 'Script', 'Descripcion'],
    [
        ['bun run dev', 'next dev -p 3000', 'Inicia el servidor de desarrollo con Turbopack en el puerto 3000. El log se guarda en dev.log.'],
        ['bun run build', 'next build && cp...', 'Compila la aplicacion para produccion y copia archivos standalone.'],
        ['bun run start', 'NODE_ENV=production bun ...', 'Ejecuta la build de produccion usando el servidor standalone.'],
        ['bun run lint', 'eslint .', 'Ejecuta el linter ESLint para verificar la calidad del codigo.'],
        ['bun run db:push', 'prisma db push', 'Sincroniza el esquema Prisma con la base de datos SQLite.'],
        ['bun run db:generate', 'prisma generate', 'Genera el cliente TypeScript de Prisma.'],
        ['bun run db:migrate', 'prisma migrate dev', 'Crea y aplica migraciones (desarrollo).'],
        ['bun run db:reset', 'prisma migrate reset', 'Resetea la base de datos (elimina todos los datos).'],
    ],
    col_ratios=[0.18, 0.27, 0.55]
))
story.append(Paragraph('Tabla 3: Comandos disponibles en package.json', caption_style))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 6. BASE DE DATOS
# ═══════════════════════════════════════════════════════
story.append(h1('6. Base de Datos (Prisma + SQLite)'))
story.append(p(
    'La aplicacion utiliza Prisma como ORM (Object-Relational Mapper) con SQLite como motor de base de '
    'datos. SQLite es ideal para aplicaciones de este tamano porque no requiere un servidor de base de '
    'datos separado, los datos se almacenan en un unico archivo, y ofrece un rendimiento excelente para '
    'lecturas y escrituras de baja concurrencia. Prisma proporciona tipado seguro, migraciones automaticas '
    'y un cliente generado que previene errores de SQL en tiempo de compilacion.'
))

story.append(h2('6.1 Esquema de Base de Datos'))
story.append(p(
    'El esquema de la base de datos consta de tres modelos principales: User, QuizHistory y UserProgress. '
    'Estos modelos gestionan la autenticacion de usuarios, el historial de examenes realizados y el '
    'seguimiento del progreso de aprendizaje respectivamente. A continuacion se detalla cada modelo.'
))

story.append(h3('Modelo User'))
story.append(p(
    'El modelo User almacena la informacion de autenticacion de cada usuario registrado. Incluye un '
    'identificador unico generado automaticamente (cuid), un nombre de usuario que debe ser unico, un '
    'email opcional, un hash de la contrasena generado con scrypt, un nombre para mostrar opcional, y '
    'marcas de tiempo de creacion y actualizacion. Cada usuario puede tener multiples registros en el '
    'historial de quizzes y un unico registro de progreso.'
))

story.append(h3('Modelo QuizHistory'))
story.append(p(
    'El modelo QuizHistory registra cada sesion de quiz completada por un usuario. Almacena el modo de '
    'quiz (exam, practice, study), el numero total de preguntas, las respuestas correctas, los errores, '
    'el tiempo empleado en segundos, si el quiz fue aprobado (maximo 4 errores para aprobar), y la fecha '
    'de finalizacion. Esta relacionado con el modelo User mediante una clave foranea con eliminacion en '
    'cascada, lo que significa que al eliminar un usuario se eliminan todos sus registros de quiz.'
))

story.append(h3('Modelo UserProgress'))
story.append(p(
    'El modelo UserProgress gestiona el estado de gamificacion y aprendizaje del usuario. Incluye puntos '
    'de experiencia (XP), racha de dias consecutivos, vidas restantes (maximo 5), estadisticas de '
    'respuestas, senales aprendidas, puntuacion del quiz de senales, estrellas por categoria, y marcadores '
    '(bookmarks) de preguntas guardadas. Tiene una relacion uno-a-uno con el modelo User a traves de un '
    'campo userId unico.'
))

story.append(make_table(
    ['Modelo', 'Campos Principales', 'Relacion'],
    [
        ['User', 'id, username, email, passwordHash, displayName', 'Has many QuizHistory, Has one UserProgress'],
        ['QuizHistory', 'id, userId, mode, totalQuestions, correctAnswers, errors, passed', 'Belongs to User'],
        ['UserProgress', 'id, userId, xp, streak, lives, answered, correct', 'Belongs to User'],
    ],
    col_ratios=[0.18, 0.47, 0.35]
))
story.append(Paragraph('Tabla 4: Modelos de la base de datos', caption_style))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 7. VARIABLES DE ENTORNO
# ═══════════════════════════════════════════════════════
story.append(h1('7. Variables de Entorno'))
story.append(p(
    'El proyecto utiliza variables de entorno para configurar parametros sensibles o especificos del '
    'entorno de ejecucion. A continuacion se listan todas las variables utilizadas, su proposito y los '
    'valores por defecto en caso de no estar definidas.'
))

story.append(make_table(
    ['Variable', 'Valor por Defecto', 'Descripcion'],
    [
        ['DATABASE_URL', 'file:/home/z/my-project/db/custom.db', 'Ruta al archivo de base de datos SQLite (requerida)'],
        ['AUTH_SECRET', 'patente-b-dev-secret-key-2025', 'Clave secreta para firmar tokens de autenticacion'],
        ['NODE_ENV', 'development', 'Entorno de ejecucion (development/production)'],
    ],
    col_ratios=[0.22, 0.40, 0.38]
))
story.append(Paragraph('Tabla 5: Variables de entorno del proyecto', caption_style))

story.append(p(
    '<b>Importante:</b> En un entorno de produccion real, la variable AUTH_SECRET debe cambiarse a un '
    'valor aleatorio seguro y nunca debe ser expuesta en el codigo fuente o en repositorios publicos. '
    'La variable DATABASE_URL debe apuntar a una ruta absoluta valida en el servidor donde se ejecuta '
    'la aplicacion.'
))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 8. ARQUITECTURA DE LA APLICACION
# ═══════════════════════════════════════════════════════
story.append(h1('8. Arquitectura de la Aplicacion'))
story.append(p(
    'La aplicacion sigue el patron de arquitectura del App Router de Next.js, donde cada archivo en el '
    'directorio <font name="DejaVuMono">src/app/</font> se convierte automaticamente en una ruta de la '
    'aplicacion. El enrutamiento es completamente del lado del cliente gracias a la directiva '
    '<font name="DejaVuMono">use client</font> en la pagina principal, y la navegacion entre pantallas '
    'se gestiona mediante el estado global de Zustand en lugar del enrutador de Next.js.'
))

story.append(h2('8.1 Flujo de Navegacion'))
story.append(p(
    'La aplicacion utiliza un sistema de navegacion basado en estado en lugar del enrutador tradicional '
    'de Next.js. El store de Zustand mantiene un campo <font name="DejaVuMono">screen</font> que determina '
    'que componente se renderiza en cada momento. Las pantallas disponibles son: home (dashboard principal), '
    'quiz (pantalla de examen), results (resultados), study (modo estudio), dictionary (diccionario de '
    'senales), settings (configuracion), gameover (sin vidas), login (autenticacion) y profile (perfil). '
    'Este enfoque permite transiciones instantaneas entre pantallas sin recargas de pagina y facilita la '
    'persistencia del estado en localStorage.'
))

story.append(h2('8.2 Configuracion de Next.js'))
story.append(p(
    'El archivo <font name="DejaVuMono">next.config.ts</font> define tres configuraciones clave: '
    '<font name="DejaVuMono">output: "standalone"</font> genera una build independiente que incluye '
    'todas las dependencias necesarias para ejecutarse sin el directorio node_modules completo; '
    '<font name="DejaVuMono">typescript.ignoreBuildErrors: true</font> permite compilar incluso con '
    'errores de tipo leves (util durante el desarrollo); y '
    '<font name="DejaVuMono">reactStrictMode: false</font> desactiva el modo estricto para evitar '
    'doble renderizado en desarrollo que podria causar efectos secundarios no deseados con el estado '
    'persistente de Zustand. Ademas, <font name="DejaVuMono">allowedDevOrigins</font> permite el acceso '
    'desde dominios de vista previa.'
))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 9. COMPONENTES PRINCIPALES
# ═══════════════════════════════════════════════════════
story.append(h1('9. Componentes Principales'))
story.append(p(
    'Los componentes de la aplicacion se encuentran en el directorio '
    '<font name="DejaVuMono">src/components/quiz/</font> y cada uno corresponde a una pantalla '
    'funcional de la aplicacion. Todos son componentes de cliente (marcados con '
    '<font name="DejaVuMono">use client</font>) ya que dependen de interactividad del navegador, '
    'acceso al estado global de Zustand, o APIs del navegador como window y document.'
))

story.append(make_table(
    ['Componente', 'Pantalla', 'Funcionalidad'],
    [
        ['HomeScreen.tsx', 'home', 'Dashboard con modos de quiz, estadisticas, slider de categorias, y barra de progreso'],
        ['QuizScreen.tsx', 'quiz', 'Examen interactivo con temporizador, opciones, y explicaciones'],
        ['ResultsScreen.tsx', 'results', 'Resumen de resultados con aprobado/reprobado y revision de errores'],
        ['StudyScreen.tsx', 'study', 'Estudio por tema con explicaciones detalladas y flashcards'],
        ['DictionaryScreen.tsx', 'dictionary', 'Diccionario de 226 senales con imagenes, flashcards y quiz'],
        ['SettingsScreen.tsx', 'settings', 'Configuracion de timer, explicaciones, vibracion, y aleatoriedad'],
        ['AuthScreen.tsx', 'login', 'Registro e inicio de sesion de usuarios'],
        ['ProfileScreen.tsx', 'profile', 'Perfil de usuario con estadisticas avanzadas'],
        ['TourGuide.tsx', '(overlay)', 'Guia interactiva de 11 pasos para nuevos usuarios'],
    ],
    col_ratios=[0.22, 0.13, 0.65]
))
story.append(Paragraph('Tabla 6: Componentes principales de la aplicacion', caption_style))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 10. RUTAS API
# ═══════════════════════════════════════════════════════
story.append(h1('10. Rutas API'))
story.append(p(
    'La aplicacion expone varias rutas API bajo el prefijo <font name="DejaVuMono">/api/</font> que '
    'implementan la logica del backend. Estas rutas manejan la autenticacion de usuarios, el registro '
    'de historial de quizzes, y la sincronizacion del progreso entre el cliente y el servidor. Todas '
    'las rutas protegidas requieren un token de autenticacion en el header '
    '<font name="DejaVuMono">Authorization: Bearer &lt;token&gt;</font>.'
))

story.append(make_table(
    ['Ruta', 'Metodo', 'Descripcion'],
    [
        ['/api', 'GET', 'Health check del servidor, devuelve estado de la base de datos'],
        ['/api/auth/register', 'POST', 'Registra un nuevo usuario (username, password)'],
        ['/api/auth/login', 'POST', 'Autentica un usuario y devuelve un token JWT'],
        ['/api/auth/me', 'GET', 'Obtiene los datos del usuario autenticado'],
        ['/api/auth/logout', 'POST', 'Cierra la sesion del usuario'],
        ['/api/quiz-history', 'POST', 'Guarda el resultado de un quiz completado'],
        ['/api/progress/sync', 'POST', 'Sincroniza el progreso del cliente al servidor'],
        ['/api/progress/load', 'GET', 'Carga el progreso del servidor al cliente'],
    ],
    col_ratios=[0.28, 0.12, 0.60]
))
story.append(Paragraph('Tabla 7: Rutas API del backend', caption_style))

story.append(p(
    'El sistema de autenticacion utiliza tokens HMAC-SHA256 generados con el modulo crypto de Node.js. '
    'Los tokens tienen una validez de 30 dias y contienen el ID del usuario y una marca de tiempo. '
    'Las contrasenas se almacenan como hash scrypt con salt aleatorio, lo que proporciona una proteccion '
    'robusta contra ataques de fuerza bruta y rainbow tables.'
))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 11. GESTION DE ESTADO
# ═══════════════════════════════════════════════════════
story.append(h1('11. Gestion de Estado (Zustand)'))
story.append(p(
    'El estado global de la aplicacion se gestiona con Zustand 5, una libreria de gestion de estado '
    'ligera y eficiente. El store se define en <font name="DejaVuMono">src/lib/store.ts</font> y utiliza '
    'el middleware <font name="DejaVuMono">persist</font> para serializar automaticamente los datos '
    'relevantes en localStorage bajo la clave <font name="DejaVuMono">patente-b-storage</font>. '
    'Esto permite que el estado sobreviva a recargas de pagina y cierre del navegador, proporcionando '
    'una experiencia similar a una aplicacion nativa.'
))

story.append(h2('11.1 Campos del Estado'))
story.append(p(
    'El store de Zustand contiene todos los datos necesarios para el funcionamiento de la aplicacion, '
    'organizados en categorias logicas. Los campos persistidos incluyen idioma, configuracion, '
    'estadisticas de gamificacion, marcadores, senales aprendidas, progreso general, estrellas por '
    'categoria, datos de autenticacion, y el estado del tour guiado. Los campos no persistidos incluyen '
    'el estado del quiz actual, la pantalla activa, y el flag de hidratacion.'
))

story.append(make_table(
    ['Categoria', 'Campos', 'Persistido'],
    [
        ['Idioma', 'lang (it/es)', 'Si'],
        ['Configuracion', 'settings (timer, explanations, vibration, shuffle)', 'Si'],
        ['Gamificacion', 'xp, streak, lives', 'Si'],
        ['Marcadores', 'bookmarks (array de indices)', 'Si'],
        ['Senales', 'learnedSigns, signQuizScore', 'Si'],
        ['Progreso', 'progress (answered, correct, total)', 'Si'],
        ['Categorias', 'stars (Record de catId a estrellas)', 'Si'],
        ['Quiz actual', 'quiz (questions, mode, current, selected...)', 'No'],
        ['Navegacion', 'screen (home/quiz/results/...)', 'No'],
        ['Autenticacion', 'user, token, isAuthenticated, isLoadingAuth', 'Si'],
        ['Tour', 'tourCompleted', 'Si'],
        ['Hidratacion', '_hasHydrated', 'No'],
    ],
    col_ratios=[0.20, 0.60, 0.20]
))
story.append(Paragraph('Tabla 8: Campos del store de Zustand', caption_style))

story.append(h2('11.2 Hidratacion Segura para SSR'))
story.append(p(
    'Dado que la aplicacion se ejecuta en un entorno Next.js con Server-Side Rendering (SSR), el store '
    'implementa un mecanismo de hidratacion segura. Cuando se ejecuta en el servidor '
    '(<font name="DejaVuMono">typeof window === undefined</font>), el middleware persist utiliza un '
    'storage simulado (no-op) que no accede a localStorage. Una vez en el cliente, se utiliza el '
    'localStorage real. El flag <font name="DejaVuMono">_hasHydrated</font> se establece en true cuando '
    'la rehidratacion se completa, y la pagina principal muestra una pantalla de carga animada hasta '
    'que este proceso finaliza, evitando asi parpadeos o inconsistencias visuales durante la hidratacion.'
))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 12. SISTEMA DE AUTENTICACION
# ═══════════════════════════════════════════════════════
story.append(h1('12. Sistema de Autenticacion'))
story.append(p(
    'La aplicacion implementa un sistema de autenticacion personalizado sin depender de proveedores '
    'externos. El flujo completo de autenticacion abarca el registro de usuarios, el inicio de sesion, '
    'la verificacion de tokens en cada peticion protegida, y el cierre de sesion. Toda la logica '
    'criptografica se implementa en <font name="DejaVuMono">src/lib/auth.ts</font> utilizando el modulo '
    'crypto nativo de Node.js, lo que garantiza un rendimiento optimo y seguridad de nivel empresarial.'
))

story.append(h2('12.1 Flujo de Autenticacion'))
story.append(p(
    'El flujo comienza cuando un usuario se registra proporcionando un nombre de usuario y una '
    'contrasena. La contrasena se hashea utilizando scrypt con un salt aleatorio de 16 bytes, y el '
    'resultado se almacena como <font name="DejaVuMono">salt:hash</font> en la base de datos. Al '
    'iniciar sesion, la contrasena proporcionada se hashea con el mismo salt y se compara de forma '
    'segura utilizando <font name="DejaVuMono">timingSafeEqual</font> para prevenir ataques de timing. '
    'Si la autenticacion es exitosa, se genera un token HMAC-SHA256 que contiene el ID del usuario y '
    'una marca de tiempo, codificado en base64. Este token se envia al cliente y se almacena en el '
    'store de Zustand y en localStorage para sesiones persistentes.'
))

story.append(h2('12.2 Verificacion de Token'))
story.append(p(
    'En cada peticion a una ruta API protegida, el token se extrae del header Authorization, se decodifica '
    'de base64, se verifica la firma HMAC-SHA256, y se comprueba que no haya expirado (30 dias desde la '
    'emision). Si el token es valido, se extrae el ID del usuario y se buscan sus datos en la base de '
    'datos. Si el token es invalido o ha expirado, se devuelve un error 401 Unauthorized. Al iniciar la '
    'aplicacion, el cliente verifica automaticamente el token almacenado contra el endpoint '
    '<font name="DejaVuMono">/api/auth/me</font> para determinar si la sesion sigue activa.'
))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 13. EJECUCION EN MODO DESARROLLO
# ═══════════════════════════════════════════════════════
story.append(h1('13. Ejecucion en Modo Desarrollo (VSCode)'))
story.append(p(
    'A continuacion se detallan los pasos exactos para compilar y ejecutar la aplicacion en modo '
    'desarrollo desde Visual Studio Code. Este es el flujo de trabajo principal para desarrollar y '
    'depurar la aplicacion. Siga estos pasos en orden y verifique cada uno antes de continuar con '
    'el siguiente.'
))

story.append(h2('13.1 Paso 1: Abrir el Proyecto en VSCode'))
story.append(code_block(
    '# Opcion A: Desde la terminal\n'
    'cd /home/z/my-project\n'
    'code .\n'
    '\n'
    '# Opcion B: Desde VSCode\n'
    '# File > Open Folder > Seleccionar /home/z/my-project'
))

story.append(h2('13.2 Paso 2: Abrir la Terminal Integrada'))
story.append(p(
    'En VSCode, abra la terminal integrada utilizando el atajo de teclado '
    '<font name="DejaVuMono">Ctrl + `</font> (backtick) o navegando al menu '
    'Terminal > New Terminal. Asegurese de que la terminal este ubicada en el '
    'directorio raiz del proyecto.'
))

story.append(h2('13.3 Paso 3: Instalar Dependencias (Primera Vez)'))
story.append(code_block(
    'bun install'
))
story.append(p(
    'Este comando instala todas las dependencias listadas en package.json. Solo es necesario ejecutarlo '
    'la primera vez o cuando se agregan nuevas dependencias. Si Bun no esta instalado, puede utilizar '
    '<font name="DejaVuMono">npm install</font> como alternativa.'
))

story.append(h2('13.4 Paso 4: Configurar la Base de Datos (Primera Vez)'))
story.append(code_block(
    '# Generar el cliente Prisma\n'
    'bun run db:generate\n'
    '\n'
    '# Crear las tablas en SQLite\n'
    'bun run db:push'
))

story.append(h2('13.5 Paso 5: Iniciar el Servidor de Desarrollo'))
story.append(code_block(
    '# Iniciar el servidor en el puerto 3000\n'
    'bun run dev'
))
story.append(p(
    'Este comando inicia el servidor de desarrollo de Next.js con Turbopack en el puerto 3000. '
    'Turbopack es el bundler de nueva generacion de Vercel que proporciona recargas en caliente '
    'significativamente mas rapidas que Webpack. El servidor se reinicia automaticamente cuando se '
    'realizan cambios en los archivos fuente. Los logs de la sesion se guardan en el archivo '
    '<font name="DejaVuMono">dev.log</font> en la raiz del proyecto para facilitar la depuracion.'
))

story.append(h2('13.6 Paso 6: Acceder a la Aplicacion'))
story.append(code_block(
    '# En el navegador, abrir:\n'
    'http://localhost:3000'
))
story.append(p(
    'La aplicacion deberia cargar mostrando la pantalla principal con el dashboard del Quiz Patente B. '
    'Si es la primera vez que accede, se iniciara automaticamente la guia interactiva (TourGuide) que '
    'le mostrara las funcionalidades principales de la aplicacion paso a paso.'
))

story.append(h2('13.7 Depuracion en VSCode'))
story.append(p(
    'Para depurar la aplicacion directamente desde VSCode, puede crear un archivo de configuracion '
    'de launch. Esto permite establecer breakpoints en el codigo del cliente, inspeccionar variables, '
    'y analizar el flujo de ejecucion paso a paso. Cree el archivo '
    '<font name="DejaVuMono">.vscode/launch.json</font> con la siguiente configuracion:'
))
story.append(code_block(
    '{\n'
    '  "version": "0.2.0",\n'
    '  "configurations": [\n'
    '    {\n'
    '      "name": "Next.js: debug client-side",\n'
    '      "type": "chrome",\n'
    '      "request": "launch",\n'
    '      "url": "http://localhost:3000",\n'
    '      "webRoot": "${workspaceFolder}"\n'
    '    },\n'
    '    {\n'
    '      "name": "Next.js: debug server-side",\n'
    '      "type": "node",\n'
    '      "request": "launch",\n'
    '      "command": "bun run dev",\n'
    '      "cwd": "${workspaceFolder}"\n'
    '    }\n'
    '  ]\n'
    '}'
))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 14. COMPILACION PARA PRODUCCION
# ═══════════════════════════════════════════════════════
story.append(h1('14. Compilacion para Produccion'))
story.append(p(
    'Cuando la aplicacion esta lista para desplegarse en un servidor de produccion, es necesario '
    'compilarla utilizando el comando de build. Este proceso optimiza el codigo, elimina dependencias '
    'de desarrollo, y genera una version standalone que puede ejecutarse independientemente sin necesidad '
    'del directorio node_modules completo.'
))

story.append(h2('14.1 Compilar'))
story.append(code_block(
    '# Compilar para produccion\n'
    'bun run build'
))
story.append(p(
    'Este comando ejecuta <font name="DejaVuMono">next build</font> seguido de la copia de los '
    'archivos estaticos y publicos al directorio standalone. La compilacion genera los siguientes '
    'directorios dentro de <font name="DejaVuMono">.next/</font>: standalone (servidor independiente), '
    'static (archivos estaticos optimizados), y server (codigo del servidor compilado). Si la '
    'compilacion falla, verifique la seccion de solucion de problemas mas adelante en este manual.'
))

story.append(h2('14.2 Ejecutar en Produccion'))
story.append(code_block(
    '# Ejecutar la build de produccion\n'
    'bun run start'
))
story.append(p(
    'Este comando ejecuta el servidor standalone generado por la compilacion. La aplicacion se '
    'ejecutara en el puerto 3000 por defecto. Para cambiar el puerto, establezca la variable de '
    'entorno PORT antes de ejecutar el comando. En un entorno de produccion real, se recomienda '
    'utilizar un proxy inverso como Caddy o Nginx para manejar SSL, compresion y balanceo de carga.'
))

story.append(h2('14.3 Proxy Inverso (Caddy)'))
story.append(p(
    'El proyecto incluye un archivo <font name="DejaVuMono">Caddyfile</font> configurado para actuar '
    'como proxy inverso en el puerto 81, redirigiendo las peticiones al servidor Next.js en el puerto '
    '3000. Caddy gestiona automaticamente los certificados SSL y proporciona compresion HTTP. Esta '
    'configuracion es ideal para despliegues en servidores VPS o en entornos de staging.'
))
story.append(code_block(
    '# Caddyfile - Proxy inverso al puerto 3000\n'
    ':81 {\n'
    '    reverse_proxy localhost:3000 {\n'
    '        header_up Host {host}\n'
    '        header_up X-Forwarded-For {remote_host}\n'
    '        header_up X-Forwarded-Proto {scheme}\n'
    '    }\n'
    '}'
))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 15. SOLUCION DE PROBLEMAS
# ═══════════════════════════════════════════════════════
story.append(h1('15. Solucion de Problemas Comunes'))
story.append(p(
    'A continuacion se describen los problemas mas frecuentes que pueden surgir durante la compilacion '
    'o ejecucion de la aplicacion, junto con sus soluciones paso a paso. Si experimenta un error que no '
    'esta listado aqui, consulte los logs del servidor para obtener mas detalles.'
))

story.append(h2('15.1 Error: "Application error: a client-side exception has occurred"'))
story.append(p(
    'Este es el error mas comun en la aplicacion y generalmente se debe a uno de los siguientes problemas: '
    'componentes que acceden a APIs del navegador (window, document) durante el renderizado del lado del '
    'servidor (SSR), falta de la directiva <font name="DejaVuMono">use client</font> en componentes que '
    'usan hooks, o desajustes de hidratacion entre el servidor y el cliente. La solucion principal es '
    'asegurarse de que los componentes que dependen del navegador se importen con '
    '<font name="DejaVuMono">dynamic(() =&gt; import(...), { ssr: false })</font> en la pagina principal, '
    'como ya se hace con el componente TourGuide.'
))

story.append(h2('15.2 Error: "Module not found" o dependencias faltantes'))
story.append(code_block(
    '# Solucion: Reinstalar dependencias\n'
    'rm -rf node_modules\n'
    'bun install'
))

story.append(h2('15.3 Error: "Prisma Client is not generated"'))
story.append(code_block(
    '# Solucion: Regenerar el cliente Prisma\n'
    'bun run db:generate'
))

story.append(h2('15.4 Error: Base de datos corrupta o datos inconsistentes'))
story.append(code_block(
    '# Solucion: Resetear la base de datos (CUIDADO: pierde todos los datos)\n'
    'bun run db:reset\n'
    '\n'
    '# Alternativa: Recrear las tablas sin perder configuracion\n'
    'bun run db:push'
))

story.append(h2('15.5 Error: Puerto 3000 ya en uso'))
story.append(code_block(
    '# Solucion: Encontrar y terminar el proceso que usa el puerto\n'
    'lsof -i :3000\n'
    'kill -9 &lt;PID&gt;\n'
    '\n'
    '# Alternativa: Usar un puerto diferente\n'
    'bun run dev -- -p 3001'
))

story.append(h2('15.6 Error: CSS no se aplica correctamente'))
story.append(p(
    'Si los estilos no se cargan correctamente, puede deberse a que Tailwind CSS 4 utiliza un sistema '
    'de configuracion diferente a versiones anteriores. Verifique que el archivo '
    '<font name="DejaVuMono">globals.css</font> contenga la directiva '
    '<font name="DejaVuMono">@import "tailwindcss"</font> en la primera linea, y que el archivo '
    '<font name="DejaVuMono">postcss.config.mjs</font> este correctamente configurado. Si el problema '
    'persiste, elimine el cache de Next.js con <font name="DejaVuMono">rm -rf .next</font> y reinicie '
    'el servidor de desarrollo.'
))
story.append(code_block(
    '# Solucion: Limpiar cache y reiniciar\n'
    'rm -rf .next\n'
    'bun run dev'
))

story.append(h2('15.7 Hidratacion: Contenido parpadea al cargar'))
story.append(p(
    'Este problema ocurre cuando el contenido renderizado en el servidor no coincide con el contenido '
    'renderizado en el cliente (hydration mismatch). Es comun con librerias como next-themes que acceden '
    'a localStorage solo en el cliente. La solucion es utilizar el hook '
    '<font name="DejaVuMono">useSyncExternalStore</font> para detectar si el componente esta montado '
    'en el cliente antes de renderizar contenido dependiente del navegador. El proyecto ya implementa '
    'este patron en HomeScreen.tsx con la variable <font name="DejaVuMono">mounted</font>.'
))

story.append(Spacer(1, 18))

# ═══════════════════════════════════════════════════════
# 16. NOTAS SOBRE EL COMPONENTE TOURGUIDE
# ═══════════════════════════════════════════════════════
story.append(h1('16. Notas sobre el Componente TourGuide'))
story.append(p(
    'El componente TourGuide es uno de los mas complejos de la aplicacion y requiere atencion especial '
    'durante el desarrollo y la modificacion. Este componente implementa una guia interactiva de 11 pasos '
    'que se ejecuta automaticamente la primera vez que un usuario visita la aplicacion, y puede volver a '
    'activarse manualmente mediante un boton flotante en la esquina inferior derecha de la pantalla.'
))

story.append(h2('16.1 Carga Dinamica con SSR Deshabilitado'))
story.append(p(
    'El componente TourGuide se importa dinamicamente en <font name="DejaVuMono">page.tsx</font> utilizando '
    '<font name="DejaVuMono">dynamic(() =&gt; import("@/components/quiz/TourGuide"), { ssr: false })</font>. '
    'Esto es absolutamente necesario porque el componente accede a APIs del navegador como '
    '<font name="DejaVuMono">document.querySelector()</font>, '
    '<font name="DejaVuMono">window.addEventListener()</font>, y '
    '<font name="DejaVuMono">getBoundingClientRect()</font> que no existen en el entorno del servidor. '
    'Si se importa de forma estatica, la aplicacion lanzara un error de client-side exception durante la '
    'hidratacion. Nunca debe cambiarse esta importacion a una importacion estatica.'
))

story.append(h2('16.2 Funcionalidades del Tour'))
story.append(p(
    'El tour consta de 11 pasos que destacan diferentes elementos de la interfaz utilizando atributos '
    '<font name="DejaVuMono">data-tour</font> en los componentes. Cada paso muestra un tooltip con un '
    'titulo y una descripcion en italiano y espanol, una barra de progreso, y botones de navegacion. '
    'El tour utiliza un overlay oscuro con un efecto de spotlight (recorte transparente) alrededor del '
    'elemento destacado, y un anillo de borde pulsante para llamar la atencion. Los pasos se skip '
    'automaticamente si el elemento objetivo no se encuentra en el DOM.'
))

story.append(h2('16.3 Animaciones CSS Personalizadas'))
story.append(p(
    'El boton flotante del TourGuide utiliza varias animaciones CSS personalizadas definidas en '
    '<font name="DejaVuMono">globals.css</font>: <font name="DejaVuMono">tour-spin</font> para una '
    'rotacion continua del anillo exterior con efecto de engranaje, '
    '<font name="DejaVuMono">tour-pulse</font> para un efecto de pulsacion de opacidad y escala, y '
    '<font name="DejaVuMono">tour-glow</font> para un resplandor pulsante en el fondo del boton. '
    'Estas animaciones se combinan mediante la clase '
    '<font name="DejaVuMono">animate-tour-pulse-ring</font> que aplica simultaneamente '
    '<font name="DejaVuMono">tour-spin</font> y <font name="DejaVuMono">tour-pulse</font>.'
))

story.append(h2('16.4 Precauciones al Modificar'))
story.append(bullet('Nunca cambie la importacion dinamica a estica en page.tsx'))
story.append(bullet('Siempre verifique que typeof window !== undefined antes de acceder al DOM'))
story.append(bullet('Use el mountedRef para evitar actualizaciones de estado despues del desmontaje'))
story.append(bullet('Pruebe el tour en modo oscuro y claro tras cualquier cambio'))
story.append(bullet('Verifique que los selectores data-tour coincidan con los elementos del DOM'))
story.append(bullet('Los emojis en los titulos del tour son seguros porque se renderizan en el cliente'))

story.append(Spacer(1, 24))

# ── Resumen rapido de comandos ──
story.append(h1('Resumen Rapido de Comandos'))
story.append(p(
    'A continuacion se presenta un resumen de los comandos esenciales para el dia a dia del desarrollo. '
    'Imprima esta seccion o guardela como referencia rapida en su escritorio.'
))

story.append(make_table(
    ['Accion', 'Comando'],
    [
        ['Instalar dependencias', 'bun install'],
        ['Iniciar desarrollo', 'bun run dev'],
        ['Compilar produccion', 'bun run build'],
        ['Ejecutar produccion', 'bun run start'],
        ['Generar cliente Prisma', 'bun run db:generate'],
        ['Sincronizar esquema DB', 'bun run db:push'],
        ['Resetear base de datos', 'bun run db:reset'],
        ['Limpiar cache Next.js', 'rm -rf .next'],
        ['Verificar linting', 'bun run lint'],
        ['Acceder a la app', 'http://localhost:3000'],
    ],
    col_ratios=[0.40, 0.60]
))
story.append(Paragraph('Tabla 9: Resumen rapido de comandos', caption_style))

# ── Build ──
doc.build(story)
print(f'PDF generado exitosamente: {OUTPUT_PATH}')
