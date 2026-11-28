export type GameMode = "OFFLINE_TABLE" | "ONLINE_LOBBY"

export type GamePhase =
    | "LOBBY"
    | "REVEAL"
    | "CLUES"
    | "DISCUSSION"
    | "VOTING"
    | "RESOLUTION"
    | "RESULTS"

export interface Player {
    id: string
    name: string
    isModerator: boolean
    isConnected: boolean
}

export type PlayerRole = "MODERATOR" | "PLAYER" | "IMPOSTER"

export interface ClientRoomState {
    code: string,
    mode: GameMode,
    phase: GamePhase,
    players: Player[],
    topic: string,
    secretWord: string | null,
    imposterId: string | null,
    myPlayerId: string,
    myRole: PlayerRole
}

export interface SessionCredentials {
    roomCode: string,
    playerId: string,
    sessionToken: string
}

export type RoomAuthResponse =
    | { ok: true; credentials: SessionCredentials }
    | { ok: false; error: string }

