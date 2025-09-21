// Sistema de validação e sanitização segura para empresas
// Usando apenas bibliotecas built-in por enquanto

// Funções de validação customizadas para máxima segurança
export const validateCompanyData = {
  // Validação de nome da empresa
  name: (value: string): { isValid: boolean; error?: string; sanitized: string } => {
    const sanitized = value.trim().replace(/[<>"'&]/g, '') // Remove caracteres perigosos
    
    if (sanitized.length < 2) {
      return { isValid: false, error: 'Nome deve ter pelo menos 2 caracteres', sanitized }
    }
    if (sanitized.length > 255) {
      return { isValid: false, error: 'Nome não pode exceder 255 caracteres', sanitized }
    }
    if (!/^[\w\s\-\.\(\)&]+$/.test(sanitized)) {
      return { isValid: false, error: 'Nome contém caracteres inválidos', sanitized }
    }
    
    return { isValid: true, sanitized }
  },

  // Validação de CNPJ
  cnpj: (value?: string): { isValid: boolean; error?: string; sanitized?: string } => {
    if (!value) return { isValid: true, sanitized: undefined }
    
    const sanitized = value.replace(/[^\d]/g, '') // Apenas números
    
    if (sanitized.length !== 14) {
      return { isValid: false, error: 'CNPJ deve ter 14 dígitos', sanitized }
    }
    
    // Validação básica de CNPJ (algoritmo simplificado)
    if (!/^\d{14}$/.test(sanitized)) {
      return { isValid: false, error: 'CNPJ deve conter apenas números', sanitized }
    }
    
    return { isValid: true, sanitized }
  },

  // Validação de email
  email: (value: string): { isValid: boolean; error?: string; sanitized: string } => {
    const sanitized = value.trim().toLowerCase()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    
    if (!emailRegex.test(sanitized)) {
      return { isValid: false, error: 'Email inválido', sanitized }
    }
    
    if (sanitized.length > 255) {
      return { isValid: false, error: 'Email muito longo', sanitized }
    }
    
    return { isValid: true, sanitized }
  },

  // Validação de website
  website: (value?: string): { isValid: boolean; error?: string; sanitized?: string } => {
    if (!value) return { isValid: true, sanitized: undefined }
    
    const sanitized = value.trim().toLowerCase()
    const urlRegex = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/
    
    if (!urlRegex.test(sanitized)) {
      return { isValid: false, error: 'Website deve ser uma URL válida', sanitized }
    }
    
    return { isValid: true, sanitized }
  },

  // Validação de descrição
  description: (value?: string): { isValid: boolean; error?: string; sanitized?: string } => {
    if (!value) return { isValid: true, sanitized: undefined }
    
    const sanitized = value.trim().replace(/[<>"'&]/g, '') // Remove HTML/scripts
    
    if (sanitized.length > 5000) {
      return { isValid: false, error: 'Descrição não pode exceder 5000 caracteres', sanitized }
    }
    
    return { isValid: true, sanitized }
  },

  // Validação de senha
  password: (value: string): { isValid: boolean; error?: string } => {
    if (value.length < 8) {
      return { isValid: false, error: 'Senha deve ter pelo menos 8 caracteres' }
    }
    
    if (value.length > 100) {
      return { isValid: false, error: 'Senha muito longa' }
    }
    
    const hasLower = /[a-z]/.test(value)
    const hasUpper = /[A-Z]/.test(value)
    const hasNumber = /\d/.test(value)
    const hasSymbol = /[@$!%*?&]/.test(value)
    
    if (!hasLower || !hasUpper || !hasNumber || !hasSymbol) {
      return { 
        isValid: false, 
        error: 'Senha deve conter ao menos: 1 minúscula, 1 maiúscula, 1 número e 1 símbolo' 
      }
    }
    
    return { isValid: true }
  }
}

// Interfaces TypeScript para dados da empresa
export interface CreateCompanyData {
  name: string
  cnpj?: string
  description?: string
  industry?: string
  size?: 'MICRO' | 'SMALL' | 'MEDIUM' | 'LARGE'
  website?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  isPublic?: boolean
}

export interface UpdateCompanyData extends Partial<CreateCompanyData> {}

export interface CompanySearchParams {
  page?: number
  limit?: number
  search?: string
  city?: string
  state?: string
  industry?: string
  size?: 'MICRO' | 'SMALL' | 'MEDIUM' | 'LARGE'
  isVerified?: boolean
}

export interface CompanyAuthData {
  email: string
  password: string
}

// Função de sanitização geral
export function sanitizeCompanyData<T extends Record<string, any>>(data: T): T {
  const sanitized = { ...data }
  
  // Remover campos perigosos que não devem ser modificados pelo usuário
  const dangerousFields = ['id', 'userId', 'createdAt', 'updatedAt', 'lastLoginAt']
  dangerousFields.forEach(field => {
    delete sanitized[field]
  })
  
  // Sanitizar strings
  Object.keys(sanitized).forEach(key => {
    if (typeof sanitized[key] === 'string') {
      (sanitized as any)[key] = (sanitized[key] as string).trim().replace(/[<>"'&]/g, '')
    }
  })
  
  return sanitized
}

// Configurações de rate limiting por endpoint
export const rateLimitConfig = {
  // Criação de empresa: máximo 3 tentativas por hora
  create: {
    windowMs: 60 * 60 * 1000, // 1 hora
    max: 3,
    message: 'Muitas tentativas de criação. Tente novamente em 1 hora.'
  },
  
  // Atualização: máximo 20 por hora
  update: {
    windowMs: 60 * 60 * 1000,
    max: 20,
    message: 'Muitas atualizações. Tente novamente em alguns minutos.'
  },
  
  // Login: máximo 10 tentativas por 15 minutos
  auth: {
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Muitas tentativas de login. Tente novamente em 15 minutos.'
  },
  
  // Consultas gerais: máximo 100 por 15 minutos
  general: {
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Muitas requisições. Tente novamente em alguns minutos.'
  }
}

// Função para validar dados completos de empresa
export function validateCompleteCompanyData(data: CreateCompanyData): {
  isValid: boolean
  errors: string[]
  sanitizedData: CreateCompanyData
} {
  const errors: string[] = []
  const sanitizedData = { ...data }
  
  // Validar nome (obrigatório)
  const nameValidation = validateCompanyData.name(data.name)
  if (!nameValidation.isValid) {
    errors.push(nameValidation.error!)
  }
  sanitizedData.name = nameValidation.sanitized
  
  // Validar CNPJ (opcional)
  if (data.cnpj) {
    const cnpjValidation = validateCompanyData.cnpj(data.cnpj)
    if (!cnpjValidation.isValid) {
      errors.push(cnpjValidation.error!)
    }
    sanitizedData.cnpj = cnpjValidation.sanitized
  }
  
  // Validar website (opcional)
  if (data.website) {
    const websiteValidation = validateCompanyData.website(data.website)
    if (!websiteValidation.isValid) {
      errors.push(websiteValidation.error!)
    }
    sanitizedData.website = websiteValidation.sanitized
  }
  
  // Validar descrição (opcional)
  if (data.description) {
    const descValidation = validateCompanyData.description(data.description)
    if (!descValidation.isValid) {
      errors.push(descValidation.error!)
    }
    sanitizedData.description = descValidation.sanitized
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitizedData
  }
}