import { Server, Socket } from "socket.io"
import { Room, getRoom, createRoom, addPlayerToRoom } from "@/server/roomStore"
import { getClientRoomState } from "@/server/stateFilter"
import { GameMode, RoomAuthResponse, SessionCredentials } from "@/shared/types"

export function broadcastRoomState(io: Server, room: Room): void {
    for (const player of room.players) {
        if (!player.socketId)
            continue

        const state = getClientRoomState(room, player.id)
        if (state)
            io.to(player.socketId).emit("room:state", state)
    }
}

function getModeratorLobbyRoom(socket: Socket): Room | null {
    const roomCode = socket.data.roomCode as string | undefined
    const playerId = socket.data.playerId as string | undefined

    if (!roomCode || !playerId)
        return null

    const room = getRoom(roomCode)
    if (!room || room.phase !== "LOBBY")
        return null

    const sender = room.players.find((p) => p.id === playerId)
    if (!sender || !sender.isModerator)
        return null

    return room
}

export function registerRoomHandlers(io: Server, socket: Socket): void {
    socket.on(
        "room:create",
        (
            payload: { name: string, mode: GameMode },
            callback: (res: RoomAuthResponse) => void
        ) => {
            if (!payload.name.trim()) {
                callback({ ok: false, error: "Name cannot be empty" })
                return
            }

            const room = createRoom(payload.mode)
            const result = addPlayerToRoom(room, payload.name, socket.id, true)

            if (!result.ok) {
                callback({ ok: false, error: result.error })
                return
            }

            socket.data.roomCode = room.code
            socket.data.playerId = result.player.id

            callback({
                ok: true,
                credentials: {
                    roomCode: room.code,
                    playerId: result.player.id,
                    sessionToken: result.player.sessionToken
                }
            })

            broadcastRoomState(io, room)
        }
    )

    socket.on(
        "room:join",
        (
            payload: { roomCode: string, name: string },
            callback: (res: RoomAuthResponse) => void
        ) => {
            const room = getRoom(payload.roomCode.trim())

            if (!room) {
                callback({ ok: false, error: "Room not found" })
                return
            }

            const result = addPlayerToRoom(room, payload.name, socket.id, false)

            if (!result.ok) {
                callback({ ok: false, error: result.error })
                return
            }

            socket.data.roomCode = room.code
            socket.data.playerId = result.player.id

            callback({
                ok: true,
                credentials: {
                    roomCode: room.code,
                    playerId: result.player.id,
                    sessionToken: result.player.sessionToken
                }
            })

            broadcastRoomState(io, room)
        }
    )

    socket.on(
        "room:reconnect",
        (
            credentials: SessionCredentials,
            callback: (res: RoomAuthResponse) => void
        ) => {
            const room = getRoom(credentials.roomCode)
            if (!room) {
                callback({ ok: false, error: "Room not found" })
                return
            }

            const player = room.players.find(
                (p) => p.id === credentials.playerId &&
                    p.sessionToken === credentials.sessionToken
            )

            if (!player) {
                callback({ ok: false, error: "Invalid session" })
                return
            }

            player.socketId = socket.id
            player.isConnected = true
            room.lastActiveAt = Date.now()

            socket.data.roomCode = room.code
            socket.data.playerId = player.id

            callback({ ok: true, credentials })
            broadcastRoomState(io, room)
        }
    )

    socket.on("disconnect", () => {
        const roomCode = socket.data.roomCode as string | undefined
        const playerId = socket.data.playerId as string | undefined

        if (!roomCode || !playerId)
            return

        const room = getRoom(roomCode)
        if (!room)
            return

        const player = room.players.find((p) => p.id === playerId)
        if (!player)
            return

        if (player.socketId !== socket.id)
            return

        player.socketId = null
        player.isConnected = false
        room.lastActiveAt = Date.now()

        broadcastRoomState(io, room)
    })

    socket.on(
        "lobby:updateSetup",
        (payload: { mode?: GameMode, topic?: string, secretWord?: string}) => {
            const room = getModeratorLobbyRoom(socket)
            if (!room)
                return

            if (payload.mode !== undefined)
                room.mode = payload.mode

            if (payload.topic !== undefined)
                room.topic = payload.topic
            
            if (payload.secretWord !== undefined)
                room.secretWord = payload.secretWord

            room.lastActiveAt = Date.now()
            broadcastRoomState(io, room)
        }
    )

    socket.on(
        "lobby:kickPlayer",
        (payload: { targetPlayerId: string}) => {
            const room = getModeratorLobbyRoom(socket)
            if (!room)
                return

            const target = room.players.find((p) => p.id === payload.targetPlayerId)
            if (!target || target.isModerator)
                return

            room.players = room.players.filter((p) => p.id !== target.id)
            room.lastActiveAt = Date.now()

            if (target.socketId) {
                io.to(target.socketId).emit(
                    "room:kicked",
                    "You were removed by the moderator"
                )
            }

            broadcastRoomState(io,room)
        }
    )

    socket.on(
        "lobby:transferModerator",
        (payload: {targetPlayerId: string}) => {
            const room = getModeratorLobbyRoom(socket)
            if (!room)
                return

            const currentMod = room.players.find(
                (p) => p.id === socket.data.playerId
            )

            const target = room.players.find(
                (p) => p.id === payload.targetPlayerId
            )

            if (!currentMod || !target || currentMod.id == target.id)
                return

            currentMod.isModerator = false
            target.isModerator = true
            room.lastActiveAt = Date.now()

            broadcastRoomState(io, room)
        }
    )
}