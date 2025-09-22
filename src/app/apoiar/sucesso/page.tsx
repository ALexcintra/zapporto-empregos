'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle, Heart, Home, User } from 'lucide-react'
import Header from '@/components/layout/Header'

function SucessoContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const [loading, setLoading] = useState(true)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (sessionId) {
      // Simular verificação da sessão
      setTimeout(() => {
        setSuccess(true)
        setLoading(false)
      }, 2000)
    } else {
      setLoading(false)
    }
  }, [sessionId])

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-blue-50">
        <Header />
        <div className="pt-32 pb-16">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center">
              <div className="animate-spin w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full mx-auto mb-6"></div>
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Processando sua doação...
              </h1>
              <p className="text-gray-600">
                Aguarde enquanto confirmamos o pagamento.
              </p>
            </div>
          </div>
        </div>
      </main>
    )
  }

  if (!success || !sessionId) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50">
        <Header />
        <div className="pt-32 pb-16">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl">❌</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Ops! Algo deu errado
              </h1>
              <p className="text-gray-600 mb-8">
                Não conseguimos confirmar sua doação. Tente novamente.
              </p>
              <Link href="/apoiar">
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  Tentar Novamente
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-blue-50">
      <Header />
      
      <div className="pt-32 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            {/* Success Header */}
            <div className="text-center mb-12">
              <div className="w-20 h-20 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-10 w-10 text-white" />
              </div>
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                🎉 Doação Realizada com Sucesso!
              </h1>
              <p className="text-xl text-gray-600">
                Muito obrigado por apoiar o ZapPorto! Sua contribuição faz toda a diferença.
              </p>
            </div>

            {/* Success Card */}
            <Card className="mb-8 border-2 border-emerald-200">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl text-emerald-700">
                  <Heart className="h-6 w-6 inline mr-2" />
                  Sua Doação Está Sendo Processada
                </CardTitle>
                <CardDescription className="text-lg">
                  Em alguns minutos você receberá seu badge especial no perfil!
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                    <h3 className="font-semibold text-emerald-800 mb-2">O que acontece agora?</h3>
                    <ul className="space-y-2 text-sm text-emerald-700">
                      <li className="flex items-center">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Seu pagamento está sendo confirmado pelo Stripe
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Seu badge será automaticamente adicionado ao seu perfil
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Você receberá um email de confirmação
                      </li>
                    </ul>
                  </div>
                  
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h3 className="font-semibold text-blue-800 mb-2">💡 Dica</h3>
                    <p className="text-sm text-blue-700">
                      Visite seu perfil em alguns minutos para ver seu novo badge de doador!
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/">
                <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 px-8">
                  <Home className="h-5 w-5 mr-2" />
                  Voltar ao Início
                </Button>
              </Link>
              <Link href="/profile">
                <Button size="lg" variant="outline" className="border-emerald-600 text-emerald-600 hover:bg-emerald-50 px-8">
                  <User className="h-5 w-5 mr-2" />
                  Ver Meu Perfil
                </Button>
              </Link>
            </div>

            {/* Thank You Message */}
            <div className="mt-12 text-center">
              <div className="p-6 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg text-white">
                <h2 className="text-2xl font-bold mb-4">Muito Obrigado! 🙏</h2>
                <p className="text-emerald-100">
                  Sua doação nos ajuda a manter o ZapPorto gratuito e acessível para toda a comunidade de Porto Seguro.
                  Juntos, estamos transformando vidas através do emprego!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default function SucessoPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-blue-50">
        <Header />
        <div className="pt-32 pb-16">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center">
              <div className="animate-spin w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full mx-auto mb-6"></div>
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Carregando...
              </h1>
            </div>
          </div>
        </div>
      </main>
    }>
      <SucessoContent />
    </Suspense>
  )
}