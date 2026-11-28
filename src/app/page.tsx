"use client"

import { useEffect, useState } from "react"
import { socket } from "@/socket"
import { ClientRoomState, GameMode, RoomAuthResponse } from "@/shared/types"
import { clearSession, loadSession, saveSession } from "@/lib/session"
import HomeScreen from "@/components/HomeScreen"
import LobbyScreen from "@/components/LobbyScreen"

export default function Home() {
    const [roomState, setRoomState] = useState<ClientRoomState | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [initialRoomCode, setInitialRoomCode] = useState("")
    const [isCheckingSession, setIsCheckingSession] = useState(true)

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        const codeFromUrl = params.get("room")
        if (codeFromUrl)
            setInitialRoomCode(codeFromUrl)

        if (!loadSession())
            setIsCheckingSession(false)


        function tryReconnect() {
            const saved = loadSession()
            if (!saved) {
                setIsCheckingSession(false)
                return
            }

            socket.emit("room:reconnect", saved, (res: RoomAuthResponse) => {
                if (!res.ok) {
                    clearSession()
                    setIsCheckingSession(false)
                }
            })
        }

        function onRoomState(state: ClientRoomState) {
            setRoomState(state)
            setError(null)
            setIsCheckingSession(false)
        }

        function onKicked(reason: string) {
            clearSession()
            setRoomState(null)
            setError(reason)
        }

        socket.on("connect", tryReconnect)
        socket.on("room:state", onRoomState)
        socket.on("room:kicked", onKicked)

        if (socket.connected)
            tryReconnect()

        return () => {
            socket.off("connect", tryReconnect)
            socket.off("room:state", onRoomState)
            socket.off("room:kicked", onKicked)
        }
    }, [])

    function handleCreateRoom(name: string, mode: GameMode) {
        setError(null)
        socket.emit(
            "room:create",
            { name, mode },
            (res: RoomAuthResponse) => {
                if (!res.ok) {
                    setError(res.error)
                    return
                }

                saveSession(res.credentials)
            }
        )
    }

    function handleJoinRoom(roomCode: string, name: string) {
        setError(null)
        socket.emit(
            "room:join",
            { roomCode, name },
            (res: RoomAuthResponse) => {
                if (!res.ok) {
                    setError(res.error)
                    return
                }

                saveSession(res.credentials)
            }
        )
    }

    function handleKickPlayer(targetPlayerId: string) {
        socket.emit("lobby:kickPlayer", { targetPlayerId })
    }

    function handleTransferModerator(targetPlayerId: string) {
        socket.emit("lobby:transferModerator", { targetPlayerId })
    }

    function handleUpdateSetup(setup: {
        mode?: GameMode
        topic?: string
        secretWord?: string
    }) {
        socket.emit("lobby:updateSetup", setup)
    }

    if (isCheckingSession) {
        return (
            <main className="min-h-screen bg-zinc-950 text-zinc-400 flex items-center justify-center">
                <p className="text-sm">Reconnecting...</p>
            </main>
        )
    }

    if (!roomState) {
        return (
            <HomeScreen
                key={initialRoomCode}
                initialRoomCode={initialRoomCode}
                error={error}
                onCreateRoom={handleCreateRoom}
                onJoinRoom={handleJoinRoom}
            />
        )
    }

    return (
        <LobbyScreen
            roomState={roomState}
            onKickPlayer={handleKickPlayer}
            onTransferModerator={handleTransferModerator}
            onUpdateSetup={handleUpdateSetup}
        />
    )
}