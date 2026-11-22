"use client"

import { useEffect, useState } from "react"
import { socket } from "@/socket"

export default function Home() {
  const [isConnected, setIsConnected] = useState(false)
  const [transport, setTransport] = useState("N/A")
  const [lastPong, setLastPong] = useState("None yet")

  useEffect(() => {
    if (socket.connected) {
      onConnect()
    }

    function onConnect() {
      setIsConnected(true)
      setTransport(socket.io.engine.transport.name)

      socket.io.engine.on("upgrade", (transport) => {
        setTransport(transport.name)
      })
    }

    function onDisconnect() {
      setIsConnected(false)
      setTransport("N/A")
    }

    function onPong(time: string) {
      setLastPong(time)
    }

    socket.on("connect", onConnect)
    socket.on("disconnect", onDisconnect)
    socket.on("pong", onPong)

    return () => {
      socket.off("connect", onConnect)
      socket.off("disconnect", onDisconnect)
      socket.off("pong", onPong)
    }
  }, [])

  return (
    <>
      <p>Last Pong: {lastPong}</p>
      <button
        onClick={() => socket.emit("ping")}
        className="mt-4 rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500"
      >
        Send Ping
      </button>
    </>
  )
}