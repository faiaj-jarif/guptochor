import { GameMode, GamePhase, Player } from "@/shared/types"

export interface Room {
    code: string,
    topic: string,
    secretWord: string,
    imposterId: string | null,
    mode: GameMode,
    phase: GamePhase,
    players: Player[],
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