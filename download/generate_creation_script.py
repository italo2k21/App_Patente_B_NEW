#!/usr/bin/env python3
"""
Script de Creacion desde Cero - Quiz Patente B Italia 2025
PDF Manual: paso a paso completo para crear la aplicacion desde cero.
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, Flowable
)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily

OUTPUT_DIR = "/home/z/my-project/download"
OUTPUT_PDF = os.path.join(OUTPUT_DIR, "script_creacion_desde_cero_patente_b.pdf")

# Palette
ACCENT       = colors.HexColor('#5a38c2')
TEXT_PRIMARY  = colors.HexColor('#191a1b')
TEXT_MUTED    = colors.HexColor('#7a8087')
BG_SURFACE   = colors.HexColor('#d8dce3')
BG_PAGE      = colors.HexColor('#eff0f2')
TABLE_HEADER_COLOR = ACCENT
TABLE_HEADER_TEXT  = colors.white
TABLE_ROW_EVEN     = colors.white
TABLE_ROW_ODD      = BG_SURFACE

PAGE_W, PAGE_H = A4
LM = 1.0 * inch
RM = 1.0 * inch
TM = 0.8 * inch
BM = 0.8 * inch
CW = PAGE_W - LM - RM

# Fonts
pdfmetrics.registerFont(TTFont('LibSerif', '/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf'))
pdfmetrics.registerFont(TTFont('LibSerif-Bold', '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'))
pdfmetrics.registerFont(TTFont('LibSans', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'))
pdfmetrics.registerFont(TTFont('LibSans-Bold', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'))
pdfmetrics.registerFont(TTFont('DJMono', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))
pdfmetrics.registerFont(TTFont('DJMono-Bold', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'))
registerFontFamily('LibSerif', normal='LibSerif', bold='LibSerif-Bold')
registerFontFamily('LibSans', normal='LibSans', bold='LibSans-Bold')
registerFontFamily('DJMono', normal='DJMono', bold='DJMono-Bold')

BF = 'LibSerif'
HF = 'LibSerif'
CF = 'DJMono'

# Styles
sH1 = ParagraphStyle('H1', fontName=HF, fontSize=19, leading=26, textColor=ACCENT, spaceBefore=16, spaceAfter=8)
sH2 = ParagraphStyle('H2', fontName=HF, fontSize=14, leading=20, textColor=ACCENT, spaceBefore=12, spaceAfter=6)
sH3 = ParagraphStyle('H3', fontName=HF, fontSize=11.5, leading=17, textColor=TEXT_PRIMARY, spaceBefore=8, spaceAfter=4)
sBody = ParagraphStyle('Body', fontName=BF, fontSize=10.5, leading=17, textColor=TEXT_PRIMARY, spaceAfter=5, alignment=TA_JUSTIFY)
sCode = ParagraphStyle('Code', fontName=CF, fontSize=8, leading=12, textColor=colors.HexColor('#1a1a2e'), backColor=colors.HexColor('#f4f2f8'), spaceBefore=3, spaceAfter=4, leftIndent=10, rightIndent=10, borderPadding=(5,5,5,5))
sNote = ParagraphStyle('Note', fontName=BF, fontSize=9, leading=14, textColor=colors.HexColor('#555'), spaceBefore=3, spaceAfter=4, leftIndent=14)
sBullet = ParagraphStyle('Bullet', fontName=BF, fontSize=10.5, leading=17, textColor=TEXT_PRIMARY, spaceBefore=1, spaceAfter=3, leftIndent=18, bulletIndent=6)
sTH = ParagraphStyle('TH', fontName=HF, fontSize=9.5, leading=14, textColor=TABLE_HEADER_TEXT, alignment=TA_CENTER)
sTC = ParagraphStyle('TC', fontName=BF, fontSize=9, leading=13, textColor=TEXT_PRIMARY)
sTCode = ParagraphStyle('TCode', fontName=CF, fontSize=7.5, leading=11, textColor=colors.HexColor('#1a1a2e'))

class HRule(Flowable):
    def __init__(self, w, t=0.5, c=ACCENT, o=0.3):
        Flowable.__init__(self); self.width=w; self.thickness=t; self.color=c; self.opacity=o
    def draw(self):
        self.canv.setStrokeColor(self.color); self.canv.setStrokeAlpha(self.opacity)
        self.canv.setLineWidth(self.thickness); self.canv.line(0,0,self.width,0)

def hr(): return HRule(CW)
def code(t): return Paragraph(t, sCode)
def note(t): return Paragraph(f'<i>Nota: {t}</i>', sNote)
def bullet(t): return Paragraph(f'<bullet>&bull;</bullet> {t}', sBullet)

def cmd_table(rows):
    data = [[Paragraph('<b>Comando</b>', sTH), Paragraph('<b>Descripcion</b>', sTH)]]
    for cmd, desc in rows:
        data.append([Paragraph(cmd, sTCode), Paragraph(desc, sTC)])
    cw = [CW*0.45, CW*0.55]
    t = Table(data, colWidths=cw, hAlign='CENTER')
    sc = [
        ('BACKGROUND',(0,0),(-1,0),TABLE_HEADER_COLOR),('TEXTCOLOR',(0,0),(-1,0),TABLE_HEADER_TEXT),
        ('GRID',(0,0),(-1,-1),0.5,TEXT_MUTED),('VALIGN',(0,0),(-1,-1),'MIDDLE'),
        ('LEFTPADDING',(0,0),(-1,-1),6),('RIGHTPADDING',(0,0),(-1,-1),6),
        ('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),4),
    ]
    for i in range(1, len(data)):
        sc.append(('BACKGROUND',(0,i),(-1,i), TABLE_ROW_EVEN if i%2==1 else TABLE_ROW_ODD))
    t.setStyle(TableStyle(sc))
    return t

def info_table(headers, rows, ratios=None):
    data = [[Paragraph(f'<b>{h}</b>', sTH) for h in headers]]
    for row in rows:
        data.append([Paragraph(str(c), sTC) for c in row])
    cw = [r*CW for r in ratios] if ratios else None
    t = Table(data, colWidths=cw, hAlign='CENTER')
    sc = [
        ('BACKGROUND',(0,0),(-1,0),TABLE_HEADER_COLOR),('TEXTCOLOR',(0,0),(-1,0),TABLE_HEADER_TEXT),
        ('GRID',(0,0),(-1,-1),0.5,TEXT_MUTED),('VALIGN',(0,0),(-1,-1),'MIDDLE'),
        ('LEFTPADDING',(0,0),(-1,-1),6),('RIGHTPADDING',(0,0),(-1,-1),6),
        ('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),4),
    ]
    for i in range(1, len(data)):
        sc.append(('BACKGROUND',(0,i),(-1,i), TABLE_ROW_EVEN if i%2==1 else TABLE_ROW_ODD))
    t.setStyle(TableStyle(sc))
    return t

story = []

# ═══ TITLE PAGE ═══
story.append(Spacer(1, 50))
story.append(Paragraph('<b>Script de Creacion desde Cero</b>', ParagraphStyle('Title', fontName=HF, fontSize=26, leading=34, textColor=ACCENT, alignment=TA_CENTER, spaceAfter=8)))
story.append(Paragraph('Quiz Patente B Italia 2025', ParagraphStyle('Sub', fontName=HF, fontSize=16, leading=24, textColor=TEXT_MUTED, alignment=TA_CENTER, spaceAfter=16)))
story.append(hr())
story.append(Spacer(1, 16))
story.append(Paragraph(
    'Guia paso a paso con todos los comandos y codigo necesario para crear la aplicacion '
    'completa desde un directorio vacio. Incluye inicializacion del proyecto, instalacion de '
    'dependencias, configuracion de base de datos, creacion de componentes, API routes, '
    'estilos, y puesta en marcha del servidor de desarrollo.',
    ParagraphStyle('Sum', fontName=BF, fontSize=10.5, leading=17, textColor=TEXT_PRIMARY, alignment=TA_CENTER, spaceAfter=16, leftIndent=30, rightIndent=30)
))
story.append(Spacer(1, 20))
story.append(Paragraph('Stack: Next.js 16.1.3 | React 19 | Tailwind CSS 4 | Prisma | SQLite | Zustand | shadcn/ui', sNote))
story.append(Paragraph('Fecha: Mayo 2026', sNote))
story.append(PageBreak())

# ═══ PASO 1 ═══
story.append(Paragraph('<b>Paso 1: Crear el Proyecto Next.js</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph(
    'El primer paso es crear un proyecto Next.js desde cero usando el CLI oficial. '
    'Esto genera la estructura base con App Router, TypeScript y Tailwind CSS. El comando '
    'crea el directorio del proyecto, inicializa Git, e instala las dependencias base.',
    sBody
))
story.append(Spacer(1, 4))
story.append(code('bunx create-next-app@latest quiz-patente-b \\'))
story.append(code('  --typescript --tailwind --eslint --app --src-dir \\'))
story.append(code('  --import-alias "@/*" --use-bun'))
story.append(Spacer(1, 4))
story.append(Paragraph(
    'Responde a las preguntas interactivas: TypeScript = Yes, Tailwind CSS = Yes, ESLint = Yes, '
    'App Router = Yes, src/ directory = Yes, import alias = @/*. Esto crea el proyecto en la '
    'carpeta quiz-patente-b con toda la estructura base de Next.js 16. Luego navega al directorio:',
    sBody
))
story.append(code('cd quiz-patente-b'))
story.append(Spacer(1, 6))
story.append(Paragraph('<b>Alternativa: Si ya tienes el directorio de trabajo</b>', sH3))
story.append(Paragraph(
    'Si el proyecto ya existe en /home/z/my-project/, puedes omitir la creacion y simplemente '
    'asegurarte de que package.json tiene las dependencias correctas. Borra node_modules y .next '
    'antes de reinstalar para empezar limpio.',
    sBody
))
story.append(code('rm -rf node_modules .next'))
story.append(code('bun install'))
story.append(Spacer(1, 12))

# ═══ PASO 2 ═══
story.append(Paragraph('<b>Paso 2: Instalar Dependencias Adicionales</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph(
    'El proyecto base de Next.js incluye react, react-dom y next. Necesitamos instalar '
    'las dependencias adicionales para el sistema de quiz: Zustand para el estado global, '
    'Prisma para la base de datos, next-themes para el modo oscuro, y shadcn/ui para '
    'los componentes de interfaz. Ejecuta cada grupo por separado.',
    sBody
))
story.append(Spacer(1, 4))
story.append(Paragraph('<b>2.1 Dependencias principales</b>', sH3))
story.append(code('bun add zustand @prisma/client prisma next-themes \\'))
story.append(code('  next-intl framer-motion lucide-react sonner \\'))
story.append(code('  class-variance-authority clsx tailwind-merge \\'))
story.append(code('  date-fns uuid zod react-hook-form @hookform/resolvers'))
story.append(Spacer(1, 4))
story.append(Paragraph('<b>2.2 Dependencias de desarrollo</b>', sH3))
story.append(code('bun add -d @tailwindcss/postcss tailwindcss tw-animate-css'))
story.append(Spacer(1, 4))
story.append(Paragraph('<b>2.3 Inicializar shadcn/ui</b>', sH3))
story.append(code('bunx shadcn@latest init'))
story.append(Paragraph(
    'Responde: Style = new-york, Base color = neutral, CSS variables = Yes. Esto crea el '
    'archivo components.json y configura los aliases automaticamente.',
    sBody
))
story.append(Spacer(1, 4))
story.append(Paragraph('<b>2.4 Agregar componentes shadcn/ui necesarios</b>', sH3))
story.append(code('bunx shadcn@latest add button dialog card tabs switch \\'))
story.append(code('  progress slider toast checkbox select separator \\'))
story.append(code('  alert scroll-area popover tooltip avatar badge'))
story.append(Spacer(1, 12))

# ═══ PASO 3 ═══
story.append(Paragraph('<b>Paso 3: Configurar la Base de Datos (Prisma + SQLite)</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph(
    'Prisma es el ORM que conecta la aplicacion con SQLite. La base de datos almacena '
    'usuarios, historial de quizzes y progreso. Creamos el esquema, generamos el cliente, '
    'y sincronizamos con la base de datos.',
    sBody
))
story.append(Spacer(1, 4))
story.append(Paragraph('<b>3.1 Crear archivo .env</b>', sH3))
story.append(code('echo "DATABASE_URL=file:./db/custom.db" > .env'))
story.append(Spacer(1, 4))
story.append(Paragraph('<b>3.2 Crear el esquema Prisma</b>', sH3))
story.append(code('mkdir -p prisma db'))
story.append(Paragraph('Crea el archivo prisma/schema.prisma con el siguiente contenido:', sBody))
story.append(code('// prisma/schema.prisma'))
story.append(code('generator client { provider = "prisma-client-js" }'))
story.append(code('datasource db { provider = "sqlite" url = env("DATABASE_URL") }'))
story.append(code(''))
story.append(code('model User {'))
story.append(code('  id String @id @default(cuid())'))
story.append(code('  username String @unique'))
story.append(code('  email String?'))
story.append(code('  passwordHash String'))
story.append(code('  displayName String?'))
story.append(code('  createdAt DateTime @default(now())'))
story.append(code('  updatedAt DateTime @updatedAt'))
story.append(code('  quizHistory QuizHistory[]'))
story.append(code('  userProgress UserProgress?'))
story.append(code('}'))
story.append(code(''))
story.append(code('model QuizHistory {'))
story.append(code('  id String @id @default(cuid())'))
story.append(code('  userId String'))
story.append(code('  user User @relation(fields:[userId],references:[id],onDelete:Cascade)'))
story.append(code('  mode String'))
story.append(code('  totalQuestions Int'))
story.append(code('  correctAnswers Int'))
story.append(code('  errors Int'))
story.append(code('  timeTaken Int'))
story.append(code('  passed Boolean'))
story.append(code('  completedAt DateTime @default(now())'))
story.append(code('}'))
story.append(code(''))
story.append(code('model UserProgress {'))
story.append(code('  id String @id @default(cuid())'))
story.append(code('  userId String @unique'))
story.append(code('  user User @relation(fields:[userId],references:[id],onDelete:Cascade)'))
story.append(code('  xp Int @default(0)'))
story.append(code('  streak Int @default(1)'))
story.append(code('  lives Int @default(5)'))
story.append(code('  answered Int @default(0)'))
story.append(code('  correct Int @default(0)'))
story.append(code('  total Int @default(700)'))
story.append(code('  learnedSigns String @default("")'))
story.append(code('  signQuizScore Int @default(0)'))
story.append(code('  stars String @default("{}")'))
story.append(code('  bookmarks String @default("[]")'))
story.append(code('  updatedAt DateTime @updatedAt'))
story.append(code('}'))
story.append(Spacer(1, 4))
story.append(Paragraph('<b>3.3 Generar cliente y sincronizar BD</b>', sH3))
story.append(code('bunx prisma generate'))
story.append(code('bunx prisma db push'))
story.append(Spacer(1, 4))
story.append(note('prisma db push crea el archivo SQLite y sincroniza las tablas sin necesidad de migraciones formales. Ideal para desarrollo rapido.'))
story.append(Spacer(1, 12))

# ═══ PASO 4 ═══
story.append(Paragraph('<b>Paso 4: Archivos de Configuracion del Proyecto</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph(
    'Los archivos de configuracion controlan el comportamiento de Next.js, TypeScript, '
    'Tailwind y ESLint. Ajusta cada uno segun las necesidades del proyecto.',
    sBody
))
story.append(Spacer(1, 4))
story.append(Paragraph('<b>4.1 next.config.ts</b>', sH3))
story.append(code('// next.config.ts'))
story.append(code('import type { NextConfig } from "next";'))
story.append(code('const nextConfig: NextConfig = {'))
story.append(code('  output: "standalone",'))
story.append(code('  typescript: { ignoreBuildErrors: true },'))
story.append(code('  reactStrictMode: false,'))
story.append(code('};'))
story.append(code('export default nextConfig;'))
story.append(Spacer(1, 4))
story.append(Paragraph('<b>4.2 package.json - Scripts</b>', sH3))
story.append(Paragraph('Verifica que los scripts en package.json incluyan:', sBody))
story.append(code('"scripts": {'))
story.append(code('  "dev": "next dev -p 3000 2>&1 | tee dev.log",'))
story.append(code('  "build": "next build && cp -r .next/static .next/standalone/.next/ && cp -r public .next/standalone/",'))
story.append(code('  "start": "NODE_ENV=production bun .next/standalone/server.js 2>&1 | tee server.log",'))
story.append(code('  "lint": "eslint .",'))
story.append(code('  "db:push": "prisma db push",'))
story.append(code('  "db:generate": "prisma generate",'))
story.append(code('  "db:migrate": "prisma migrate dev",'))
story.append(code('  "db:reset": "prisma migrate reset"'))
story.append(code('}'))
story.append(Spacer(1, 4))
story.append(Paragraph('<b>4.3 postcss.config.mjs</b>', sH3))
story.append(code('const config = { plugins: ["@tailwindcss/postcss"] };'))
story.append(code('export default config;'))
story.append(Spacer(1, 4))
story.append(Paragraph('<b>4.4 components.json (shadcn/ui)</b>', sH3))
story.append(code('{'))
story.append(code('  "$schema": "https://ui.shadcn.com/schema.json",'))
story.append(code('  "style": "new-york", "rsc": true, "tsx": true,'))
story.append(code('  "tailwind": {'))
story.append(code('    "config": "", "css": "src/app/globals.css",'))
story.append(code('    "baseColor": "neutral", "cssVariables": true, "prefix": ""'))
story.append(code('  },'))
story.append(code('  "aliases": {'))
story.append(code('    "components": "@/components", "utils": "@/lib/utils",'))
story.append(code('    "ui": "@/components/ui", "lib": "@/lib", "hooks": "@/hooks"'))
story.append(code('  },'))
story.append(code('  "iconLibrary": "lucide"'))
story.append(code('}'))
story.append(Spacer(1, 12))

# ═══ PASO 5 ═══
story.append(Paragraph('<b>Paso 5: Crear la Estructura de Directorios</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph(
    'La aplicacion sigue las convenciones de Next.js App Router. Crea los directorios '
    'necesarios para organizar los componentes, librerias, hooks y API routes.',
    sBody
))
story.append(code('mkdir -p src/components/quiz'))
story.append(code('mkdir -p src/components/ui'))
story.append(code('mkdir -p src/lib/data'))
story.append(code('mkdir -p src/hooks'))
story.append(code('mkdir -p src/app/api/auth/login'))
story.append(code('mkdir -p src/app/api/auth/register'))
story.append(code('mkdir -p src/app/api/auth/me'))
story.append(code('mkdir -p src/app/api/auth/logout'))
story.append(code('mkdir -p src/app/api/quiz-history'))
story.append(code('mkdir -p src/app/api/progress/load'))
story.append(code('mkdir -p src/app/api/progress/sync'))
story.append(code('mkdir -p public/signs'))
story.append(code('mkdir -p public/icons'))
story.append(code('mkdir -p db'))
story.append(Spacer(1, 4))
story.append(info_table(
    ['Directorio', 'Contenido'],
    [
        ['src/app/', 'Paginas y layouts (App Router)'],
        ['src/app/api/', 'Rutas de API REST'],
        ['src/components/quiz/', 'Componentes del quiz (9 pantallas)'],
        ['src/components/ui/', 'Componentes shadcn/ui reutilizables'],
        ['src/lib/', 'Utilidades, store, auth, base de datos'],
        ['src/lib/data/', 'Datos estaticos: preguntas, traducciones, categorias'],
        ['src/hooks/', 'Hooks personalizados'],
        ['public/signs/', 'Imagenes de senales de trafico'],
        ['prisma/', 'Esquema de base de datos'],
    ],
    [0.35, 0.65]
))
story.append(Spacer(1, 12))

# ═══ PASO 6 ═══
story.append(Paragraph('<b>Paso 6: Crear Archivos Base de Librerias</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph(
    'Los archivos de libreria contienen la logica central de la aplicacion: el store de '
    'estado global (Zustand), la autenticacion (JWT + scrypt), la conexion a la base de '
    'datos (Prisma), y las utilidades comunes.',
    sBody
))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>6.1 src/lib/utils.ts</b>', sH3))
story.append(code('// Utilidad para combinar clases CSS (usada por shadcn/ui)'))
story.append(code('import { clsx, type ClassValue } from "clsx"'))
story.append(code('import { twMerge } from "tailwind-merge"'))
story.append(code('export function cn(...inputs: ClassValue[]) {'))
story.append(code('  return twMerge(clsx(inputs))'))
story.append(code('}'))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>6.2 src/lib/db.ts</b>', sH3))
story.append(code('// Instancia singleton de PrismaClient'))
story.append(code('import { PrismaClient } from \'@prisma/client\''))
story.append(code('const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }'))
story.append(code('export const db = globalForPrisma.prisma ?? new PrismaClient({ log: [\'query\'] })'))
story.append(code('if (process.env.NODE_ENV !== \'production\') globalForPrisma.prisma = db'))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>6.3 src/lib/auth.ts</b>', sH3))
story.append(Paragraph(
    'Este archivo implementa autenticacion personalizada con JWT firmado usando HMAC-SHA256 '
    'y hash de contrasenas con scrypt. No depende de next-auth, lo que simplifica la configuracion. '
    'Contiene cuatro funciones: hashPassword (genera salt + hash scrypt), verifyPassword '
    '(compara usando timingSafeEqual para evitar timing attacks), generateToken (crea token '
    'JWT con firma HMAC), y verifyToken (decodifica y verifica el token con expiracion de 30 dias). '
    'El secreto se lee de la variable AUTH_SECRET o usa un valor por defecto para desarrollo.',
    sBody
))
story.append(code('// src/lib/auth.ts - Autenticacion con scrypt + HMAC-SHA256'))
story.append(code('import { scryptSync, randomBytes, timingSafeEqual, createHmac } from \'crypto\';'))
story.append(code('const SECRET = process.env.AUTH_SECRET || \'patente-b-dev-secret-key-2025\';'))
story.append(code(''))
story.append(code('export function hashPassword(password: string): string {'))
story.append(code('  const salt = randomBytes(16).toString(\'hex\');'))
story.append(code('  const derivedKey = scryptSync(password, salt, 64).toString(\'hex\');'))
story.append(code('  return `${salt}:${derivedKey}`;'))
story.append(code('}'))
story.append(code(''))
story.append(code('export function verifyPassword(password: string, hash: string): boolean {'))
story.append(code('  const [salt, storedKey] = hash.split(\':\');'))
story.append(code('  if (!salt || !storedKey) return false;'))
story.append(code('  const derivedKey = scryptSync(password, salt, 64).toString(\'hex\');'))
story.append(code('  return timingSafeEqual(Buffer.from(derivedKey), Buffer.from(storedKey));'))
story.append(code('}'))
story.append(code(''))
story.append(code('export function generateToken(userId: string): string {'))
story.append(code('  const payload = JSON.stringify({ userId, ts: Date.now() });'))
story.append(code('  const signature = createHmac(\'sha256\', SECRET).update(payload).digest(\'hex\');'))
story.append(code('  return Buffer.from(`${payload}.${signature}`).toString(\'base64\');'))
story.append(code('}'))
story.append(code(''))
story.append(code('export function verifyToken(token: string): { userId: string } | null {'))
story.append(code('  try {'))
story.append(code('    const decoded = Buffer.from(token, \'base64\').toString();'))
story.append(code('    const [payload, signature] = decoded.split(\'.\');'))
story.append(code('    if (!payload || !signature) return null;'))
story.append(code('    const expectedSig = createHmac(\'sha256\', SECRET).update(payload).digest(\'hex\');'))
story.append(code('    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))) return null;'))
story.append(code('    const data = JSON.parse(payload);'))
story.append(code('    if (Date.now() - data.ts > 30 * 24 * 60 * 60 * 1000) return null;'))
story.append(code('    return { userId: data.userId };'))
story.append(code('  } catch { return null; }'))
story.append(code('}'))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>6.4 src/lib/store.ts (Zustand)</b>', sH3))
story.append(Paragraph(
    'El store Zustand es el corazon de la aplicacion. Gestiona todo el estado global: '
    'idioma (it/es), configuraciones (timer, explicaciones, vibracion, shuffle), estadisticas '
    'de juego (XP, racha, vidas), bookmarks, senales aprendidas, progreso, estrellas por '
    'categoria, el quiz actual con sus preguntas y respuestas, navegacion entre pantallas, '
    'estado de autenticacion, sincronizacion con servidor, y el tour guiado. Usa persist '
    'con localStorage para mantener el estado entre sesiones, con un storage seguro para SSR.',
    sBody
))
story.append(note('El store tiene ~200 lineas. Se encuentra en src/lib/store.ts. Los campos clave son: lang, settings, xp/streak/lives, quiz (con questions, current, selected, answers), screen (navegacion), user/token (auth), y tourCompleted.'))
story.append(Spacer(1, 12))

# ═══ PASO 7 ═══
story.append(Paragraph('<b>Paso 7: Crear los Datos Estaticos</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph(
    'Los datos estaticos definen las categorias del quiz, las traducciones bilingues (IT/ES) '
    'y las preguntas del examen de conducir. Estos archivos no cambian en tiempo de ejecucion.',
    sBody
))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>7.1 src/lib/data/categories.ts</b>', sH3))
story.append(code('// 13 categorias del examen de conducir italiano'))
story.append(code('export const CATS = ['))
story.append(code('  { id: \'precedenza\', it: \'Precedenza\', es: \'Prioridad\', icon: \'➡️\' },'))
story.append(code('  { id: \'segnali_obbligo\', it: \'Segnali di obbligo\', es: \'Señales de obligación\', icon: \'🔵\' },'))
story.append(code('  { id: \'segnali_divieto\', it: \'Segnali di divieto\', es: \'Señales de prohibición\', icon: \'🚫\' },'))
story.append(code('  { id: \'segnali_pericolo\', it: \'Segnali di pericolo\', es: \'Señales de peligro\', icon: \'⚠️\' },'))
story.append(code('  { id: \'velocita\', it: \'Velocità\', es: \'Velocidad\', icon: \'⚡\' },'))
story.append(code('  { id: \'sorpasso\', it: \'Sorpasso\', es: \'Adelantamiento\', icon: \'🏎️\' },'))
story.append(code('  { id: \'segnaletica_orizz\', it: \'Segnaletica orizzontale\', es: \'Señalización horizontal\', icon: \'🛣️\' },'))
story.append(code('  { id: \'semafori\', it: \'Semafori\', es: \'Semáforos\', icon: \'🚦\' },'))
story.append(code('  { id: \'comportamento\', it: \'Comportamento alla guida\', es: \'Comportamiento al volante\', icon: \'🙋\' },'))
story.append(code('  { id: \'veicolo\', it: \'Veicolo e manutenzione\', es: \'Vehículo y mantenimiento\', icon: \'🔧\' },'))
story.append(code('  { id: \'sicurezza\', it: \'Sicurezza stradale\', es: \'Seguridad vial\', icon: \'🛡️\' },'))
story.append(code('  { id: \'norme_speciali\', it: \'Norme speciali\', es: \'Normas especiales\', icon: \'⚖️\' },'))
story.append(code('  { id: \'incidenti\', it: \'Incidenti e soccorso\', es: \'Accidentes y socorro\', icon: \'🚑\' },'))
story.append(code('] as const;'))
story.append(code('export type CatId = (typeof CATS)[number][\'id\'];'))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>7.2 src/lib/data/translations.ts</b>', sH3))
story.append(Paragraph(
    'El archivo de traducciones contiene todos los textos de la interfaz en italiano y '
    'espanol, organizados por seccion: navegacion, estadisticas, hero, modos de juego, '
    'quiz, resultados, configuracion, autenticacion, perfil, diccionario de senales, y '
    'tour guiado. Son aproximadamente 280 claves bilingues. Cada clave tiene el formato '
    '{ it: string, es: string }. La funcion helper t(key, lang) devuelve la traduccion.',
    sBody
))
story.append(code('// Estructura del archivo (ejemplo de las primeras claves):'))
story.append(code('type Translations = Record&lt;string, { it: string; es: string }&gt;;'))
story.append(code('export const T: Translations = {'))
story.append(code('  brand_title: { it: \'Patente B 2025\', es: \'Patente B 2025\' },'))
story.append(code('  brand_sub: { it: \'Simulatore Ufficiale MIT\', es: \'Simulador Oficial MIT\' },'))
story.append(code('  hero_title: { it: \'Quiz Patente B\\nItalia 2025\', es: \'Quiz Patente B\\nItalia 2025\' },'))
story.append(code('  // ... ~280 claves mas ...'))
story.append(code('};'))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>7.3 src/lib/data/questions.ts</b>', sH3))
story.append(Paragraph(
    'Este archivo contiene las 700+ preguntas del examen de conducir italiano. Cada pregunta '
    'tiene la estructura: { id, cat (categoria), q (texto), opts (array de 2 opciones), '
    'correct (indice de la respuesta correcta, 0 o 1), law (referencia legal), img (imagen '
    'opcional), explanation (explicacion opcional). Todas las preguntas son Verdadero/Falso '
    '(2 opciones) segun el formato oficial del MIT. El archivo se importa como QUESTIONS.',
    sBody
))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>7.4 src/lib/data/traffic-signs.json</b>', sH3))
story.append(Paragraph(
    'Catalogo de 226 senales de trafico italianas con imagenes, descripciones en italiano y '
    'espanol, categoria (pericolo, precedenza, divieto, obbligo, indicazione, temporaneo, '
    'complementare, pannello_integrativo, semaforo, orizzontale, altro), forma, colores y '
    'numero de pagina en el manual oficial. Las imagenes correspondientes estan en public/signs/.',
    sBody
))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>7.5 src/lib/audio.ts</b>', sH3))
story.append(Paragraph(
    'Utilidades de audio y efectos: playCorrectSound (acorde C5-E5-G5), playWrongSound '
    '(Eb4-C4 descendente), playLevelCompleteSound (escala ascendente), vibracion para '
    'moviles, y launchConfetti (animacion de confeti en canvas). Usa Web Audio API '
    'con creacion lazy del AudioContext para compatibilidad con navegadores.',
    sBody
))
story.append(Spacer(1, 12))

# ═══ PASO 8 ═══
story.append(Paragraph('<b>Paso 8: Crear API Routes</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph(
    'Las API Routes son endpoints REST que manejan la autenticacion, el historial de quizzes '
    'y la sincronizacion de progreso. Cada archivo exporta una funcion GET o POST que '
    'recibe NextRequest y devuelve NextResponse.',
    sBody
))
story.append(Spacer(1, 4))

story.append(info_table(
    ['Ruta', 'Metodo', 'Funcion'],
    [
        ['/api/auth/register', 'POST', 'Crear usuario con hash scrypt + generar token JWT'],
        ['/api/auth/login', 'POST', 'Verificar credenciales + devolver token JWT'],
        ['/api/auth/me', 'GET', 'Verificar token y devolver datos del usuario'],
        ['/api/auth/logout', 'POST', 'Eliminar cookie auth-token'],
        ['/api/quiz-history', 'POST', 'Guardar resultado de quiz'],
        ['/api/quiz-history', 'GET', 'Obtener historial de quizzes (ultimos 50)'],
        ['/api/progress/sync', 'POST', 'Sincronizar progreso al servidor'],
        ['/api/progress/load', 'GET', 'Cargar progreso desde el servidor'],
    ],
    [0.28, 0.12, 0.60]
))
story.append(Spacer(1, 6))

story.append(Paragraph('<b>8.1 Autenticacion - Ejemplo: register/route.ts</b>', sH3))
story.append(code('// src/app/api/auth/register/route.ts'))
story.append(code('import { NextRequest, NextResponse } from \'next/server\';'))
story.append(code('import { db } from \'@/lib/db\';'))
story.append(code('import { hashPassword, generateToken } from \'@/lib/auth\';'))
story.append(code(''))
story.append(code('export async function POST(request: NextRequest) {'))
story.append(code('  const body = await request.json();'))
story.append(code('  const { username, password, email, displayName } = body;'))
story.append(code('  // Validar campos, verificar username unico,'))
story.append(code('  // crear usuario con hashPassword, generar token,'))
story.append(code('  // set cookie auth-token, devolver { user, token }'))
story.append(code('}'))
story.append(Spacer(1, 4))
story.append(note('Todas las rutas protegidas verifican el token via Authorization header o cookie auth-token usando verifyToken() de auth.ts.'))
story.append(Spacer(1, 12))

# ═══ PASO 9 ═══
story.append(Paragraph('<b>Paso 9: Crear Componentes del Quiz</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph(
    'Los componentes del quiz son la interfaz principal de la aplicacion. Cada pantalla '
    'es un componente client-side independiente que se renderiza segun el estado screen '
    'del store Zustand. Todos usan \'use client\' ya que dependen de interactividad.',
    sBody
))
story.append(Spacer(1, 4))

story.append(info_table(
    ['Componente', 'Lineas', 'Funcionalidad Principal'],
    [
        ['HomeScreen.tsx', '~600', 'Dashboard con modos de juego, stats, categoria slider, progreso'],
        ['AuthScreen.tsx', '~400', 'Login/registro con formularios, validacion y feedback'],
        ['QuizScreen.tsx', '~330', 'Pregunta actual, opciones V/F, timer, feedback correcto/incorrecto'],
        ['ResultsScreen.tsx', '~180', 'Resumen de resultados, aprobado/reprobado, revision de errores'],
        ['StudyScreen.tsx', '~120', 'Selector de categorias para estudio con explicaciones'],
        ['DictionaryScreen.tsx', '~1030', 'Diccionario de senales con grid/flashcard/quiz, busqueda, filtros'],
        ['SettingsScreen.tsx', '~140', 'Configuraciones (timer, explicaciones, vibracion, shuffle) + GameOver'],
        ['ProfileScreen.tsx', '~370', 'Perfil de usuario, estadisticas, historial de quizzes'],
        ['VisualRenderer.tsx', '~200', 'Renderiza imagenes de senales con formato responsivo'],
        ['TourGuide.tsx', '~480', 'Tour interactivo con overlay, spotlight y tooltips'],
    ],
    [0.22, 0.10, 0.68]
))
story.append(Spacer(1, 6))

story.append(Paragraph('<b>9.1 Convenciones de los componentes</b>', sH3))
story.append(bullet('Todos comienzan con \'use client\' para renderizado del lado del cliente'))
story.append(bullet('Importan useAppStore de @/lib/store para acceso al estado global'))
story.append(bullet('Usan la funcion t(key, lang) para textos bilingues IT/ES'))
story.append(bullet('Usan clases Tailwind con gradientes tematicos (azul, verde, naranja, rosa)'))
story.append(bullet('Incluyen atributos data-tour para el TourGuide interactivo'))
story.append(bullet('Soportan modo oscuro con clases dark: de Tailwind'))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>9.2 TourGuide - Consideracion especial</b>', sH3))
story.append(Paragraph(
    'El componente TourGuide.tsx accede a document.querySelector y getBoundingClientRect, '
    'lo que causa errores en SSR. DEBE importarse con dynamic() y ssr: false en page.tsx '
    'para evitar excepciones del lado del servidor. Esta es la causa mas comun del error '
    '"Application error: a client-side exception has occurred".',
    sBody
))
story.append(code('// En page.tsx - Importacion correcta del TourGuide:'))
story.append(code('import dynamic from \'next/dynamic\';'))
story.append(code('const TourGuide = dynamic(() => import(\'@/components/quiz/TourGuide\'), { ssr: false });'))
story.append(Spacer(1, 12))

# ═══ PASO 10 ═══
story.append(Paragraph('<b>Paso 10: Crear Layout y Pagina Principal</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph('<b>10.1 src/app/layout.tsx</b>', sH3))
story.append(Paragraph(
    'El layout raiz configura las fuentes Geist, el viewport, los metadatos SEO, el '
    'ThemeProvider de next-themes, el Toaster de sonner, y el registro del Service Worker '
    'para PWA. Incluye suppressHydrationWarning en html para evitar errores de hidratacion.',
    sBody
))
story.append(code('// Elementos clave del layout:'))
story.append(code('// - Fuentes: Geist Sans + Geist Mono (next/font/google)'))
story.append(code('// - Viewport: width=device-width, initialScale=1, maximumScale=1'))
story.append(code('// - Metadata: title="Quiz Patente B Italia 2025", manifest, appleWebApp'))
story.append(code('// - ThemeProvider: attribute="class", defaultTheme="light"'))
story.append(code('// - Toaster de sonner para notificaciones'))
story.append(code('// - Service Worker inline script para PWA'))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>10.2 src/app/page.tsx</b>', sH3))
story.append(Paragraph(
    'La pagina principal es un componente client que renderiza la pantalla activa segun '
    'el estado screen del store. Incluye: pantalla de carga mientras Zustand se rehidrata, '
    'verificacion de token JWT al cargar, y renderizado condicional de cada pantalla.',
    sBody
))
story.append(code('// Estructura de page.tsx:'))
story.append(code('1. LoadingScreen - Se muestra hasta que _hasHydrated sea true'))
story.append(code('2. useEffect para verificar token JWT con /api/auth/me'))
story.append(code('3. Renderizado condicional por pantalla:'))
story.append(code('   login -> AuthScreen'))
story.append(code('   home -> HomeScreen'))
story.append(code('   quiz -> QuizScreen'))
story.append(code('   results -> ResultsScreen'))
story.append(code('   study -> StudyScreen'))
story.append(code('   dictionary -> DictionaryScreen'))
story.append(code('   settings -> SettingsScreen'))
story.append(code('   gameover -> GameOverScreen'))
story.append(code('   profile -> ProfileScreen'))
story.append(code('4. TourGuide (dynamic import con ssr: false)'))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>10.3 src/app/error.tsx y global-error.tsx</b>', sH3))
story.append(Paragraph(
    'Estos componentes manejan errores del lado del cliente. error.tsx se renderiza dentro '
    'del layout (con tema y estilos), mientras que global-error.tsx reemplaza todo el HTML '
    'incluyendo las etiquetas html y body. Ambos muestran el mensaje de error, el stack trace '
    'colapsable, y un boton de reintentar.',
    sBody
))
story.append(Spacer(1, 12))

# ═══ PASO 11 ═══
story.append(Paragraph('<b>Paso 11: Estilos Globales (globals.css)</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph(
    'El archivo globals.css contiene las variables de tema de shadcn/ui (light/dark), '
    'animaciones CSS personalizadas, utilidades de glass morphism, flashcard 3D flip, '
    'y estilos especificos del quiz como la barra de la bandera italiana.',
    sBody
))
story.append(Spacer(1, 4))
story.append(info_table(
    ['Seccion CSS', 'Lineas', 'Descripcion'],
    [
        ['Tailwind imports', '2', '@import tailwindcss y tw-animate-css'],
        ['Custom variant dark', '1', '@custom-variant dark para modo oscuro'],
        ['Theme variables', '50', 'Variables CSS en :root y .dark (shadcn/ui)'],
        ['Base styles', '5', 'border-border, bg-background, text-foreground'],
        ['Animations', '40', 'shimmer, float, pulse-glow, tour-spin, tour-pulse, tour-glow'],
        ['Utilities', '30', 'glass morphism, scrollbar-none, safe-bottom, bg-pattern'],
        ['Category slider', '15', 'Custom scrollbar y fade gradients'],
        ['Flashcard 3D', '12', 'perspective, preserve-3d, backface-hidden, rotateY'],
        ['Mobile', '8', 'touch targets, smooth scroll, -webkit-overflow-scrolling'],
    ],
    [0.25, 0.10, 0.65]
))
story.append(Spacer(1, 12))

# ═══ PASO 12 ═══
story.append(Paragraph('<b>Paso 12: Hooks Personalizados</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph(
    'Los hooks personalizados encapsulan logica reutilizable que se comparte entre componentes.',
    sBody
))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>12.1 useHydrated</b>', sH3))
story.append(code('// src/hooks/use-hydrated.ts'))
story.append(code('import { useSyncExternalStore } from \'react\';'))
story.append(code('import { useAppStore } from \'@/lib/store\';'))
story.append(code('const emptySubscribe = () => () => {};'))
story.append(code('export function useHydrated(): boolean {'))
story.append(code('  const hasHydrated = useAppStore((s) => s._hasHydrated);'))
story.append(code('  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);'))
story.append(code('  return mounted && hasHydrated;'))
story.append(code('}'))
story.append(Paragraph(
    'Este hook devuelve true solo cuando el componente esta montado en el cliente Y Zustand '
    'ha rehidratado su estado desde localStorage. Previene parpadeos de hidratacion.',
    sBody
))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>12.2 useIsMobile</b>', sH3))
story.append(code('// Devuelve true si el viewport es menor a 768px'))
story.append(code('// Usa window.matchMedia con listener para cambios'))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>12.3 useToast</b>', sH3))
story.append(code('// Hook estandar de shadcn/ui para notificaciones toast'))
story.append(code('// Exporta { useToast, toast } con soporte para variantes'))
story.append(Spacer(1, 12))

# ═══ PASO 13 ═══
story.append(Paragraph('<b>Paso 13: ThemeProvider y PWA</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph('<b>13.1 src/components/ThemeProvider.tsx</b>', sH3))
story.append(code('\'use client\';'))
story.append(code('import { ThemeProvider as NextThemesProvider } from \'next-themes\';'))
story.append(code('export function ThemeProvider({ children }: { children: React.ReactNode }) {'))
story.append(code('  return ('))
story.append(code('    &lt;NextThemesProvider attribute="class" defaultTheme="light" enableSystem={false}&gt;'))
story.append(code('      {children}'))
story.append(code('    &lt;/NextThemesProvider&gt;'))
story.append(code('  );'))
story.append(code('}'))
story.append(Spacer(1, 4))
story.append(Paragraph('<b>13.2 Archivos PWA</b>', sH3))
story.append(Paragraph(
    'Para que la aplicacion funcione como PWA (Progressive Web App), se necesitan los '
    'siguientes archivos en public/: manifest.json (o manifest.webmanifest) con el nombre, '
    'iconos y tema de la app; sw.js (Service Worker) para cache offline; icons/icon-192.png '
    'e icon-512.png como iconos de la app; y logo.svg como icono SVG. El Service Worker '
    'se registra automaticamente desde layout.tsx con un script inline.',
    sBody
))
story.append(Spacer(1, 12))

# ═══ PASO 14 ═══
story.append(Paragraph('<b>Paso 14: Compilar y Verificar</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph(
    'Despues de crear todos los archivos, es momento de compilar y verificar que todo '
    'funciona correctamente. Sigue estos pasos en orden:',
    sBody
))
story.append(Spacer(1, 4))
story.append(cmd_table([
    ('bun install', 'Instalar todas las dependencias'),
    ('bunx prisma generate', 'Generar cliente Prisma'),
    ('bunx prisma db push', 'Crear/sincronizar la base de datos SQLite'),
    ('bun run lint', 'Ejecutar ESLint para verificar el codigo'),
    ('bun run dev', 'Iniciar servidor de desarrollo en http://localhost:3000'),
]))
story.append(Spacer(1, 8))
story.append(Paragraph(
    'Abre http://localhost:3000 en tu navegador. Deberias ver la pantalla de carga de '
    'Quiz Patente B con la animacion de los tres puntos (verde, blanco, rojo) y luego '
    'el dashboard principal. Si aparece "Application error", revisa la consola del '
    'navegador (F12 > Console) y los logs del servidor (dev.log).',
    sBody
))
story.append(Spacer(1, 8))

story.append(Paragraph('<b>14.1 Flujo de verificacion completo</b>', sH3))
story.append(code('# 1. Verificar que no hay errores de TypeScript'))
story.append(code('bunx tsc --noEmit'))
story.append(code(''))
story.append(code('# 2. Verificar linting'))
story.append(code('bun run lint'))
story.append(code(''))
story.append(code('# 3. Build de produccion'))
story.append(code('bun run build'))
story.append(code(''))
story.append(code('# 4. Servidor de produccion'))
story.append(code('bun run start'))
story.append(code('# Verificar en http://localhost:3000'))
story.append(Spacer(1, 12))

# ═══ PASO 15 ═══
story.append(Paragraph('<b>Paso 15: Checklist de Archivos Creados</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph(
    'Verifica que todos los archivos siguientes existen en tu proyecto. Si alguno falta, '
    'la aplicacion no funcionara correctamente. La tabla muestra el archivo y su funcion.',
    sBody
))
story.append(Spacer(1, 4))

story.append(info_table(
    ['Archivo', 'Funcion'],
    [
        ['.env', 'DATABASE_URL para SQLite'],
        ['prisma/schema.prisma', 'Esquema de BD: User, QuizHistory, UserProgress'],
        ['next.config.ts', 'Config Next.js: standalone, ignoreBuildErrors'],
        ['postcss.config.mjs', 'Plugin @tailwindcss/postcss'],
        ['components.json', 'Configuracion de shadcn/ui'],
        ['tailwind.config.ts', 'Modo oscuro class, content paths, shadcn theme'],
        ['src/app/layout.tsx', 'Layout raiz con fuentes, tema, SW'],
        ['src/app/page.tsx', 'Pagina principal con navegacion por pantallas'],
        ['src/app/error.tsx', 'Manejo de errores cliente (dentro del layout)'],
        ['src/app/global-error.tsx', 'Manejo de errores global (reemplaza todo)'],
        ['src/app/globals.css', 'Estilos globales y animaciones CSS'],
        ['src/lib/store.ts', 'Store Zustand con persist en localStorage'],
        ['src/lib/auth.ts', 'Auth con scrypt + HMAC-SHA256'],
        ['src/lib/db.ts', 'Singleton de PrismaClient'],
        ['src/lib/utils.ts', 'Utilidad cn() para clases CSS'],
        ['src/lib/audio.ts', 'Sonidos, vibracion y confeti'],
        ['src/lib/data/categories.ts', '13 categorias del quiz'],
        ['src/lib/data/translations.ts', '~280 claves bilingues IT/ES'],
        ['src/lib/data/questions.ts', '700+ preguntas del examen'],
        ['src/lib/data/traffic-signs.json', '226 senales de trafico'],
        ['src/components/ThemeProvider.tsx', 'Wrapper de next-themes'],
        ['src/components/quiz/HomeScreen.tsx', 'Dashboard principal'],
        ['src/components/quiz/AuthScreen.tsx', 'Login/registro'],
        ['src/components/quiz/QuizScreen.tsx', 'Pantalla de quiz'],
        ['src/components/quiz/ResultsScreen.tsx', 'Resultados del quiz'],
        ['src/components/quiz/StudyScreen.tsx', 'Modo estudio'],
        ['src/components/quiz/DictionaryScreen.tsx', 'Diccionario de senales'],
        ['src/components/quiz/SettingsScreen.tsx', 'Configuraciones + GameOver'],
        ['src/components/quiz/ProfileScreen.tsx', 'Perfil de usuario'],
        ['src/components/quiz/VisualRenderer.tsx', 'Render de imagenes de senales'],
        ['src/components/quiz/TourGuide.tsx', 'Tour interactivo (dynamic ssr:false)'],
        ['src/hooks/use-hydrated.ts', 'Hook de hidratacion Zustand'],
        ['src/hooks/use-mobile.ts', 'Deteccion de viewport movil'],
        ['src/hooks/use-toast.ts', 'Notificaciones toast (shadcn/ui)'],
        ['src/app/api/auth/login/route.ts', 'API: Login'],
        ['src/app/api/auth/register/route.ts', 'API: Registro'],
        ['src/app/api/auth/me/route.ts', 'API: Verificar token'],
        ['src/app/api/auth/logout/route.ts', 'API: Logout'],
        ['src/app/api/quiz-history/route.ts', 'API: Historial (GET/POST)'],
        ['src/app/api/progress/load/route.ts', 'API: Cargar progreso'],
        ['src/app/api/progress/sync/route.ts', 'API: Sincronizar progreso'],
    ],
    [0.50, 0.50]
))
story.append(Spacer(1, 12))

# ═══ PASO 16 ═══
story.append(Paragraph('<b>Paso 16: Puesta en Marcha y Pruebas</b>', sH1))
story.append(hr())
story.append(Spacer(1, 6))
story.append(Paragraph(
    'Una vez creados todos los archivos y verificada la compilacion, realiza las siguientes '
    'pruebas funcionales para asegurar que la aplicacion funciona correctamente en todos '
    'los flujos principales.',
    sBody
))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>16.1 Pruebas funcionales basicas</b>', sH3))
story.append(bullet('La pagina de carga aparece con la animacion italiana (verde-blanco-rojo)'))
story.append(bullet('El dashboard muestra los modos de juego y las categorias'))
story.append(bullet('Simulazione Esame inicia un quiz de 30 preguntas con timer'))
story.append(bullet('Las respuestas correctas suman XP (+10) y las incorrectas restan vidas'))
story.append(bullet('Los resultados muestran PROMOSSO/BOCCIATO segun el numero de errores'))
story.append(bullet('El diccionario de senales carga con las 226 senales y sus imagenes'))
story.append(bullet('El cambio de idioma IT/ES funciona en toda la interfaz'))
story.append(bullet('El modo oscuro se activa correctamente con el boton de la luna'))
story.append(bullet('Registro y login funcionan con JWT y persistencia en cookie'))
story.append(bullet('El tour guiado se muestra en la primera visita'))
story.append(Spacer(1, 4))

story.append(Paragraph('<b>16.2 Comandos de puesta en marcha</b>', sH3))
story.append(cmd_table([
    ('bun run dev', 'Iniciar servidor de desarrollo (puerto 3000)'),
    ('bun run build', 'Compilar para produccion'),
    ('bun run start', 'Iniciar servidor de produccion'),
    ('bunx prisma studio', 'Abrir visor visual de la base de datos'),
]))
story.append(Spacer(1, 6))
story.append(note('Si encuentras el error "Application error: a client-side exception has occurred", verifica que TourGuide este importado con dynamic() y ssr: false, y que los componentes no accedan a window/document fuera de useEffect.'))

# ── BUILD ──
doc = SimpleDocTemplate(
    OUTPUT_PDF, pagesize=A4,
    leftMargin=LM, rightMargin=RM, topMargin=TM, bottomMargin=BM,
    title='Script de Creacion desde Cero - Quiz Patente B',
    author='Z.ai', creator='Z.ai',
    subject='Guia paso a paso para crear la aplicacion Quiz Patente B Italia 2025 desde cero'
)
doc.build(story)
print(f"PDF generado: {OUTPUT_PDF}")
