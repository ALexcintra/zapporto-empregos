import { NextRequest } from 'next/server'

// Tipos de eventos de auditoria
export enum AuditEventType {
  // Autenticação
  LOGIN_SUCCESS = 'LOGIN_SUCCESS',
  LOGIN_FAILED = 'LOGIN_FAILED',
  LOGOUT = 'LOGOUT',
  REGISTER_SUCCESS = 'REGISTER_SUCCESS',
  REGISTER_FAILED = 'REGISTER_FAILED',
  PASSWORD_CHANGE = 'PASSWORD_CHANGE',
  PASSWORD_RESET_REQUEST = 'PASSWORD_RESET_REQUEST',
  
  // Administração
  ADMIN_LOGIN = 'ADMIN_LOGIN',
  ADMIN_ACTION = 'ADMIN_ACTION',
  USER_SUSPENDED = 'USER_SUSPENDED',
  USER_ACTIVATED = 'USER_ACTIVATED',
  
  // Dados sensíveis
  DATA_ACCESS = 'DATA_ACCESS',
  DATA_EXPORT = 'DATA_EXPORT',
  DATA_DELETION = 'DATA_DELETION',
  PROFILE_UPDATE = 'PROFILE_UPDATE',
  
  // Segurança
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
  SECURITY_VIOLATION = 'SECURITY_VIOLATION',
  
  // Sistema
  API_ERROR = 'API_ERROR',
  SYSTEM_ERROR = 'SYSTEM_ERROR',
  FILE_UPLOAD = 'FILE_UPLOAD',
  EMAIL_SENT = 'EMAIL_SENT'
}

// Níveis de severidade
export enum AuditSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

// Interface para evento de auditoria
interface AuditEvent {
  eventType: AuditEventType
  severity: AuditSeverity
  userId?: string
  userEmail?: string
  userRole?: string
  ip: string
  userAgent: string
  resource?: string
  action?: string
  details?: Record<string, any>
  success: boolean
  timestamp: string
  sessionId?: string
  companyId?: string
}

// Interface para contexto de usuário
interface UserContext {
  id?: string
  email?: string
  role?: string
  companyId?: string
}

/**
 * Logger de auditoria para eventos de segurança
 */
class AuditLogger {
  private static instance: AuditLogger
  private logs: AuditEvent[] = []
  private maxLogs = 10000 // Máximo de logs em memória
  
  private constructor() {}
  
  static getInstance(): AuditLogger {
    if (!AuditLogger.instance) {
      AuditLogger.instance = new AuditLogger()
    }
    return AuditLogger.instance
  }
  
  /**
   * Registrar evento de auditoria
   */
  log(
    eventType: AuditEventType,
    severity: AuditSeverity,
    request: NextRequest,
    userContext?: UserContext,
    options?: {
      resource?: string
      action?: string
      details?: Record<string, any>
      success?: boolean
    }
  ): void {
    const event: AuditEvent = {
      eventType,
      severity,
      userId: userContext?.id,
      userEmail: userContext?.email,
      userRole: userContext?.role,
      companyId: userContext?.companyId,
      ip: this.getClientIP(request),
      userAgent: request.headers.get('user-agent') || 'unknown',
      resource: options?.resource,
      action: options?.action,
      details: this.sanitizeDetails(options?.details),
      success: options?.success ?? true,
      timestamp: new Date().toISOString(),
      sessionId: this.extractSessionId(request)
    }
    
    // Adicionar ao array de logs
    this.logs.push(event)
    
    // Manter apenas os últimos logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs)
    }
    
    // Log no console para desenvolvimento
    this.logToConsole(event)
    
    // Em produção, enviar para serviço de monitoramento
    if (process.env.NODE_ENV === 'production') {
      this.sendToMonitoring(event)
    }
  }
  
  /**
   * Obter IP do cliente
   */
  private getClientIP(request: NextRequest): string {
    const forwarded = request.headers.get('x-forwarded-for')
    const realIp = request.headers.get('x-real-ip')
    return forwarded?.split(',')[0] || realIp || 'unknown'
  }
  
  /**
   * Extrair ID da sessão
   */
  private extractSessionId(request: NextRequest): string | undefined {
    // Tentar extrair do cookie de sessão
    const cookies = request.headers.get('cookie')
    if (cookies) {
      const sessionMatch = cookies.match(/next-auth\.session-token=([^;]+)/)
      return sessionMatch?.[1]?.slice(0, 10) // Apenas primeiros 10 caracteres
    }
    return undefined
  }
  
  /**
   * Sanitizar detalhes removendo dados sensíveis
   */
  private sanitizeDetails(details?: Record<string, any>): Record<string, any> | undefined {
    if (!details) return undefined
    
    const sanitized = { ...details }
    
    // Remover campos sensíveis
    const sensitiveFields = ['password', 'token', 'secret', 'key', 'authorization']
    sensitiveFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = '[REDACTED]'
      }
    })
    
    return sanitized
  }
  
  /**
   * Log no console com formatação
   */
  private logToConsole(event: AuditEvent): void {
    const prefix = `[AUDIT:${event.severity}]`
    const message = `${event.eventType} - User: ${event.userEmail || 'anonymous'} - IP: ${event.ip} - Success: ${event.success}`
    
    switch (event.severity) {
      case AuditSeverity.CRITICAL:
        console.error(prefix, message, event.details)
        break
      case AuditSeverity.HIGH:
        console.warn(prefix, message, event.details)
        break
      case AuditSeverity.MEDIUM:
        console.info(prefix, message)
        break
      default:
        console.log(prefix, message)
    }
  }
  
  /**
   * Enviar para serviço de monitoramento (implementar conforme necessário)
   */
  private sendToMonitoring(event: AuditEvent): void {
    // TODO: Implementar integração com serviços como:
    // - Sentry
    // - DataDog
    // - CloudWatch
    // - Elastic Stack
    
    // Por enquanto, apenas log crítico
    if (event.severity === AuditSeverity.CRITICAL) {
      console.error('[MONITORING] Critical security event:', event)
    }
  }
  
  /**
   * Obter logs recentes para dashboard
   */
  getRecentLogs(limit = 100): AuditEvent[] {
    return this.logs.slice(-limit).reverse()
  }
  
  /**
   * Obter logs por tipo de evento
   */
  getLogsByType(eventType: AuditEventType, limit = 50): AuditEvent[] {
    return this.logs
      .filter(log => log.eventType === eventType)
      .slice(-limit)
      .reverse()
  }
  
  /**
   * Obter logs por usuário
   */
  getLogsByUser(userId: string, limit = 50): AuditEvent[] {
    return this.logs
      .filter(log => log.userId === userId)
      .slice(-limit)
      .reverse()
  }
  
  /**
   * Obter estatísticas de segurança
   */
  getSecurityStats(): {
    totalEvents: number
    failedLogins: number
    rateLimitExceeded: number
    suspiciousActivity: number
    lastCriticalEvent?: AuditEvent
  } {
    const failedLogins = this.logs.filter(log => 
      log.eventType === AuditEventType.LOGIN_FAILED
    ).length
    
    const rateLimitExceeded = this.logs.filter(log => 
      log.eventType === AuditEventType.RATE_LIMIT_EXCEEDED
    ).length
    
    const suspiciousActivity = this.logs.filter(log => 
      log.eventType === AuditEventType.SUSPICIOUS_ACTIVITY
    ).length
    
    const criticalEvents = this.logs.filter(log => 
      log.severity === AuditSeverity.CRITICAL
    )
    
    return {
      totalEvents: this.logs.length,
      failedLogins,
      rateLimitExceeded,
      suspiciousActivity,
      lastCriticalEvent: criticalEvents[criticalEvents.length - 1]
    }
  }
}

// Instância singleton
const auditLogger = AuditLogger.getInstance()

// Funções de conveniência para uso comum
export const logLoginSuccess = (request: NextRequest, user: UserContext) => {
  auditLogger.log(
    AuditEventType.LOGIN_SUCCESS,
    AuditSeverity.LOW,
    request,
    user,
    { success: true }
  )
}

export const logLoginFailed = (request: NextRequest, email?: string, reason?: string) => {
  auditLogger.log(
    AuditEventType.LOGIN_FAILED,
    AuditSeverity.MEDIUM,
    request,
    { email },
    { success: false, details: { reason } }
  )
}

export const logRateLimitExceeded = (request: NextRequest, endpoint: string) => {
  auditLogger.log(
    AuditEventType.RATE_LIMIT_EXCEEDED,
    AuditSeverity.HIGH,
    request,
    undefined,
    { success: false, resource: endpoint }
  )
}

export const logAdminAction = (request: NextRequest, admin: UserContext, action: string, target?: string) => {
  auditLogger.log(
    AuditEventType.ADMIN_ACTION,
    AuditSeverity.HIGH,
    request,
    admin,
    { action, resource: target }
  )
}

export const logDataAccess = (request: NextRequest, user: UserContext, resource: string) => {
  auditLogger.log(
    AuditEventType.DATA_ACCESS,
    AuditSeverity.LOW,
    request,
    user,
    { resource }
  )
}

export const logSecurityViolation = (request: NextRequest, violation: string, user?: UserContext) => {
  auditLogger.log(
    AuditEventType.SECURITY_VIOLATION,
    AuditSeverity.CRITICAL,
    request,
    user,
    { success: false, details: { violation } }
  )
}

// Exportar instância principal
export { auditLogger }
export default auditLogger