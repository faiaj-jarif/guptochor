"use client"

import { useState } from "react"
import { GameMode } from "@/shared/types"

interface HomeScreenProps {
    initialRoomCode: string
    error: string | null
    onCreateRoom: (name: string, mode: GameMode) => void
    onJoinRoom: (roomCode: string, name: string) => void
}

export default function HomeScreen({
    initialRoomCode,
    error,
    onCreateRoom,
    onJoinRoom,
}: HomeScreenProps) {
    const [name, setName] = useState("")
    const [roomCode, setRoomCode] = useState(initialRoomCode)
    const [mode, setMode] = useState<GameMode>("ONLINE_LOBBY")

    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-6">
            <div className="w-full max-w-md space-y-6">
                <div className="text-center space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight">GuptoChor</h1>
                    <p className="text-sm text-zinc-400">
                        Find the imposter among your friends
                    </p>
                </div>

                {error && (
                    <p className="rounded-lg border border-rose-800 bg-rose-950/60 px-4 py-2 text-sm text-rose-300">
                        {error}
                    </p>
                )}

                <div className="space-y-2">
                    <label className="text-sm text-zinc-300">Your Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your display name"
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    />
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3">
                    <h2 className="font-semibold">Create a Room</h2>
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => setMode("ONLINE_LOBBY")}
                            className={`rounded-lg border px-3 py-2 text-sm ${
                                mode === "ONLINE_LOBBY"
                                    ? "border-indigo-500 bg-indigo-600/20 text-indigo-300"
                                    : "border-zinc-800 bg-zinc-900 text-zinc-400"
                            }`}
                        >
                            Online Lobby
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode("OFFLINE_TABLE")}
                            className={`rounded-lg border px-3 py-2 text-sm ${
                                mode === "OFFLINE_TABLE"
                                    ? "border-indigo-500 bg-indigo-600/20 text-indigo-300"
                                    : "border-zinc-800 bg-zinc-900 text-zinc-400"
                            }`}
                        >
                            Offline Table
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={() => onCreateRoom(name, mode)}
                        className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-500"
                    >
                        Create Room
                    </button>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3">
                    <h2 className="font-semibold">Join a Room</h2>
                    <input
                        type="text"
                        value={roomCode}
                        onChange={(e) => setRoomCode(e.target.value)}
                        placeholder="4-digit room code"
                        maxLength={4}
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                    <button
                        type="button"
                        onClick={() => onJoinRoom(roomCode, name)}
                        className="w-full rounded-lg bg-emerald-600 py-2 text-sm font-medium text-white hover:bg-emerald-500"
                    >
                        Join Room
                    </button>
                </div>
            </div>
        </main>
    )
}