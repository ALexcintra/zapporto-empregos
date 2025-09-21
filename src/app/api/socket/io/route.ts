import { NextRequest } from 'next/server'
import { Server as NetServer } from 'http'
import { Server as ServerIO } from 'socket.io'
import { initializeSocket } from '../../../../../lib/socket'

let io: ServerIO | undefined

export async function GET(req: NextRequest) {
  if (!io) {
    console.log('Inicializando Socket.IO...')
    
    // Criar servidor HTTP se não existir
    const httpServer = (global as any).httpServer || new NetServer()
    
    // Inicializar Socket.IO
    io = initializeSocket(httpServer)
    
    // Armazenar globalmente
    ;(global as any).io = io
    ;(global as any).httpServer = httpServer
    
    console.log('Socket.IO inicializado com sucesso')
  }

  return new Response('Socket.IO inicializado', { status: 200 })
}

export async function POST(req: NextRequest) {
  // Endpoint para operações específicas do Socket.IO se necessário
  return new Response('Socket.IO POST endpoint', { status: 200 })
}