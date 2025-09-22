import { NextRequest, NextResponse } from 'next/server'

// Configuração de CORS por ambiente
interface CorsConfig {
  allowedOrigins: string[]
  allowedMethods: string[]
  allowedHeaders: string[]
  exposedHeaders: string[]
  credentials: boolean
  maxAge: number
}

// Configurações por ambiente
const corsConfigs: Record<string, CorsConfig> = {
  development: {
    allowedOrigins: [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001'
    ],
    allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Accept',
      'Origin',
      'Cache-Control',
      'X-File-Name'
    ],
    exposedHeaders: [
      'X-Total-Count',
      'X-RateLimit-Limit',
      'X-RateLimit-Remaining',
      'X-RateLimit-Reset'
    ],
    credentials: true,
    maxAge: 86400 // 24 horas
  },
  
  production: {
    allowedOrigins: [
      'https://zapporto.com',
      'https://www.zapporto.com',
      'https://app.zapporto.com'
    ],
    allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Accept',
      'Origin',
      'Cache-Control'
    ],
    exposedHeaders: [
      'X-Total-Count',
      'X-RateLimit-Limit',
      'X-RateLimit-Remaining'
    ],
    credentials: true,
    maxAge: 3600 // 1 hora
  },
  
  test: {
    allowedOrigins: ['http://localhost:3000'],
    allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: [],
    credentials: false,
    maxAge: 0
  }
}

/**
 * Obter configuração CORS baseada no ambiente
 */
function getCorsConfig(): CorsConfig {
  const env = process.env.NODE_ENV || 'development'
  return corsConfigs[env] || corsConfigs.development
}

/**
 * Verificar se a origem é permitida
 */
function isOriginAllowed(origin: string | null, allowedOrigins: string[]): boolean {
  if (!origin) return false
  
  // Verificar origens exatas
  if (allowedOrigins.includes(origin)) {
    return true
  }
  
  // Em desenvolvimento, permitir localhost com qualquer porta
  if (process.env.NODE_ENV === 'development') {
    const localhostPattern = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/
    return localhostPattern.test(origin)
  }
  
  return false
}

/**
 * Middleware CORS personalizado
 */
export function corsMiddleware(request: NextRequest): NextResponse | null {
  const config = getCorsConfig()
  const origin = request.headers.get('origin')
  const method = request.method
  
  // Verificar se é uma requisição preflight (OPTIONS)
  if (method === 'OPTIONS') {
    return handlePreflightRequest(request, config)
  }
  
  // Para outras requisições, apenas adicionar headers CORS se necessário
  return null // Deixar a requisição continuar
}

/**
 * Tratar requisição preflight (OPTIONS)
 */
function handlePreflightRequest(request: NextRequest, config: CorsConfig): NextResponse {
  const origin = request.headers.get('origin')
  const requestMethod = request.headers.get('access-control-request-method')
  const requestHeaders = request.headers.get('access-control-request-headers')
  
  // Verificar origem
  if (!isOriginAllowed(origin, config.allowedOrigins)) {
    return new NextResponse(null, {
      status: 403,
      statusText: 'Forbidden - CORS policy violation'
    })
  }
  
  // Verificar método
  if (requestMethod && !config.allowedMethods.includes(requestMethod)) {
    return new NextResponse(null, {
      status: 405,
      statusText: 'Method Not Allowed'
    })
  }
  
  // Preparar headers de resposta
  const headers = new Headers()
  
  if (origin) {
    headers.set('Access-Control-Allow-Origin', origin)
  }
  
  headers.set('Access-Control-Allow-Methods', config.allowedMethods.join(', '))
  headers.set('Access-Control-Allow-Headers', config.allowedHeaders.join(', '))
  
  if (config.exposedHeaders.length > 0) {
    headers.set('Access-Control-Expose-Headers', config.exposedHeaders.join(', '))
  }
  
  if (config.credentials) {
    headers.set('Access-Control-Allow-Credentials', 'true')
  }
  
  headers.set('Access-Control-Max-Age', config.maxAge.toString())
  
  // Headers de segurança adicionais
  headers.set('Vary', 'Origin, Access-Control-Request-Method, Access-Control-Request-Headers')
  
  return new NextResponse(null, {
    status: 204,
    headers
  })
}

/**
 * Adicionar headers CORS à resposta
 */
export function addCorsHeaders(response: NextResponse, request: NextRequest): NextResponse {
  const config = getCorsConfig()
  const origin = request.headers.get('origin')
  
  // Verificar se a origem é permitida
  if (isOriginAllowed(origin, config.allowedOrigins)) {
    if (origin) {
      response.headers.set('Access-Control-Allow-Origin', origin)
    }
    
    if (config.credentials) {
      response.headers.set('Access-Control-Allow-Credentials', 'true')
    }
    
    if (config.exposedHeaders.length > 0) {
      response.headers.set('Access-Control-Expose-Headers', config.exposedHeaders.join(', '))
    }
    
    response.headers.set('Vary', 'Origin')
  }
  
  return response
}

/**
 * Wrapper para APIs que precisam de CORS
 */
export function withCors(
  handler: (request: NextRequest) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    // Verificar se é preflight
    const corsResponse = corsMiddleware(request)
    if (corsResponse) {
      return corsResponse
    }
    
    // Executar handler original
    const response = await handler(request)
    
    // Adicionar headers CORS
    return addCorsHeaders(response, request)
  }
}

/**
 * Configuração específica para Socket.IO
 */
export const socketCorsConfig = {
  origin: (origin: string, callback: (err: Error | null, allow?: boolean) => void) => {
    const config = getCorsConfig()
    
    // Permitir requisições sem origem (mobile apps, etc.)
    if (!origin) {
      return callback(null, true)
    }
    
    if (isOriginAllowed(origin, config.allowedOrigins)) {
      callback(null, true)
    } else {
      callback(new Error('Não permitido pelo CORS'), false)
    }
  },
  credentials: true,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}

/**
 * Obter estatísticas de CORS para monitoramento
 */
export function getCorsStats() {
  const config = getCorsConfig()
  
  return {
    environment: process.env.NODE_ENV || 'development',
    allowedOrigins: config.allowedOrigins,
    allowedMethods: config.allowedMethods,
    credentialsEnabled: config.credentials,
    maxAge: config.maxAge
  }
}

/**
 * Validar configuração CORS
 */
export function validateCorsConfig(): { isValid: boolean; errors: string[] } {
  const config = getCorsConfig()
  const errors: string[] = []
  
  // Verificar se há origens configuradas
  if (config.allowedOrigins.length === 0) {
    errors.push('Nenhuma origem permitida configurada')
  }
  
  // Verificar se há métodos configurados
  if (config.allowedMethods.length === 0) {
    errors.push('Nenhum método HTTP permitido configurado')
  }
  
  // Verificar origens em produção
  if (process.env.NODE_ENV === 'production') {
    const hasWildcard = config.allowedOrigins.some(origin => origin === '*')
    if (hasWildcard) {
      errors.push('Wildcard (*) não deve ser usado em produção')
    }
    
    const hasHttp = config.allowedOrigins.some(origin => origin.startsWith('http://'))
    if (hasHttp) {
      errors.push('HTTP não deve ser usado em produção, apenas HTTPS')
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

// Exportar configuração atual
export { getCorsConfig }
export default corsMiddleware