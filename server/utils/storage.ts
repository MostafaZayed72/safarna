import { promises as fs } from 'node:fs'
import { join } from 'node:path'

const BUNDLED_DATA_DIR = join(process.cwd(), 'server', 'data')
const RUNTIME_DATA_DIR = process.env.VERCEL ? '/tmp/safarna-data' : BUNDLED_DATA_DIR

async function ensureDataDir() {
  await fs.mkdir(RUNTIME_DATA_DIR, { recursive: true })
}

export async function readJsonFile<T>(filename: string, fallback: T): Promise<T> {
  await ensureDataDir()
  const runtimePath = join(RUNTIME_DATA_DIR, filename)
  try {
    const raw = await fs.readFile(runtimePath, 'utf-8')
    return JSON.parse(raw) as T
  } catch {
    if (RUNTIME_DATA_DIR !== BUNDLED_DATA_DIR) {
      try {
        const bundledRaw = await fs.readFile(join(BUNDLED_DATA_DIR, filename), 'utf-8')
        const parsed = JSON.parse(bundledRaw) as T
        await writeJsonFile(filename, parsed)
        return parsed
      } catch {
        // Fallback below
      }
    }
    await writeJsonFile(filename, fallback)
    return fallback
  }
}

export async function writeJsonFile<T>(filename: string, data: T): Promise<void> {
  await ensureDataDir()
  const runtimePath = join(RUNTIME_DATA_DIR, filename)
  await fs.writeFile(runtimePath, JSON.stringify(data, null, 2), 'utf-8')
}
