import { NextRequest, NextResponse } from 'next/server'
import { logRateLimitExceeded } from './audit-logger'

// Interface para configuração de rate limiting
interface RateLimitConfig {
  windowMs: number // Janela de tempo em milissegundos
  max: number // Máximo de requests por janela
  message: string // Mensagem de erro
  skipSuccessfulRequests?: boolean // Pular requests bem-sucedidos
  skipFailedRequests?: boolean // Pular requests com falha
}

// Store em memória para rate limiting (em produção, usar Redis)
const requestCounts = new Map<string, { count: number; resetTime: number }>()

// Função para limpar entradas expiradas
function cleanupExpiredEntries() {
  const now = Date.now()
  Array.from(requestCounts.entries()).forEach(([key, value]) => {
    if (now > value.resetTime) {
      requestCounts.delete(key)
    }
  })
}

// Executar limpeza a cada 5 minutos
setInterval(cleanupExpiredEntries, 5 * 60 * 1000)

/**
 * Middleware de rate limiting
 * @param request - Request do Next.js
 * @param config - Configuração do rate limiting
 * @param identifier - Identificador único (IP, user ID, etc.)
 * @returns null se permitido, NextResponse se bloqueado
 */
export function rateLimit(
  request: NextRequest,
  config: RateLimitConfig,
  identifier?: string
): NextResponse | null {
  // Obter identificador (IP por padrão)
  const key = identifier || getClientIdentifier(request)
  const now = Date.now()
  
  // Obter ou criar entrada para este identificador
  let entry = requestCounts.get(key)
  
  if (!entry || now > entry.resetTime) {
    // Primeira request ou janela expirada
    entry = {
      count: 1,
      resetTime: now + config.windowMs
    }
    requestCounts.set(key, entry)
    return null // Permitir
  }
  
  // Incrementar contador
  entry.count++
  
  // Verificar se excedeu o limite
  if (entry.count > config.max) {
    const resetTime = new Date(entry.resetTime).toISOString()
    
    // Log de auditoria para rate limit excedido
    logRateLimitExceeded(request, request.nextUrl.pathname)
    
    return NextResponse.json(
      {
        error: config.message,
        retryAfter: Math.ceil((entry.resetTime - now) / 1000)
      },
      {
        status: 429,
        headers: {
          'Retry-After': Math.ceil((entry.resetTime - now) / 1000).toString(),
          'X-RateLimit-Limit': config.max.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': entry.resetTime.toString()
        }
      }
    )
  }
  
  return null // Permitir
}

/**
 * Obter identificador único do cliente
 */
function getClientIdentifier(request: NextRequest): string {
  // Tentar obter IP real
  const forwarded = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  const ip = forwarded?.split(',')[0] || realIp || 'unknown'
  
  // Incluir User-Agent para maior especificidade
  const userAgent = request.headers.get('user-agent') || 'unknown'
  
  return `${ip}:${userAgent.slice(0, 50)}`
}

// Configuração de rate limiting
const rateLimitConfig = {
  // Desenvolvimento: mais permissivo
  development: {
    login: parseInt(process.env.RATE_LIMIT_LOGIN || '20'), // tentativas por minuto
    register: parseInt(process.env.RATE_LIMIT_REGISTER || '10'),
    api: parseInt(process.env.RATE_LIMIT_API || '200'),
    window: 60 * 1000 // 1 minuto
  },
  // Produção: mais restritivo
  production: {
    login: parseInt(process.env.RATE_LIMIT_LOGIN || '5'), // tentativas por minuto
    register: parseInt(process.env.RATE_LIMIT_REGISTER || '3'),
    api: parseInt(process.env.RATE_LIMIT_API || '100'),
    window: 60 * 1000 // 1 minuto
  }
}

/**
 * Configurações predefinidas para diferentes tipos de endpoints
 */
export const rateLimitConfigs = {
  // Login - 20 tentativas por 15 minutos (mais permissivo para desenvolvimento)
  login: {
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: 'Muitas tentativas de login. Tente novamente em 15 minutos.'
  },
  
  // Registro - 10 tentativas por hora (mais permissivo para desenvolvimento)
  register: {
    windowMs: 60 * 60 * 1000,
    max: 10,
    message: 'Muitas tentativas de registro. Tente novamente em 1 hora.'
  },
  
  // Contato/Email - 5 mensagens por hora
  contact: {
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: 'Muitas mensagens enviadas. Tente novamente em 1 hora.'
  },
  
  // APIs gerais - 100 requests por 15 minutos
  general: {
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Muitas requisições. Tente novamente em alguns minutos.'
  },
  
  // Upload de arquivos - 10 uploads por hora
  upload: {
    windowMs: 60 * 60 * 1000,
    max: 10,
    message: 'Muitos uploads. Tente novamente em 1 hora.'
  },
  
  // Reset de senha - 3 tentativas por hora
  passwordReset: {
    windowMs: 60 * 60 * 1000,
    max: 3,
    message: 'Muitas tentativas de reset de senha. Tente novamente em 1 hora.'
  }
}

/**
 * Wrapper para aplicar rate limiting facilmente
 */
export function withRateLimit(
  handler: (request: NextRequest) => Promise<NextResponse>,
  config: RateLimitConfig,
  identifier?: string
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    // Aplicar rate limiting
    const rateLimitResponse = rateLimit(request, config, identifier)
    if (rateLimitResponse) {
      return rateLimitResponse
    }
    
    // Continuar com o handler original
    return handler(request)
  }
}

/**
 * Obter estatísticas de rate limiting para monitoramento
 */
export function getRateLimitStats() {
  const now = Date.now()
  const activeEntries = Array.from(requestCounts.entries())
    .filter(([_, entry]) => now <= entry.resetTime)
    .map(([key, entry]) => ({
      identifier: key.split(':')[0], // Apenas IP, sem User-Agent
      count: entry.count,
      resetTime: new Date(entry.resetTime).toISOString()
    }))
  
  return {
    totalActiveEntries: activeEntries.length,
    entries: activeEntries.slice(0, 10) // Apenas os primeiros 10 para não expor muito
  }
}