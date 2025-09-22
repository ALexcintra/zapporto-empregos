import validator from 'validator'

// Função simples para sanitizar HTML sem DOMPurify
function sanitizeHtmlBasic(input: string, allowHtml: boolean = false): string {
  if (!allowHtml) {
    // Remover todas as tags HTML
    return input.replace(/<[^>]*>/g, '')
  }
  
  // Permitir apenas tags básicas e seguras
  const allowedTags = ['p', 'br', 'strong', 'em', 'u', 'ol', 'ul', 'li']
  return input.replace(/<\/?([^>]+)>/g, (match, tag) => {
    const tagName = tag.split(' ')[0].toLowerCase()
    return allowedTags.includes(tagName) ? match : ''
  })
}

// Tipos de validação
export enum ValidationType {
  EMAIL = 'email',
  URL = 'url',
  PHONE = 'phone',
  CNPJ = 'cnpj',
  CPF = 'cpf',
  TEXT = 'text',
  HTML = 'html',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  DATE = 'date',
  PASSWORD = 'password'
}

// Interface para resultado de validação
interface ValidationResult {
  isValid: boolean
  sanitized: string
  errors: string[]
  warnings: string[]
}

// Interface para opções de validação
interface ValidationOptions {
  required?: boolean
  minLength?: number
  maxLength?: number
  allowHtml?: boolean
  customPattern?: RegExp
  customMessage?: string
}

/**
 * Classe para validação e sanitização de entrada
 */
export class InputSanitizer {
  /**
   * Validar e sanitizar entrada baseado no tipo
   */
  static validate(
    input: any,
    type: ValidationType,
    options: ValidationOptions = {}
  ): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      sanitized: '',
      errors: [],
      warnings: []
    }

    // Verificar se é obrigatório
    if (options.required && (input === null || input === undefined || input === '')) {
      result.isValid = false
      result.errors.push('Campo obrigatório')
      return result
    }

    // Se não é obrigatório e está vazio, retornar vazio válido
    if (!options.required && (input === null || input === undefined || input === '')) {
      result.sanitized = ''
      return result
    }

    // Converter para string se necessário
    let stringInput = String(input).trim()

    // Aplicar validação específica por tipo
    switch (type) {
      case ValidationType.EMAIL:
        return this.validateEmail(stringInput, options)
      
      case ValidationType.URL:
        return this.validateUrl(stringInput, options)
      
      case ValidationType.PHONE:
        return this.validatePhone(stringInput, options)
      
      case ValidationType.CNPJ:
        return this.validateCNPJ(stringInput, options)
      
      case ValidationType.CPF:
        return this.validateCPF(stringInput, options)
      
      case ValidationType.TEXT:
        return this.validateText(stringInput, options)
      
      case ValidationType.HTML:
        return this.validateHtml(stringInput, options)
      
      case ValidationType.NUMBER:
        return this.validateNumber(input, options)
      
      case ValidationType.BOOLEAN:
        return this.validateBoolean(input, options)
      
      case ValidationType.DATE:
        return this.validateDate(stringInput, options)
      
      case ValidationType.PASSWORD:
        return this.validatePassword(stringInput, options)
      
      default:
        result.sanitized = this.sanitizeBasic(stringInput)
        return result
    }
  }

  /**
   * Validar email
   */
  private static validateEmail(input: string, options: ValidationOptions): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      sanitized: '',
      errors: [],
      warnings: []
    }

    // Sanitizar básico
    const sanitized = input.toLowerCase().trim()

    // Validar formato
    if (!validator.isEmail(sanitized)) {
      result.isValid = false
      result.errors.push('Formato de email inválido')
      return result
    }

    // Verificar comprimento
    if (options.maxLength && sanitized.length > options.maxLength) {
      result.isValid = false
      result.errors.push(`Email muito longo (máximo ${options.maxLength} caracteres)`)
      return result
    }

    result.sanitized = sanitized
    return result
  }

  /**
   * Validar URL
   */
  private static validateUrl(input: string, options: ValidationOptions): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      sanitized: '',
      errors: [],
      warnings: []
    }

    let sanitized = input.trim()

    // Adicionar protocolo se não tiver
    if (sanitized && !sanitized.match(/^https?:\/\//)) {
      sanitized = 'https://' + sanitized
      result.warnings.push('Protocolo HTTPS adicionado automaticamente')
    }

    // Validar formato
    if (sanitized && !validator.isURL(sanitized, { protocols: ['http', 'https'] })) {
      result.isValid = false
      result.errors.push('URL inválida')
      return result
    }

    result.sanitized = sanitized
    return result
  }

  /**
   * Validar telefone
   */
  private static validatePhone(input: string, options: ValidationOptions): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      sanitized: '',
      errors: [],
      warnings: []
    }

    // Remover caracteres não numéricos
    const sanitized = input.replace(/\D/g, '')

    // Validar comprimento (Brasil: 10-11 dígitos)
    if (sanitized.length < 10 || sanitized.length > 11) {
      result.isValid = false
      result.errors.push('Telefone deve ter 10 ou 11 dígitos')
      return result
    }

    result.sanitized = sanitized
    return result
  }

  /**
   * Validar CNPJ
   */
  private static validateCNPJ(input: string, options: ValidationOptions): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      sanitized: '',
      errors: [],
      warnings: []
    }

    // Remover caracteres não numéricos
    const sanitized = input.replace(/\D/g, '')

    // Verificar comprimento
    if (sanitized.length !== 14) {
      result.isValid = false
      result.errors.push('CNPJ deve ter 14 dígitos')
      return result
    }

    // Validar dígitos verificadores
    if (!this.isValidCNPJ(sanitized)) {
      result.isValid = false
      result.errors.push('CNPJ inválido')
      return result
    }

    result.sanitized = sanitized
    return result
  }

  /**
   * Validar CPF
   */
  private static validateCPF(input: string, options: ValidationOptions): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      sanitized: '',
      errors: [],
      warnings: []
    }

    // Remover caracteres não numéricos
    const sanitized = input.replace(/\D/g, '')

    // Verificar comprimento
    if (sanitized.length !== 11) {
      result.isValid = false
      result.errors.push('CPF deve ter 11 dígitos')
      return result
    }

    // Validar dígitos verificadores
    if (!this.isValidCPF(sanitized)) {
      result.isValid = false
      result.errors.push('CPF inválido')
      return result
    }

    result.sanitized = sanitized
    return result
  }

  /**
   * Validar texto
   */
  private static validateText(input: string, options: ValidationOptions): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      sanitized: '',
      errors: [],
      warnings: []
    }

    // Sanitizar
    let sanitized = this.sanitizeBasic(input)

    // Verificar comprimento mínimo
    if (options.minLength && sanitized.length < options.minLength) {
      result.isValid = false
      result.errors.push(`Mínimo de ${options.minLength} caracteres`)
      return result
    }

    // Verificar comprimento máximo
    if (options.maxLength && sanitized.length > options.maxLength) {
      result.isValid = false
      result.errors.push(`Máximo de ${options.maxLength} caracteres`)
      return result
    }

    // Verificar padrão customizado
    if (options.customPattern && !options.customPattern.test(sanitized)) {
      result.isValid = false
      result.errors.push(options.customMessage || 'Formato inválido')
      return result
    }

    result.sanitized = sanitized
    return result
  }

  /**
   * Validar HTML
   */
  private static validateHtml(input: string, options: ValidationOptions): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      sanitized: '',
      errors: [],
      warnings: []
    }

    // Sanitizar HTML usando função básica
    result.sanitized = sanitizeHtmlBasic(input, options.allowHtml || false)

    return result
  }

  /**
   * Validar número
   */
  private static validateNumber(input: any, options: ValidationOptions): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      sanitized: '',
      errors: [],
      warnings: []
    }

    const num = Number(input)
    if (isNaN(num)) {
      result.isValid = false
      result.errors.push('Deve ser um número válido')
      return result
    }

    result.sanitized = num.toString()
    return result
  }

  /**
   * Validar boolean
   */
  private static validateBoolean(input: any, options: ValidationOptions): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      sanitized: '',
      errors: [],
      warnings: []
    }

    if (typeof input === 'boolean') {
      result.sanitized = input.toString()
    } else if (typeof input === 'string') {
      const lower = input.toLowerCase()
      if (['true', '1', 'yes', 'sim'].includes(lower)) {
        result.sanitized = 'true'
      } else if (['false', '0', 'no', 'não'].includes(lower)) {
        result.sanitized = 'false'
      } else {
        result.isValid = false
        result.errors.push('Deve ser verdadeiro ou falso')
      }
    } else {
      result.isValid = false
      result.errors.push('Deve ser verdadeiro ou falso')
    }

    return result
  }

  /**
   * Validar data
   */
  private static validateDate(input: string, options: ValidationOptions): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      sanitized: '',
      errors: [],
      warnings: []
    }

    if (!validator.isISO8601(input)) {
      result.isValid = false
      result.errors.push('Data deve estar no formato ISO 8601')
      return result
    }

    result.sanitized = input
    return result
  }

  /**
   * Validar senha
   */
  private static validatePassword(input: string, options: ValidationOptions): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      sanitized: input, // Senhas não são sanitizadas
      errors: [],
      warnings: []
    }

    // Comprimento mínimo
    const minLength = options.minLength || 8
    if (input.length < minLength) {
      result.isValid = false
      result.errors.push(`Senha deve ter pelo menos ${minLength} caracteres`)
    }

    // Verificar complexidade
    if (!/(?=.*[a-z])/.test(input)) {
      result.isValid = false
      result.errors.push('Senha deve conter pelo menos uma letra minúscula')
    }

    if (!/(?=.*[A-Z])/.test(input)) {
      result.isValid = false
      result.errors.push('Senha deve conter pelo menos uma letra maiúscula')
    }

    if (!/(?=.*\d)/.test(input)) {
      result.isValid = false
      result.errors.push('Senha deve conter pelo menos um número')
    }

    if (!/(?=.*[@$!%*?&])/.test(input)) {
      result.isValid = false
      result.errors.push('Senha deve conter pelo menos um símbolo (@$!%*?&)')
    }

    return result
  }

  /**
   * Sanitização básica
   */
  private static sanitizeBasic(input: string): string {
    return validator.escape(input.trim())
  }

  /**
   * Validar CNPJ (algoritmo oficial)
   */
  private static isValidCNPJ(cnpj: string): boolean {
    if (cnpj.length !== 14) return false
    
    // Verificar se todos os dígitos são iguais
    if (/^(\d)\1{13}$/.test(cnpj)) return false

    // Calcular primeiro dígito verificador
    let sum = 0
    let weight = 5
    for (let i = 0; i < 12; i++) {
      sum += parseInt(cnpj[i]) * weight
      weight = weight === 2 ? 9 : weight - 1
    }
    let digit1 = sum % 11 < 2 ? 0 : 11 - (sum % 11)

    // Calcular segundo dígito verificador
    sum = 0
    weight = 6
    for (let i = 0; i < 13; i++) {
      sum += parseInt(cnpj[i]) * weight
      weight = weight === 2 ? 9 : weight - 1
    }
    let digit2 = sum % 11 < 2 ? 0 : 11 - (sum % 11)

    return parseInt(cnpj[12]) === digit1 && parseInt(cnpj[13]) === digit2
  }

  /**
   * Validar CPF (algoritmo oficial)
   */
  private static isValidCPF(cpf: string): boolean {
    if (cpf.length !== 11) return false
    
    // Verificar se todos os dígitos são iguais
    if (/^(\d)\1{10}$/.test(cpf)) return false

    // Calcular primeiro dígito verificador
    let sum = 0
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cpf[i]) * (10 - i)
    }
    let digit1 = sum % 11 < 2 ? 0 : 11 - (sum % 11)

    // Calcular segundo dígito verificador
    sum = 0
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cpf[i]) * (11 - i)
    }
    let digit2 = sum % 11 < 2 ? 0 : 11 - (sum % 11)

    return parseInt(cpf[9]) === digit1 && parseInt(cpf[10]) === digit2
  }
}

/**
 * Funções de conveniência para uso comum
 */
export const sanitizeEmail = (email: string) => 
  InputSanitizer.validate(email, ValidationType.EMAIL, { required: true })

export const sanitizeText = (text: string, maxLength = 1000) => 
  InputSanitizer.validate(text, ValidationType.TEXT, { maxLength })

export const sanitizeHtml = (html: string, allowHtml = false) => 
  InputSanitizer.validate(html, ValidationType.HTML, { allowHtml })

export const sanitizeUrl = (url: string) => 
  InputSanitizer.validate(url, ValidationType.URL)

export const sanitizePhone = (phone: string) => 
  InputSanitizer.validate(phone, ValidationType.PHONE)

export const sanitizeCNPJ = (cnpj: string) => 
  InputSanitizer.validate(cnpj, ValidationType.CNPJ)

export const validatePassword = (password: string, minLength = 8) => 
  InputSanitizer.validate(password, ValidationType.PASSWORD, { minLength })

// Exportar classe principal
export default InputSanitizer