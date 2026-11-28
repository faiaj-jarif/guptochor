import { SessionCredentials } from "@/shared/types"

const SESSION_KEY = "guptochor_session"


export function saveSession(credentials: SessionCredentials): void {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(credentials))
}


export function loadSession(): SessionCredentials | null {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw)
        return null

    try {
        return JSON.parse(raw) as SessionCredentials
    } catch {
        return null
    }
}


export function clearSession(): void {
    sessionStorage.removeItem(SESSION_KEY)
}