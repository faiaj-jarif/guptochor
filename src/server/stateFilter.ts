import { Room } from "@/server/roomStore"
import { ClientRoomState, Player, PlayerRole } from "@/shared/types"

function getPlayerRole(room: Room, player: Player): PlayerRole {
    if (player.isModerator)
        return "MODERATOR"

    if (room.imposterId === player.id)
        return "IMPOSTER"

    return "PLAYER"
}

export function getClientRoomState(
    room: Room,
    playerId: string
): ClientRoomState | null {

    const player = room.players.find((p) => p.id === playerId)
    if (!player)
        return null

    const myRole = getPlayerRole(room, player)
    const isResults = room.phase === "RESULTS"

    const canSeeSecretWord =
        myRole === "MODERATOR" ||
        isResults ||
        (myRole === "PLAYER" && room.phase !== "LOBBY")

    const canSeeImposter = (myRole === "MODERATOR") || isResults
    const publicPlayers: Player[] = room.players.map((p) => ({
        id: p.id,
        name: p.name,
        isModerator: p.isModerator,
        isConnected: p.isConnected
    }))

    return {
        code: room.code,
        mode: room.mode,
        phase: room.phase,
        players: publicPlayers,
        topic: room.topic,
        secretWord: canSeeSecretWord ? room.secretWord : null,
        imposterId: canSeeImposter ? room.imposterId : null,
        myPlayerId: player.id,
        myRole: myRole,
    }
}

