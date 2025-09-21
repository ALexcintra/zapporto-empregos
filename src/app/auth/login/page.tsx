'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Header from '@/components/layout/Header'
import { ArrowLeft, Briefcase, User, Building2, Settings, Mail, Lock } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [userType, setUserType] = useState<'candidate' | 'company' | 'admin'>('candidate')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email || !password) {
      setError('Por favor, preencha todos os campos')
      return
    }
    
    setIsLoading(true)
    setError('')
    
    try {
      // Primeiro, verificar o tipo de usuário via API customizada
      const checkResponse = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          userType
        })
      })

      const checkData = await checkResponse.json()

      if (!checkResponse.ok) {
        throw new Error(checkData.error || 'Erro ao fazer login')
      }

      // Se a verificação passou, usar NextAuth para criar a sessão
      const result = await signIn('credentials', {
        email,
        password,
        userType,
        redirect: false
      })

      if (result?.error) {
        throw new Error('Erro na autenticação')
      }

      // Login bem-sucedido - redirecionar baseado no tipo de usuário
      console.log('Login bem-sucedido para:', email)
      
      // Aguardar um pouco para a sessão ser criada
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Redirecionar baseado no redirectTo da API
      router.push(checkData.redirectTo)
      
      // Fallback: usar window.location se router.push não funcionar
      setTimeout(() => {
        window.location.href = checkData.redirectTo
      }, 1000)
      
    } catch (error: any) {
      console.error('Erro no login (sem dados sensíveis):', {
        message: error.message,
        timestamp: new Date().toISOString()
      })
      setError(error.message || 'Erro ao fazer login. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <Header variant="transparent" />
        
        {/* Restante do conteúdo existente */}
        <div className="text-center mb-8 mt-8">
          <Link href="/" className="inline-flex items-center justify-center p-2 rounded-full bg-white shadow-lg hover:shadow-xl transition-shadow mb-4">
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </Link>
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Briefcase className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              ZapPorto Empregos
            </h1>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Bem-vindo de volta!</h2>
          <p className="text-gray-600">Entre em sua conta para continuar</p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader className="space-y-4">
            <CardTitle className="text-2xl text-center">Fazer Login</CardTitle>
            <CardDescription className="text-center">
              Selecione seu tipo de conta
            </CardDescription>
            
            {/* User Type Selector */}
            <div className="flex gap-2">
              <Button
                type="button"
                variant={userType === 'candidate' ? 'default' : 'outline'}
                className={`flex-1 ${
                  userType === 'candidate' 
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700' 
                    : 'hover:bg-blue-50'
                }`}
                onClick={() => setUserType('candidate')}
              >
                <User className="h-4 w-4 mr-2" />
                Candidato
              </Button>
              <Button
                type="button"
                variant={userType === 'company' ? 'default' : 'outline'}
                className={`flex-1 ${
                  userType === 'company' 
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700' 
                    : 'hover:bg-purple-50'
                }`}
                onClick={() => setUserType('company')}
              >
                <Building2 className="h-4 w-4 mr-2" />
                Empresa
              </Button>
              <Button
                type="button"
                variant={userType === 'admin' ? 'default' : 'outline'}
                className={`flex-1 ${
                  userType === 'admin' 
                    ? 'bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700' 
                    : 'hover:bg-red-50'
                }`}
                onClick={() => setUserType('admin')}
              >
                <Settings className="h-4 w-4 mr-2" />
                Admin
              </Button>
            </div>
          </CardHeader>
          
          <CardContent>
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">Senha</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <Link href="#" className="text-sm text-blue-600 hover:text-blue-800">
                  Esqueceu a senha?
                </Link>
              </div>
              
              <Button 
                type="submit" 
                disabled={isLoading}
                className={`w-full ${
                  userType === 'candidate'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
                    : userType === 'company'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                    : 'bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700'
                }`}
              >
                {isLoading ? 'Entrando...' : `Entrar como ${userType === 'candidate' ? 'Candidato' : userType === 'company' ? 'Empresa' : 'Administrador'}`}
              </Button>
            </form>
            
            <div className="mt-6 text-center">
              <p className="text-gray-600">
                Não tem uma conta?{' '}
                <Link href="/auth/register" className="text-blue-600 hover:text-blue-800 font-medium">
                  Cadastre-se aqui
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}