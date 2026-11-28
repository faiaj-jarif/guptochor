import { GameMode, GamePhase, Player } from "@/shared/types"
import { randomUUID } from "node:crypto"

export interface ServerPlayer extends Player {
    sessionToken: string
    socketId: string | null
}
export interface Room {
    code: string,
    topic: string,
    secretWord: string,
    imposterId: string | null,
    mode: GameMode,
    phase: GamePhase,
    players: ServerPlayer[],
    lastActiveAt: number
}

const rooms = new Map<string, Room>()

const CODE_CHARS = "0123456789"
const CODE_LENGTH = 4

function generateRoomCode(): string {
    let code = ""

    do {
        code = ""
        for (let i = 0; i < CODE_LENGTH; i++) {
            const randomIndex = Math.floor(Math.random() * CODE_CHARS.length)
            code += CODE_CHARS[randomIndex]
        }
    } while (rooms.has(code))

    return code
}

export function createRoom(mode: GameMode): Room {

    const room: Room = {
        code: generateRoomCode(),
        topic: "",
        secretWord: "",
        imposterId: null,
        mode: mode,
        phase: "LOBBY",
        players: [],
        lastActiveAt: Date.now(),
    }

    rooms.set(room.code, room)
    return room
}

export function getRoom(code: string): Room | undefined {
    return rooms.get(code)
}


const MAX_IDLE_TIME = 60 * 60 * 1000

export function cleanupInactiveRooms(maxIdleMs = MAX_IDLE_TIME): void {

    for (const [code, room] of rooms) {
        if (Date.now() - room.lastActiveAt > maxIdleMs) {
            rooms.delete(code)
            console.log(`Expired inactive room: ${code}`)
        }
    }
}

const INTERVAL_TIME = 5 * 60 * 1000

export function startRoomCleanup(): void {
    setInterval(() => {
        cleanupInactiveRooms(MAX_IDLE_TIME)
    }, INTERVAL_TIME)
}

const MAX_PARTICIPANTS = 16

export type AddPlayerResult =
    | { ok: true; player: ServerPlayer }
    | { ok: false; error: string }

export function addPlayerToRoom(
    room: Room,
    name: string,
    socketId: string,
    isModerator: boolean
): AddPlayerResult {
    const cleanName = name.trim()

    if (!cleanName)
        return { ok: false, error: "Name cannot be empty" }

    if (room.phase !== "LOBBY")
        return { ok: false, error: "Game has already started" }

    if (room.players.length >= MAX_PARTICIPANTS)
        return { ok: false, error: "Room is full" }

    const nameTaken = room.players.some(
        (p) => p.name.toLowerCase() === cleanName.toLowerCase()
    )

    if (nameTaken)
        return { ok: false, error: "That name is already taken" }

    const player: ServerPlayer = {
        id: randomUUID(),
        name: cleanName,
        isModerator,
        isConnected: true,
        sessionToken: randomUUID(),
        socketId,
    }

    room.players.push(player)
    room.lastActiveAt = Date.now()

    return { ok: true, player }
}