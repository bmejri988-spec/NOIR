import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

function readEnvValue(name: string) {
  const envFiles = [".env.local", ".env.development", ".env"]

  for (const fileName of envFiles) {
    const filePath = join(process.cwd(), fileName)

    if (!existsSync(filePath)) {
      continue
    }

    const content = readFileSync(filePath, "utf8")
    const match = content.match(
      new RegExp(`^${name}=(.*)$`, "m"),
    )

    if (!match) {
      continue
    }

    return match[1].trim().replace(/^['"]|['"]$/g, "")
  }

  return process.env[name] ?? ""
}

export function getAdminEmails() {
  return Array.from(
    new Set(
      readEnvValue("ADMIN_EMAILS")
        .split(/[\n,;]+/)
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean),
    ),
  )
}

export function isAdminEmail(email?: string | null) {
  if (!email) {
    return false
  }

  return getAdminEmails().includes(email.trim().toLowerCase())
}

export function getDestinationForEmail(email?: string | null) {
  return isAdminEmail(email) ? "/admin/dashboard" : "/account"
}