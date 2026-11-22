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