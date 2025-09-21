import OpenAI from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'
import axios from 'axios'

// Tipos para configuração de IA
export interface AIConfig {
  provider: 'openai' | 'gemini' | 'deepseek'
  model: string
  maxTokens?: number
  temperature?: number
}

export interface AIResponse {
  content: string
  provider: string
  model: string
  tokensUsed?: number
  cost?: number
  duration: number
}

export interface MatchingAnalysis {
  overallScore: number
  skillsScore: number
  experienceScore: number
  locationScore: number
  salaryScore: number
  cultureScore?: number
  matchingFactors: string[]
  missingSkills: string[]
  recommendations: string[]
}

export interface MarketInsightData {
  avgSalary: number
  minSalary: number
  maxSalary: number
  jobCount: number
  demandScore: number
  trends: Array<{
    period: string
    value: number
    change: number
  }>
}

// Configuração dos provedores
class AIService {
  private openai?: OpenAI
  private gemini?: GoogleGenerativeAI
  private deepseekApiKey?: string

  constructor() {
    this.initializeProviders()
  }

  private initializeProviders() {
    // OpenAI
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      })
    }

    // Google Gemini
    if (process.env.GOOGLE_API_KEY) {
      this.gemini = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY)
    }

    // DeepSeek
    if (process.env.DEEPSEEK_API_KEY) {
      this.deepseekApiKey = process.env.DEEPSEEK_API_KEY
    }
  }

  // Método principal para chamadas de IA com fallback
  async generateContent(
    prompt: string,
    config: AIConfig = { provider: 'openai', model: 'gpt-3.5-turbo' }
  ): Promise<AIResponse> {
    const startTime = Date.now()
    
    try {
      let response: AIResponse
      
      switch (config.provider) {
        case 'openai':
          response = await this.callOpenAI(prompt, config)
          break
        case 'gemini':
          response = await this.callGemini(prompt, config)
          break
        case 'deepseek':
          response = await this.callDeepSeek(prompt, config)
          break
        default:
          throw new Error(`Provedor não suportado: ${config.provider}`)
      }
      
      response.duration = Date.now() - startTime
      return response
    } catch (error) {
      console.error(`Erro com ${config.provider}:`, error)
      
      // Sistema de fallback
      const fallbackProviders = this.getFallbackProviders(config.provider)
      
      for (const fallbackProvider of fallbackProviders) {
        try {
          const fallbackConfig = { ...config, provider: fallbackProvider }
          const response = await this.generateContent(prompt, fallbackConfig)
          response.duration = Date.now() - startTime
          return response
        } catch (fallbackError) {
          console.error(`Fallback ${fallbackProvider} falhou:`, fallbackError)
        }
      }
      
      throw new Error('Todos os provedores de IA falharam')
    }
  }

  private async callOpenAI(prompt: string, config: AIConfig): Promise<AIResponse> {
    if (!this.openai) {
      throw new Error('OpenAI não configurado')
    }

    const completion = await this.openai.chat.completions.create({
      model: config.model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: config.maxTokens || 1000,
      temperature: config.temperature || 0.7,
    })

    return {
      content: completion.choices[0]?.message?.content || '',
      provider: 'openai',
      model: config.model,
      tokensUsed: completion.usage?.total_tokens,
      duration: 0, // será preenchido pelo método principal
    }
  }

  private async callGemini(prompt: string, config: AIConfig): Promise<AIResponse> {
    if (!this.gemini) {
      throw new Error('Gemini não configurado')
    }

    const model = this.gemini.getGenerativeModel({ model: config.model })
    const result = await model.generateContent(prompt)
    const response = await result.response

    return {
      content: response.text(),
      provider: 'gemini',
      model: config.model,
      duration: 0,
    }
  }

  private async callDeepSeek(prompt: string, config: AIConfig): Promise<AIResponse> {
    if (!this.deepseekApiKey) {
      throw new Error('DeepSeek não configurado')
    }

    const response = await axios.post(
      'https://api.deepseek.com/v1/chat/completions',
      {
        model: config.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: config.maxTokens || 1000,
        temperature: config.temperature || 0.7,
      },
      {
        headers: {
          'Authorization': `Bearer ${this.deepseekApiKey}`,
          'Content-Type': 'application/json',
        },
      }
    )

    return {
      content: response.data.choices[0]?.message?.content || '',
      provider: 'deepseek',
      model: config.model,
      tokensUsed: response.data.usage?.total_tokens,
      duration: 0,
    }
  }

  private getFallbackProviders(currentProvider: string): Array<'openai' | 'gemini' | 'deepseek'> {
    const allProviders: Array<'openai' | 'gemini' | 'deepseek'> = ['openai', 'gemini', 'deepseek']
    return allProviders.filter(p => p !== currentProvider)
  }

  // Análise de matching inteligente
  async analyzeJobMatching(
    candidateData: any,
    jobData: any,
    config?: AIConfig
  ): Promise<MatchingAnalysis> {
    const prompt = `
Analise a compatibilidade entre este candidato e esta vaga de emprego.

DADOS DO CANDIDATO:
${JSON.stringify(candidateData, null, 2)}

DADOS DA VAGA:
${JSON.stringify(jobData, null, 2)}

Por favor, forneça uma análise detalhada no seguinte formato JSON:
{
  "overallScore": 85,
  "skillsScore": 90,
  "experienceScore": 80,
  "locationScore": 95,
  "salaryScore": 75,
  "cultureScore": 85,
  "matchingFactors": ["Experiência relevante em React", "Localização compatível"],
  "missingSkills": ["TypeScript", "Node.js"],
  "recommendations": ["Considerar treinamento em TypeScript", "Destacar experiência em projetos similares"]
}

Retorne APENAS o JSON, sem texto adicional.`

    const response = await this.generateContent(prompt, config)
    
    try {
      return JSON.parse(response.content)
    } catch (error) {
      throw new Error('Erro ao parsear análise de matching')
    }
  }

  // Análise de CV com extração de skills
  async analyzeCVAndExtractSkills(
    cvText: string,
    config?: AIConfig
  ): Promise<{
    skills: string[]
    experience: Array<{
      company: string
      position: string
      duration: string
      description: string
    }>
    education: Array<{
      institution: string
      degree: string
      field: string
      year: string
    }>
    summary: string
    suggestions: string[]
  }> {
    const prompt = `
Analise este currículo e extraia as informações estruturadas:

${cvText}

Retorne um JSON com:
- skills: array de habilidades técnicas
- experience: array de experiências profissionais
- education: array de formação acadêmica
- summary: resumo profissional
- suggestions: sugestões de melhoria do perfil

Retorne APENAS o JSON, sem texto adicional.`

    const response = await this.generateContent(prompt, config)
    
    try {
      return JSON.parse(response.content)
    } catch (error) {
      throw new Error('Erro ao parsear análise de CV')
    }
  }

  // Geração de insights de mercado
  async generateMarketInsights(
    category: string,
    location: string,
    jobData: any[],
    config?: AIConfig
  ): Promise<MarketInsightData> {
    const prompt = `
Analise os dados do mercado de trabalho para gerar insights:

CATEGORIA: ${category}
LOCALIZAÇÃO: ${location}
DADOS DE VAGAS:
${JSON.stringify(jobData, null, 2)}

Gere insights sobre:
- Faixa salarial (mín, máx, média)
- Demanda por vagas (score 0-100)
- Tendências de crescimento
- Quantidade de vagas disponíveis

Retorne um JSON no formato:
{
  "avgSalary": 5000,
  "minSalary": 3000,
  "maxSalary": 8000,
  "jobCount": 45,
  "demandScore": 85,
  "trends": [
    {"period": "2024-01", "value": 42, "change": 5},
    {"period": "2024-02", "value": 45, "change": 7}
  ]
}

Retorne APENAS o JSON, sem texto adicional.`

    const response = await this.generateContent(prompt, config)
    
    try {
      return JSON.parse(response.content)
    } catch (error) {
      throw new Error('Erro ao parsear insights de mercado')
    }
  }

  // Geração de recomendações personalizadas
  async generateRecommendations(
    userProfile: any,
    type: 'job' | 'candidate' | 'skill' | 'career',
    availableOptions: any[],
    config?: AIConfig
  ): Promise<Array<{
    targetId: string
    relevanceScore: number
    reason: string
    factors: string[]
  }>> {
    const prompt = `
Gere recomendações personalizadas baseadas no perfil do usuário:

PERFIL DO USUÁRIO:
${JSON.stringify(userProfile, null, 2)}

TIPO DE RECOMENDAÇÃO: ${type}

OPÇÕES DISPONÍVEIS:
${JSON.stringify(availableOptions, null, 2)}

Retorne um array JSON com as top 5 recomendações:
[
  {
    "targetId": "id_da_opcao",
    "relevanceScore": 95,
    "reason": "Motivo da recomendação",
    "factors": ["Fator 1", "Fator 2"]
  }
]

Retorne APENAS o JSON, sem texto adicional.`

    const response = await this.generateContent(prompt, config)
    
    try {
      return JSON.parse(response.content)
    } catch (error) {
      throw new Error('Erro ao parsear recomendações')
    }
  }
}

// Instância singleton
export const aiService = new AIService()

// Utilitários
export const AI_MODELS = {
  openai: {
    'gpt-3.5-turbo': { cost: 0.002, maxTokens: 4096 },
    'gpt-4': { cost: 0.03, maxTokens: 8192 },
    'gpt-4-turbo': { cost: 0.01, maxTokens: 128000 },
  },
  gemini: {
    'gemini-pro': { cost: 0.001, maxTokens: 32768 },
    'gemini-pro-vision': { cost: 0.002, maxTokens: 16384 },
  },
  deepseek: {
    'deepseek-chat': { cost: 0.0014, maxTokens: 32768 },
    'deepseek-coder': { cost: 0.0014, maxTokens: 16384 },
  },
}

export function calculateAICost(
  provider: string,
  model: string,
  tokensUsed: number
): number {
  const providerModels = AI_MODELS[provider as keyof typeof AI_MODELS]
  if (!providerModels) return 0
  
  const modelConfig = (providerModels as any)[model]
  if (!modelConfig) return 0
  
  return (tokensUsed / 1000) * modelConfig.cost
}