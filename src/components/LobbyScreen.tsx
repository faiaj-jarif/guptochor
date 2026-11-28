"use client"

import { useState } from "react"
import { ClientRoomState, GameMode } from "@/shared/types"

interface LobbyScreenProps {
  roomState: ClientRoomState
  onKickPlayer: (targetPlayerId: string) => void
  onTransferModerator: (targetPlayerId: string) => void
  onUpdateSetup: (setup: {
    mode?: GameMode
    topic?: string
    secretWord?: string
  }) => void
}

export default function LobbyScreen({
  roomState,
  onKickPlayer,
  onTransferModerator,
  onUpdateSetup
}: LobbyScreenProps) {
  const [copied, setCopied] = useState(false)
  const isMod = roomState.myRole === "MODERATOR"
  const playerCount = roomState.players.filter((p) => !p.isModerator).length

  function handleCopyLink() {
    const url = `${window.location.origin}/?room=${roomState.code}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-400">ROOM CODE</p>
            <p className="text-2xl font-bold tracking-widest">
              {roomState.code}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyLink}
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium hover:bg-zinc-700"
          >
            {copied ? "Copied!" : "Copy Join Link"}
          </button>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3">
          <h2 className="font-semibold">Game Setup</h2>

          {isMod ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSetup({ mode: "ONLINE_LOBBY" })
                  }
                  className={`rounded-lg border px-3 py-2 text-sm ${roomState.mode === "ONLINE_LOBBY"
                      ? "border-indigo-500 bg-indigo-600/20 text-indigo-300"
                      : "border-zinc-800 bg-zinc-900 text-zinc-400"
                    }`}
                >
                  Online Lobby
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSetup({ mode: "OFFLINE_TABLE" })
                  }
                  className={`rounded-lg border px-3 py-2 text-sm ${roomState.mode === "OFFLINE_TABLE"
                      ? "border-indigo-500 bg-indigo-600/20 text-indigo-300"
                      : "border-zinc-800 bg-zinc-900 text-zinc-400"
                    }`}
                >
                  Offline Table
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-400">
                  Topic (visible to everyone)
                </label>
                <input
                  type="text"
                  value={roomState.topic}
                  onChange={(e) =>
                    onUpdateSetup({ topic: e.target.value })
                  }
                  placeholder="e.g. Fruit, Footballer, Movie"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-400">
                  Secret Word (hidden from players in lobby)
                </label>
                <input
                  type="text"
                  value={roomState.secretWord ?? ""}
                  onChange={(e) =>
                    onUpdateSetup({
                      secretWord: e.target.value,
                    })
                  }
                  placeholder="e.g. Mango"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-1 text-sm text-zinc-300">
              <p>
                <span className="text-zinc-500">Mode: </span>
                {roomState.mode === "ONLINE_LOBBY"
                  ? "Online Lobby"
                  : "Offline Table"}
              </p>
              <p>
                <span className="text-zinc-500">Topic: </span>
                {roomState.topic || "Waiting for moderator..."}
              </p>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">
              Players ({playerCount}/15)
            </h2>
            <span className="text-xs text-zinc-400">
              {playerCount < 3
                ? `Need ${3 - playerCount} more`
                : "Ready"}
            </span>
          </div>

          <ul className="space-y-2">
            {roomState.players.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${p.isConnected
                      ? "bg-emerald-400"
                      : "bg-zinc-600"
                      }`}
                  />
                  <span>{p.name}</span>
                  {p.id === roomState.myPlayerId && (
                    <span className="text-xs text-zinc-500">
                      (you)
                    </span>
                  )}
                  {p.isModerator && (
                    <span className="rounded bg-indigo-600/20 px-1.5 py-0.5 text-xs text-indigo-300">
                      Mod
                    </span>
                  )}
                </div>

                {isMod && !p.isModerator && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onTransferModerator(p.id)
                      }
                      className="rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-300 hover:bg-zinc-800"
                    >
                      Make Mod
                    </button>
                    <button
                      type="button"
                      onClick={() => onKickPlayer(p.id)}
                      className="rounded border border-rose-800 px-2 py-1 text-xs text-rose-300 hover:bg-rose-950"
                    >
                      Kick
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}