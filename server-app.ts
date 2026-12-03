import 'dotenv/config';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  projectsData as defaultProjects,
  type ProjectItem,
  type ProjectStatus,
} from './src/data/projects.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRIMARY_DATA_DIR = path.resolve(__dirname, '.data');
const FALLBACK_DATA_DIR = '/tmp/bee-hive-data';
const PRIMARY_UPLOADS_DIR = path.resolve(__dirname, 'public', 'assets', 'uploads');
const FALLBACK_UPLOADS_DIR = '/tmp/bee-hive-uploads';

let resolvedDataDir: string | null = null;
let resolvedUploadsDir: string | null = null;

function isWritableDir(dirPath: string): boolean {
  try {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
    const probe = path.join(dirPath, `.write-test-${process.pid}`);
    fs.writeFileSync(probe, 'ok', 'utf8');
    fs.unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}

export function getDataDir(): string {
  if (resolvedDataDir) return resolvedDataDir;
  resolvedDataDir = isWritableDir(PRIMARY_DATA_DIR) ? PRIMARY_DATA_DIR : FALLBACK_DATA_DIR;
  if (!fs.existsSync(resolvedDataDir)) {
    fs.mkdirSync(resolvedDataDir, { recursive: true });
  }
  return resolvedDataDir;
}

export function getUploadsDir(): string {
  if (resolvedUploadsDir) return resolvedUploadsDir;
  resolvedUploadsDir = isWritableDir(PRIMARY_UPLOADS_DIR)
    ? PRIMARY_UPLOADS_DIR
    : FALLBACK_UPLOADS_DIR;
  if (!fs.existsSync(resolvedUploadsDir)) {
    fs.mkdirSync(resolvedUploadsDir, { recursive: true });
  }
  return resolvedUploadsDir;
}

function getConfiguredEnvPasscode(): string | undefined {
  const raw = process.env.ADMIN_PASSCODE?.trim();
  if (!raw) return undefined;
  if (
    (raw.startsWith('"') && raw.endsWith('"') && raw.length >= 2) ||
    (raw.startsWith("'") && raw.endsWith("'") && raw.length >= 2)
  ) {
    return raw.slice(1, -1).trim() || undefined;
  }
  return raw;
}

// Ephemeral fallback session signing secret if neither ADMIN_SESSION_SECRET nor ADMIN_PASSCODE is set
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim();
  if (explicit) return explicit;
  const envPasscode = getConfiguredEnvPasscode();
  if (envPasscode) {
    return crypto
      .createHmac('sha256', 'bee-hive-studio-session-v1')
      .update(envPasscode)
      .digest('hex');
  }
  return EPHEMERAL_SESSION_SECRET;
}

interface AdminAuthRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

function getDataPaths() {
  const dir = getDataDir();
  return {
    bookingsFile: path.join(dir, 'bookings.json'),
    enquiriesFile: path.join(dir, 'enquiries.json'),
    projectsFile: path.join(dir, 'projects.json'),
    adminAuthFile: path.join(dir, 'admin-auth.json'),
  };
}

function seedFileIfMissing(targetFile: string, primaryFile: string, fallbackContent: string) {
  if (fs.existsSync(targetFile)) return;
  if (targetFile !== primaryFile && fs.existsSync(primaryFile)) {
    try {
      fs.copyFileSync(primaryFile, targetFile);
      return;
    } catch {
      // fall through to default seed content
    }
  }
  fs.writeFileSync(targetFile, fallbackContent, 'utf8');
}

function ensureDataFiles() {
  const paths = getDataPaths();
  getUploadsDir();
  seedFileIfMissing(paths.bookingsFile, path.join(PRIMARY_DATA_DIR, 'bookings.json'), '[]');
  seedFileIfMissing(paths.enquiriesFile, path.join(PRIMARY_DATA_DIR, 'enquiries.json'), '[]');
  seedFileIfMissing(
    paths.projectsFile,
    path.join(PRIMARY_DATA_DIR, 'projects.json'),
    JSON.stringify(defaultProjects, null, 2)
  );
  return paths;
}

function readJsonArray<T>(filePath: string): T[] {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonArray<T>(filePath: string, data: T[]) {
  ensureDataFiles();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function appendJsonRecord<T>(filePath: string, record: T) {
  ensureDataFiles();
  const list = readJsonArray<T>(filePath);
  list.unshift(record);
  writeJsonArray(filePath, list.slice(0, 500));
}

type StoreKey = 'projects' | 'bookings' | 'enquiries';

function getSupabaseConfig(): { url: string; key: string } | null {
  const rawUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  const rawKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_KEY ||
    ''
  ).trim();

  const clean = (val: string) =>
    (val.startsWith('"') && val.endsWith('"') && val.length >= 2) ||
    (val.startsWith("'") && val.endsWith("'") && val.length >= 2)
      ? val.slice(1, -1).trim()
      : val;

  const url = clean(rawUrl);
  const key = clean(rawKey);
  if (!url || !key) return null;
  return { url, key };
}

const SUPABASE_TABLE = 'bee_hive_store';

async function supabaseReadRow<T>(key: StoreKey): Promise<{ found: boolean; data: T[] | null; error?: string }> {
  const sb = getSupabaseConfig();
  if (!sb) return { found: false, data: null };
  try {
    const res = await fetch(
      `${sb.url}/rest/v1/${SUPABASE_TABLE}?key=eq.${encodeURIComponent(key)}&select=data`,
      {
        headers: {
          apikey: sb.key,
          Authorization: `Bearer ${sb.key}`,
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(7000),
      }
    );
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      return { found: false, data: null, error: `HTTP ${res.status}: ${txt.slice(0, 200)}` };
    }
    const rows = (await res.json()) as Array<{ data?: unknown }>;
    if (!Array.isArray(rows) || rows.length === 0) {
      return { found: false, data: null };
    }
    const payload = rows[0]?.data;
    return { found: true, data: Array.isArray(payload) ? (payload as T[]) : [] };
  } catch (err) {
    return { found: false, data: null, error: err instanceof Error ? err.message : 'Network error' };
  }
}

async function supabaseWriteRow<T>(key: StoreKey, data: T[]): Promise<void> {
  const sb = getSupabaseConfig();
  if (!sb) return;
  const res = await fetch(
    `${sb.url}/rest/v1/${SUPABASE_TABLE}?on_conflict=key`,
    {
      method: 'POST',
      headers: {
        apikey: sb.key,
        Authorization: `Bearer ${sb.key}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify([
        {
          key,
          data,
          updated_at: new Date().toISOString(),
        },
      ]),
      signal: AbortSignal.timeout(8000),
    }
  );
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    if (txt.includes('PGRST205') || txt.includes('42P01') || txt.includes(SUPABASE_TABLE)) {
      throw new Error(
        `Supabase table "${SUPABASE_TABLE}" does not exist yet. Run the setup SQL in Supabase SQL Editor and retry.`
      );
    }
    throw new Error(`Supabase save failed (HTTP ${res.status}): ${txt.slice(0, 180)}`);
  }
}

async function readStoreArray<T>(key: StoreKey, localFile: string, fallbackSeed?: T[]): Promise<T[]> {
  const sb = getSupabaseConfig();
  if (sb) {
    const result = await supabaseReadRow<T>(key);
    if (result.found && result.data) {
      return result.data;
    }
    if (!result.error && !result.found) {
      const localData = readJsonArray<T>(localFile);
      const seed = localData.length > 0 ? localData : fallbackSeed || [];
      if (seed.length > 0) {
        try {
          await supabaseWriteRow(key, seed);
        } catch {
          // ignore initial seed write errors on read
        }
      }
      return seed;
    }
  }
  const local = readJsonArray<T>(localFile);
  return local.length > 0 ? local : fallbackSeed || [];
}

async function writeStoreArray<T>(key: StoreKey, localFile: string, data: T[]): Promise<void> {
  const sb = getSupabaseConfig();
  if (sb) {
    await supabaseWriteRow(key, data);
  }
  try {
    writeJsonArray(localFile, data);
  } catch {
    // local cache write is best-effort when Supabase is primary
  }
}

async function appendStoreRecord<T>(key: StoreKey, localFile: string, record: T): Promise<void> {
  const current = await readStoreArray<T>(key, localFile);
  const next = [record, ...current].slice(0, 500);
  await writeStoreArray(key, localFile, next);
}

function readAdminAuthRecord(): AdminAuthRecord | null {
  try {
    const { adminAuthFile } = getDataPaths();
    const candidate = fs.existsSync(adminAuthFile)
      ? adminAuthFile
      : path.join(PRIMARY_DATA_DIR, 'admin-auth.json');
    if (!fs.existsSync(candidate)) return null;
    const raw = fs.readFileSync(candidate, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AdminAuthRecord>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed as AdminAuthRecord;
    }
    return null;
  } catch {
    return null;
  }
}

function verifyEnvPasscode(candidate: string, configured: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(configured).digest();
  return crypto.timingSafeEqual(a, b);
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPasswordHash(password: string, record: AdminAuthRecord): boolean {
  const computed = crypto.scryptSync(password, record.salt, 64);
  const stored = Buffer.from(record.hash, 'hex');
  if (computed.length !== stored.length) return false;
  return crypto.timingSafeEqual(computed, stored);
}

function createAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + 12 * 60 * 60 * 1000,
    }),
    'utf8'
  ).toString('base64url');

  const sig = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Admin sign-in required.' });
  }
  const token = auth.slice(7).trim();
  if (!verifyAdminToken(token)) {
    return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
  }
  next();
}

function sanitizeHttpUrl(raw: unknown): string | undefined {
  const val = String(raw || '').trim();
  if (!val) return undefined;
  try {
    const parsed = new URL(val);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function sanitizeImageSrc(raw: unknown): string {
  const val = String(raw || '').trim();
  if (!val) return '/assets/aistudio/Screenshot_2026-11-30_at_10.14.14_aeb6292a.png';
  if (val.startsWith('/') && !val.startsWith('//')) {
    return val;
  }
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(val) && val.length <= 1_800_000) {
    return val;
  }
  const parsed = sanitizeHttpUrl(val);
  return parsed ?? '/assets/aistudio/Screenshot_2026-11-30_at_10.14.14_aeb6292a.png';
}

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function reindexProjects(list: ProjectItem[]): ProjectItem[] {
  return list.map((proj, idx) => ({
    ...proj,
    index: String(idx + 1).padStart(2, '0'),
  }));
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function buildStudioContext(): Promise<string> {
  const { projectsFile } = ensureDataFiles();
  const projects = await readStoreArray<ProjectItem>('projects', projectsFile, defaultProjects);
  const liveLines = projects
    .filter((p) => p.status === 'live')
    .map((p) => `- ${p.title}${p.liveUrl ? ` (${p.liveUrl})` : ''}: ${p.shortDescription}`)
    .join('\n');
  const buildingLines = projects
    .filter((p) => p.status === 'in-development')
    .map((p) => `- ${p.title}: ${p.shortDescription}`)
    .join('\n');

  return `
You are Ask Hive, the AI receptionist and technical consultant for BEE HIVE — an independent digital studio run by Akingbehin Bibioluwa (Nigeria / Worldwide).

Studio Contact & Payment Details:
- Studio Name: BEE HIVE
- Founder / Principal: Akingbehin Bibioluwa
- WhatsApp: 08142377233 (+234 814 237 7233)
- Email: bibakingbehin@gmail.com
- GitHub: github.com/dfwbee
- Manual Bank Transfer: Moniepoint · Account Number: 8142377233 · Account Name: Akingbehin Bibioluwa

Core Audience:
Local and growing businesses including salons, restaurants, sports clubs, retail/hardware shops, fashion houses, and startups.

Pricing Packages (Recommended Starting Prices & Ranges):
1. Brand Landing & Launch Site — From ₦100,000 (1–2 weeks): Basic Landing Page (₦100k – ₦150k), Premium Brand Website (₦150k – ₦220k), Brand Launch Website (₦220k – ₦300k).
2. Business Website & Catalogue — From ₦200,000 (2–3 weeks): Starter Business Website (₦200k – ₦280k), Business Website & Catalogue (₦280k – ₦400k).
3. Booking & Deposit Platform (Salons, Clubs, Clinics) — From ₦350,000 (3–4 weeks): Basic Booking Platform (₦350k – ₦450k), Advanced Booking Platform (₦450k – ₦650k). Includes slots, 30% deposit logic, admin pricing controls, and WhatsApp/email alerts.
4. Full-Stack Web Application — From ₦600,000 (4–6 weeks): Starter Full-Stack Application (₦600k – ₦900k), Advanced Web Application (₦900k – ₦1.5m).
5. AI-Powered Web Product — From ₦800,000 (₦800k – ₦2m+, 4–8 weeks): Structured AI workflows, custom UX, accounts, and backend integration.
Note: Bookings lock a project slot with a 50% kickoff deposit via Paystack or manual Moniepoint transfer (8142377233 · Akingbehin Bibioluwa).

Live Portfolio Projects:
${liveLines}

Currently Building:
${buildingLines}

Instructions:
- Be concise, warm, confident, and helpful (2–4 sentences unless listing pricing).
- Answer questions about capabilities (yes, we build salon booking sites, restaurant ordering, helpdesks, shops, etc.), timelines, pricing, and how to book.
- Encourage sharing their name, business type, and WhatsApp/email if they want Bibioluwa to follow up, or direct them to /book or WhatsApp (08142377233).
`;
}

export function createApiApp(): Express {
  const paths = ensureDataFiles();
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, studio: 'BEE HIVE' });
  });

  // Public Projects Read
  app.get('/api/projects', async (_req: Request, res: Response) => {
    try {
      const projects = await readStoreArray<ProjectItem>('projects', paths.projectsFile, defaultProjects);
      res.setHeader('Cache-Control', 'no-store');
      res.json({ projects: projects.length > 0 ? projects : defaultProjects });
    } catch {
      res.json({ projects: defaultProjects });
    }
  });

  // 1. Ask Hive AI Receptionist Endpoint
  app.post('/api/ask-hive', async (req: Request, res: Response) => {
    const body = req.body as {
      messages?: Array<{ role: 'user' | 'assistant'; content: string }>;
      lead?: { name?: string; contact?: string; businessType?: string; notes?: string };
    };

    if (body?.lead && (body.lead.name || body.lead.contact)) {
      const name = String(body.lead.name || '').trim().slice(0, 120);
      const contact = String(body.lead.contact || '').trim().slice(0, 160);
      if (!name || !contact) {
        return res
          .status(400)
          .json({ error: 'Please provide both your name and WhatsApp or email.' });
      }
      const record = {
        id: `ENQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        source: 'ask-hive-chatbot',
        name,
        contact,
        businessType: String(body.lead.businessType || 'General').slice(0, 100),
        notes: String(body.lead.notes || '').slice(0, 1000),
        status: 'new',
        createdAt: new Date().toISOString(),
      };
      try {
        await appendStoreRecord('enquiries', paths.enquiriesFile, record);
      } catch (err) {
        return res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to save enquiry.',
        });
      }
      return res.json({
        saved: true,
        enquiryId: record.id,
        reply: `Thank you, ${name}. Your enquiry (${record.id}) has been logged for Akingbehin Bibioluwa. You can also message WhatsApp directly on 08142377233 or lock a build slot on the Booking page.`,
      });
    }

    const messages = Array.isArray(body?.messages) ? body.messages.slice(-10) : [];
    const lastUserMessage = messages.filter((m) => m.role === 'user').pop()?.content?.trim();

    if (!lastUserMessage) {
      return res.status(400).json({ error: 'Please enter a message.' });
    }

    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in Settings > Secrets yet. You can message WhatsApp (08142377233) or email bibakingbehin@gmail.com directly.',
      });
    }

    try {
      const conversationText = messages
        .map((m) => `${m.role === 'user' ? 'Visitor' : 'Ask Hive'}: ${String(m.content).slice(0, 800)}`)
        .join('\n');

      const systemInstruction = await buildStudioContext();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `${conversationText}\n\nRespond as Ask Hive to the visitor's latest message.`,
        config: {
          systemInstruction,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        throw new Error('Empty model response');
      }

      return res.json({ reply });
    } catch (err) {
      console.error('Ask Hive API error:', err);
      return res.status(502).json({
        error:
          'Ask Hive could not reach the AI service right now. Please try again or reach out on WhatsApp (08142377233).',
      });
    }
  });

  // 2. Project Booking with Manual Moniepoint Transfer
  app.post('/api/bookings', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      name?: string;
      email?: string;
      whatsapp?: string;
      businessName?: string;
      packageId?: string;
      packageName?: string;
      packagePrice?: number;
      depositAmount?: number;
      kickoffDate?: string;
      transferReference?: string;
      senderName?: string;
      notes?: string;
    };

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const whatsapp = String(body.whatsapp || '').trim();
    const packageName = String(body.packageName || '').trim();
    const kickoffDate = String(body.kickoffDate || '').trim();
    const senderName = String(body.senderName || '').trim();
    const transferReference = String(body.transferReference || '').trim();

    if (!name || !email || !whatsapp || !packageName || !kickoffDate) {
      return res.status(400).json({
        error: 'Please complete all required client, package, and kickoff date fields.',
      });
    }

    const bookingId = `BH-${new Date().getFullYear()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;

    const record = {
      bookingId,
      name: name.slice(0, 120),
      email: email.slice(0, 160),
      whatsapp: whatsapp.slice(0, 40),
      businessName: String(body.businessName || '').trim().slice(0, 120),
      packageId: String(body.packageId || '').slice(0, 60),
      packageName: packageName.slice(0, 120),
      packagePrice: Number(body.packagePrice) || 0,
      depositAmount: Number(body.depositAmount) || 0,
      kickoffDate: kickoffDate.slice(0, 40),
      paymentMethod: 'Manual Bank Transfer (Moniepoint 8142377233)',
      senderName: senderName.slice(0, 120),
      transferReference: transferReference.slice(0, 120),
      notes: String(body.notes || '').trim().slice(0, 1500),
      status: transferReference ? 'pending_verification' : 'awaiting_transfer',
      createdAt: new Date().toISOString(),
    };

    appendJsonRecord(paths.bookingsFile, record);

    return res.status(201).json({
      ok: true,
      booking: record,
    });
  });

  // 4. General Contact Enquiry Endpoint
  app.post('/api/contact', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      name?: string;
      email?: string;
      company?: string;
      projectType?: string;
      budget?: string;
      description?: string;
    };

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const description = String(body.description || '').trim();

    if (!name || !email || description.length < 15) {
      return res.status(400).json({
        error: 'Please fill in your name, valid email, and project description.',
      });
    }

    const record = {
      id: `MSG-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      source: 'contact-form',
      name: name.slice(0, 120),
      email: email.slice(0, 160),
      company: String(body.company || '').trim().slice(0, 120),
      projectType: String(body.projectType || '').trim().slice(0, 120),
      budget: String(body.budget || '').trim().slice(0, 120),
      description: description.slice(0, 2500),
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    appendJsonRecord(paths.enquiriesFile, record);
    return res.status(201).json({ ok: true, enquiryId: record.id });
  });

  // =========================================================================
  // 5. ADMIN AUTHENTICATION & MANAGEMENT ROUTES
  // =========================================================================

  app.get('/api/admin/auth/status', (_req: Request, res: Response) => {
    const envPass = getConfiguredEnvPasscode();
    const claimed = readAdminAuthRecord();
    const needsSetup = !envPass && !claimed;
    res.json({
      configured: Boolean(envPass || claimed),
      needsSetup,
      mode: envPass ? 'env' : claimed ? 'claimed' : 'unclaimed',
    });
  });

  app.post('/api/admin/auth/setup', (req: Request, res: Response) => {
    const envPass = getConfiguredEnvPasscode();
    if (envPass) {
      return res.status(403).json({
        error: 'Admin passcode is managed via server environment configuration.',
      });
    }
    if (readAdminAuthRecord()) {
      return res.status(403).json({
        error: 'Admin password has already been claimed. Please sign in.',
      });
    }

    const password = String((req.body as { password?: string })?.password || '');
    if (password.length < 8) {
      return res.status(400).json({
        error: 'Please choose an admin password of at least 8 characters.',
      });
    }

    const { salt, hash } = hashPassword(password);
    const currentPaths = ensureDataFiles();
    fs.writeFileSync(
      currentPaths.adminAuthFile,
      JSON.stringify({ salt, hash, claimedAt: new Date().toISOString() }, null, 2),
      'utf8'
    );

    const token = createAdminToken();
    return res.status(201).json({ ok: true, token });
  });

  app.post('/api/admin/auth/login', (req: Request, res: Response) => {
    const password = String((req.body as { password?: string })?.password || '').trim();
    if (!password) {
      return res.status(400).json({ error: 'Please enter your admin password.' });
    }

    const envPass = getConfiguredEnvPasscode();
    if (envPass) {
      if (!verifyEnvPasscode(password, envPass)) {
        return res.status(401).json({ error: 'Incorrect admin password.' });
      }
      return res.json({ ok: true, token: createAdminToken() });
    }

    const record = readAdminAuthRecord();
    if (!record) {
      return res.status(400).json({
        error: 'No admin password has been set yet. Complete first-run setup first.',
      });
    }

    if (!verifyPasswordHash(password, record)) {
      return res.status(401).json({ error: 'Incorrect admin password.' });
    }

    return res.json({ ok: true, token: createAdminToken() });
  });

  // Admin: Storage Persistence Diagnostics
  app.get('/api/admin/storage-status', requireAdmin, async (_req: Request, res: Response) => {
    const sb = getSupabaseConfig();
    if (sb) {
      const check = await supabaseReadRow<unknown>('projects');
      if (check.error) {
        return res.json({
          persistent: false,
          mode: 'supabase-error',
          tableReady: false,
          warning: check.error,
        });
      }
      return res.json({ persistent: true, mode: 'supabase', tableReady: true });
    }
    const isLocalDisk = getDataDir() === PRIMARY_DATA_DIR;
    return res.json({
      persistent: isLocalDisk,
      mode: isLocalDisk ? 'local-disk' : 'ephemeral-tmp',
      tableReady: isLocalDisk,
      warning: isLocalDisk
        ? undefined
        : 'Serverless temporary storage resets on refresh. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables to persist changes permanently.',
    });
  });

  // Admin: Upload Project Screenshot (safe confined write locally, inline compressed data URI on serverless)
  app.post('/api/admin/upload', requireAdmin, (req: Request, res: Response) => {
    const { contentType, base64Data } = (req.body ?? {}) as {
      contentType?: string;
      base64Data?: string;
    };

    const normalizedType = String(contentType || '').toLowerCase();
    const extMap: Record<string, { ext: string; mime: string }> = {
      'image/png': { ext: '.png', mime: 'image/png' },
      'image/jpeg': { ext: '.jpg', mime: 'image/jpeg' },
      'image/jpg': { ext: '.jpg', mime: 'image/jpeg' },
      'image/webp': { ext: '.webp', mime: 'image/webp' },
    };
    const meta = extMap[normalizedType];
    if (!meta) {
      return res.status(400).json({
        error: 'Unsupported image type. Please upload a PNG, JPG, or WebP screenshot.',
      });
    }

    const cleanB64 = String(base64Data || '')
      .replace(/^data:[^;]+;base64,/, '')
      .replace(/\s+/g, '');
    if (!cleanB64) {
      return res.status(400).json({ error: 'Missing image data.' });
    }

    const buffer = Buffer.from(cleanB64, 'base64');
    if (buffer.length === 0 || buffer.length > 3 * 1024 * 1024) {
      return res.status(400).json({ error: 'Compressed screenshot must be under 3 MB.' });
    }

    const uploadsDir = getUploadsDir();
    // On read-only serverless hosts (e.g. Vercel), /tmp files vanish across CDN/containers.
    // Return a compact data URI when compressed under 1.2 MB so it persists directly in the project record.
    if (uploadsDir === FALLBACK_UPLOADS_DIR) {
      const dataUri = `data:${meta.mime};base64,${cleanB64}`;
      if (dataUri.length > 1_800_000) {
        return res.status(400).json({
          error: 'Screenshot is still too large after compression. Try a smaller image or paste an image URL.',
        });
      }
      return res.status(201).json({ ok: true, url: dataUri });
    }

    const safeFilename = `project-${crypto.randomUUID()}${meta.ext}`;
    const targetPath = path.resolve(uploadsDir, safeFilename);
    if (!targetPath.startsWith(uploadsDir + path.sep)) {
      return res.status(400).json({ error: 'Invalid upload path.' });
    }

    fs.writeFileSync(targetPath, buffer);
    return res.status(201).json({ ok: true, url: `/assets/uploads/${safeFilename}` });
  });

  // Admin: Projects CRUD & Status Toggle (Currently Building <-> Live)
  app.get('/api/admin/projects', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const projects = await readStoreArray<ProjectItem>('projects', paths.projectsFile, defaultProjects);
      res.setHeader('Cache-Control', 'no-store');
      res.json({ projects });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load projects.' });
    }
  });

  app.post('/api/admin/projects', requireAdmin, async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Partial<ProjectItem>;
    const title = String(body.title || '').trim().slice(0, 100);
    const category = String(body.category || '').trim().slice(0, 120);
    const shortDescription = String(body.shortDescription || '').trim().slice(0, 400);

    if (!title || !category || !shortDescription) {
      return res.status(400).json({
        error: 'Project title, category, and short description are required.',
      });
    }

    try {
      const existing = await readStoreArray<ProjectItem>('projects', paths.projectsFile, defaultProjects);
      const baseSlug = slugifyTitle(title) || `project-${Date.now()}`;
      const slug = existing.some((p) => p.slug === baseSlug)
        ? `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`
        : baseSlug;

      const status: ProjectStatus = body.status === 'in-development' ? 'in-development' : 'live';
      const statusLabel = status === 'live' ? 'Live' : 'In development';
      const safeLiveUrl = sanitizeHttpUrl(body.liveUrl);
      const safeHeroImage = sanitizeImageSrc(body.heroImage);

      const technologies = Array.isArray(body.technologies)
        ? body.technologies.map((t) => String(t).trim()).filter(Boolean).slice(0, 12)
        : ['React & TypeScript', 'Tailwind CSS'];

      const implementedFeatures = Array.isArray(body.implementedFeatures)
        ? body.implementedFeatures.map((f) => String(f).trim()).filter(Boolean).slice(0, 12)
        : [shortDescription];

      const plannedFeatures = Array.isArray(body.plannedFeatures)
        ? body.plannedFeatures.map((f) => String(f).trim()).filter(Boolean).slice(0, 12)
        : undefined;

      const newProject: ProjectItem = {
        id: slug,
        slug,
        index: '01',
        title,
        category,
        status,
        statusLabel,
        year: String(body.year || (status === 'live' ? new Date().getFullYear() : 'In Progress')).slice(
          0,
          30
        ),
        locationOrDomain: String(body.locationOrDomain || 'Nigeria / Web').trim().slice(0, 80),
        shortDescription,
        ...(safeLiveUrl ? { liveUrl: safeLiveUrl } : {}),
        heroImage: safeHeroImage,
        heroImageAlt: String(body.heroImageAlt || `${title} preview screenshot`).slice(0, 180),
        paletteReference: ['#1F140E', '#F3E6D8', '#C68642'],
        overview: String(body.overview || shortDescription).trim().slice(0, 2000),
        problem: String(
          body.problem ||
            `${title} was built to replace fragmented manual workflows with a clean, purpose-built digital experience.`
        )
          .trim()
          .slice(0, 2000),
        objectives:
          Array.isArray(body.objectives) && body.objectives.length > 0
            ? body.objectives.map((o) => String(o).trim()).filter(Boolean)
            : ['Deliver a clean, responsive user journey tailored to the client business.'],
        role:
          Array.isArray(body.role) && body.role.length > 0
            ? body.role.map((r) => String(r).trim()).filter(Boolean)
            : ['UI/UX Design & Full-Stack Engineering'],
        designApproach: String(
          body.designApproach || 'Editorial typography and calm visual hierarchy built for clarity.'
        )
          .trim()
          .slice(0, 1200),
        developmentApproach: String(
          body.developmentApproach || 'Clean TypeScript architecture built for speed and maintainability.'
        )
          .trim()
          .slice(0, 1200),
        technologies,
        implementedFeatures,
        ...(status === 'in-development' && plannedFeatures?.length ? { plannedFeatures } : {}),
        visualBreakdown: [
          {
            label: 'Core Architecture',
            caption: 'Key system pillars shipped for this build.',
            items: technologies.slice(0, 4),
          },
        ],
      };

      const updated = reindexProjects([newProject, ...existing]);
      await writeStoreArray('projects', paths.projectsFile, updated);
      return res.status(201).json({ ok: true, project: updated[0], projects: updated });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to save new project.',
      });
    }
  });

  app.patch('/api/admin/projects/:id', requireAdmin, async (req: Request, res: Response) => {
    const id = req.params.id;
    const body = (req.body ?? {}) as Partial<ProjectItem>;

    try {
      const existing = await readStoreArray<ProjectItem>('projects', paths.projectsFile, defaultProjects);
      const idx = existing.findIndex((p) => p.id === id);

      if (idx === -1) {
        return res.status(404).json({ error: 'Project not found.' });
      }

      const current = existing[idx];
      const nextStatus: ProjectStatus =
        body.status === 'live' || body.status === 'in-development' ? body.status : current.status;

      const updatedProject: ProjectItem = {
        ...current,
        ...(body.title !== undefined
          ? { title: String(body.title).trim().slice(0, 100) || current.title }
          : {}),
        ...(body.category !== undefined
          ? { category: String(body.category).trim().slice(0, 120) || current.category }
          : {}),
        ...(body.shortDescription !== undefined
          ? {
              shortDescription:
                String(body.shortDescription).trim().slice(0, 400) || current.shortDescription,
            }
          : {}),
        ...(body.locationOrDomain !== undefined
          ? {
              locationOrDomain:
                String(body.locationOrDomain).trim().slice(0, 80) || current.locationOrDomain,
            }
          : {}),
        ...(body.year !== undefined
          ? { year: String(body.year).trim().slice(0, 30) || current.year }
          : {}),
        ...(body.overview !== undefined
          ? { overview: String(body.overview).trim().slice(0, 2000) || current.overview }
          : {}),
        ...(body.heroImage !== undefined ? { heroImage: sanitizeImageSrc(body.heroImage) } : {}),
        status: nextStatus,
        statusLabel: nextStatus === 'live' ? 'Live' : 'In development',
      };

      if (body.liveUrl !== undefined) {
        const sanitized = sanitizeHttpUrl(body.liveUrl);
        if (sanitized) {
          updatedProject.liveUrl = sanitized;
        } else if (String(body.liveUrl).trim() === '') {
          delete updatedProject.liveUrl;
        }
      }

      if (body.year === undefined) {
        updatedProject.year =
          nextStatus === 'live'
            ? current.year === 'In Progress'
              ? String(new Date().getFullYear())
              : current.year
            : 'In Progress';
      }

      existing[idx] = updatedProject;
      const reindexed = reindexProjects(existing);
      await writeStoreArray('projects', paths.projectsFile, reindexed);
      return res.json({ ok: true, project: reindexed[idx], projects: reindexed });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to update project.',
      });
    }
  });

  app.delete('/api/admin/projects/:id', requireAdmin, async (req: Request, res: Response) => {
    const id = req.params.id;
    try {
      const existing = await readStoreArray<ProjectItem>('projects', paths.projectsFile, defaultProjects);
      const filtered = existing.filter((p) => p.id !== id);
      if (filtered.length === existing.length) {
        return res.status(404).json({ error: 'Project not found.' });
      }
      const reindexed = reindexProjects(filtered);
      await writeStoreArray('projects', paths.projectsFile, reindexed);
      return res.json({ ok: true, projects: reindexed });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to delete project.',
      });
    }
  });

  // Admin: Bookings & Transfers Management
  app.get('/api/admin/bookings', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const bookings = await readStoreArray<Record<string, unknown>>('bookings', paths.bookingsFile, []);
      res.setHeader('Cache-Control', 'no-store');
      res.json({ bookings });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load bookings.' });
    }
  });

  app.patch('/api/admin/bookings/:bookingId', requireAdmin, async (req: Request, res: Response) => {
    const bookingId = req.params.bookingId;
    const body = (req.body ?? {}) as {
      status?: string;
      transferReference?: string;
      adminNotes?: string;
    };
    const allowedStatuses = new Set([
      'awaiting_transfer',
      'pending_verification',
      'verified_deposit',
      'in_progress',
      'completed',
      'cancelled',
    ]);

    try {
      const bookings = await readStoreArray<Record<string, unknown>>('bookings', paths.bookingsFile, []);
      const idx = bookings.findIndex((b) => b.bookingId === bookingId);
      if (idx === -1) {
        return res.status(404).json({ error: 'Booking record not found.' });
      }

      const updated = { ...bookings[idx] };
      if (body.status && allowedStatuses.has(body.status)) {
        updated.status = body.status;
      }
      if (body.transferReference !== undefined) {
        updated.transferReference = String(body.transferReference).trim().slice(0, 120);
      }
      if (body.adminNotes !== undefined) {
        updated.adminNotes = String(body.adminNotes).trim().slice(0, 1000);
      }
      updated.updatedAt = new Date().toISOString();

      bookings[idx] = updated;
      await writeStoreArray('bookings', paths.bookingsFile, bookings);
      return res.json({ ok: true, booking: updated, bookings });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to update booking.',
      });
    }
  });

  app.delete('/api/admin/bookings/:bookingId', requireAdmin, async (req: Request, res: Response) => {
    const bookingId = req.params.bookingId;
    try {
      const bookings = await readStoreArray<Record<string, unknown>>('bookings', paths.bookingsFile, []);
      const filtered = bookings.filter((b) => b.bookingId !== bookingId);
      if (filtered.length === bookings.length) {
        return res.status(404).json({ error: 'Booking record not found.' });
      }
      await writeStoreArray('bookings', paths.bookingsFile, filtered);
      return res.json({ ok: true, bookings: filtered });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to delete booking.',
      });
    }
  });

  // Admin: Enquiries & Leads Management
  app.get('/api/admin/enquiries', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const enquiries = await readStoreArray<Record<string, unknown>>('enquiries', paths.enquiriesFile, []);
      res.setHeader('Cache-Control', 'no-store');
      res.json({ enquiries });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load enquiries.' });
    }
  });

  app.patch('/api/admin/enquiries/:id', requireAdmin, async (req: Request, res: Response) => {
    const id = req.params.id;
    const status = String((req.body as { status?: string })?.status || '');
    const allowed = new Set(['new', 'contacted', 'archived']);
    if (!allowed.has(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }
    try {
      const enquiries = await readStoreArray<Record<string, unknown>>('enquiries', paths.enquiriesFile, []);
      const idx = enquiries.findIndex((e) => e.id === id);
      if (idx === -1) {
        return res.status(404).json({ error: 'Enquiry not found.' });
      }
      enquiries[idx] = { ...enquiries[idx], status, updatedAt: new Date().toISOString() };
      await writeStoreArray('enquiries', paths.enquiriesFile, enquiries);
      return res.json({ ok: true, enquiries });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to update enquiry.',
      });
    }
  });

  app.delete('/api/admin/enquiries/:id', requireAdmin, async (req: Request, res: Response) => {
    const id = req.params.id;
    try {
      const enquiries = await readStoreArray<Record<string, unknown>>('enquiries', paths.enquiriesFile, []);
      const filtered = enquiries.filter((e) => e.id !== id);
      if (filtered.length === enquiries.length) {
        return res.status(404).json({ error: 'Enquiry not found.' });
      }
      await writeStoreArray('enquiries', paths.enquiriesFile, filtered);
      return res.json({ ok: true, enquiries: filtered });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to delete enquiry.',
      });
    }
  });

  app.use('/assets/uploads', express.static(getUploadsDir()));

  return app;
}
