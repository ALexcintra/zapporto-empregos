import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { rateLimit, rateLimitConfigs } from '@/lib/rate-limit'

// GET - Listar conversas da empresa
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const companyId = searchParams.get('companyId')
    const search = searchParams.get('search')?.trim() || ''

    if (!companyId) {
      return NextResponse.json(
        { error: 'ID da empresa é obrigatório' },
        { status: 400 }
      )
    }

    // Verificar se o usuário tem acesso à empresa
    const company = await prisma.company.findFirst({
      where: { 
        id: companyId,
        userId: session.user.id
      }
    })

    if (!company) {
      return NextResponse.json(
        { error: 'Empresa não encontrada ou sem permissão' },
        { status: 403 }
      )
    }

    // Por enquanto, retornar dados mock estruturados
    // TODO: Implementar tabela de mensagens no banco
    const mockConversations = [
      {
        id: '1',
        candidate: {
          id: '1',
          name: 'Ana Silva Santos',
          email: 'ana.silva@email.com'
        },
        jobTitle: 'Desenvolvedor React Sênior',
        lastMessage: {
          content: 'Obrigada pelo feedback! Quando podemos agendar a entrevista?',
          sentAt: '2024-01-15T14:30:00Z',
          isFromCompany: false
        },
        unreadCount: 2,
        status: 'active' as const,
        messages: [
          {
            id: '1',
            content: 'Olá Ana! Analisamos seu currículo e ficamos impressionados com sua experiência.',
            sentAt: '2024-01-15T10:00:00Z',
            isFromCompany: true,
            read: true
          },
          {
            id: '2',
            content: 'Gostaríamos de agendar uma entrevista técnica. Você tem disponibilidade esta semana?',
            sentAt: '2024-01-15T10:01:00Z',
            isFromCompany: true,
            read: true
          },
          {
            id: '3',
            content: 'Olá! Muito obrigada pelo contato. Fico muito feliz com o interesse.',
            sentAt: '2024-01-15T14:25:00Z',
            isFromCompany: false,
            read: true
          },
          {
            id: '4',
            content: 'Tenho disponibilidade de terça a sexta-feira, preferencialmente pela manhã.',
            sentAt: '2024-01-15T14:28:00Z',
            isFromCompany: false,
            read: false
          },
          {
            id: '5',
            content: 'Obrigada pelo feedback! Quando podemos agendar a entrevista?',
            sentAt: '2024-01-15T14:30:00Z',
            isFromCompany: false,
            read: false
          }
        ]
      },
      {
        id: '2',
        candidate: {
          id: '2',
          name: 'Carlos Eduardo Lima',
          email: 'carlos.lima@email.com'
        },
        jobTitle: 'Desenvolvedor React Sênior',
        lastMessage: {
          content: 'Perfeito! Estarei presente na entrevista às 10h.',
          sentAt: '2024-01-14T16:45:00Z',
          isFromCompany: false
        },
        unreadCount: 0,
        status: 'active' as const,
        messages: [
          {
            id: '1',
            content: 'Olá Carlos! Confirmamos sua entrevista para amanhã às 10h via Google Meet.',
            sentAt: '2024-01-14T16:30:00Z',
            isFromCompany: true,
            read: true
          },
          {
            id: '2',
            content: 'Perfeito! Estarei presente na entrevista às 10h.',
            sentAt: '2024-01-14T16:45:00Z',
            isFromCompany: false,
            read: true
          }
        ]
      }
    ]

    // Filtrar por busca se fornecida
    let filteredConversations = mockConversations
    if (search) {
      filteredConversations = mockConversations.filter(conv =>
        conv.candidate.name.toLowerCase().includes(search.toLowerCase()) ||
        conv.candidate.email.toLowerCase().includes(search.toLowerCase()) ||
        conv.jobTitle.toLowerCase().includes(search.toLowerCase())
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        conversations: filteredConversations,
        totalUnread: filteredConversations.reduce((sum, conv) => sum + conv.unreadCount, 0)
      }
    })

  } catch (error) {
    console.error('Erro ao listar conversas:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST - Enviar nova mensagem
export async function POST(request: NextRequest) {
  try {
    // Aplicar rate limiting para mensagens
    const rateLimitResponse = rateLimit(request, rateLimitConfigs.contact)
    if (rateLimitResponse) {
      return rateLimitResponse
    }

    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    const data = await request.json()
    const { conversationId, content, companyId } = data

    if (!conversationId || !content?.trim() || !companyId) {
      return NextResponse.json(
        { error: 'conversationId, content e companyId são obrigatórios' },
        { status: 400 }
      )
    }

    // Verificar se o usuário tem acesso à empresa
    const company = await prisma.company.findFirst({
      where: { 
        id: companyId,
        userId: session.user.id
      }
    })

    if (!company) {
      return NextResponse.json(
        { error: 'Empresa não encontrada ou sem permissão' },
        { status: 403 }
      )
    }

    // Simular envio de mensagem
    // TODO: Implementar salvamento real no banco
    const newMessage = {
      id: Date.now().toString(),
      content: content.trim(),
      sentAt: new Date().toISOString(),
      isFromCompany: true,
      read: true
    }

    return NextResponse.json({
      success: true,
      data: {
        message: newMessage,
        conversationId
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Erro ao enviar mensagem:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}