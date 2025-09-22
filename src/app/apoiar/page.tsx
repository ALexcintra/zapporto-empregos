'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Heart, Users, TrendingUp, Shield, CheckCircle, ArrowLeft, Target, Zap, Star, Loader2 } from 'lucide-react'
import Header from '@/components/layout/Header'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'

export default function ApoiarPage() {
  const { data: session } = useSession()
  const [loading, setLoading] = useState<string | null>(null)

  const handleDonation = async (amount: number, tier: string) => {
    if (!session) {
      toast.error('Você precisa estar logado para fazer uma doação')
      return
    }

    setLoading(tier)
    
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount, tier }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao processar doação')
      }

      // Redirecionar para o checkout do Stripe
      window.location.href = data.checkoutUrl
    } catch (error) {
      console.error('Erro ao processar doação:', error)
      toast.error('Erro ao processar doação. Tente novamente.')
    } finally {
      setLoading(null)
    }
  }
  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-blue-50">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-20 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Link href="/" className="inline-flex items-center text-emerald-600 hover:text-emerald-700 mb-6">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar à página inicial
            </Link>
            
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-full flex items-center justify-center mr-4">
                <Heart className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
                Apoie Nossa Missão
              </h1>
            </div>
            
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Ajude-nos a manter o ZapPorto <strong>100% gratuito</strong> e acessível para toda a comunidade de Porto Seguro.
              Sua contribuição faz a diferença na vida de pessoas reais.
            </p>
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section className="py-16 bg-white/50">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              Seu Impacto em Números
            </h2>
            
            <div className="grid md:grid-cols-4 gap-8 mb-12">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <div className="text-2xl font-bold text-blue-600 mb-2">R$ 10</div>
                <div className="text-gray-600">Ajuda 5 pessoas a encontrarem emprego</div>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-white" />
                </div>
                <div className="text-2xl font-bold text-purple-600 mb-2">R$ 40</div>
                <div className="text-gray-600">Mantém o servidor funcionando por 1 semana</div>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <div className="text-2xl font-bold text-emerald-600 mb-2">R$ 100</div>
                <div className="text-gray-600">Desenvolve uma nova funcionalidade</div>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-orange-600 to-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="h-8 w-8 text-white" />
                </div>
                <div className="text-2xl font-bold text-orange-600 mb-2">R$ 500</div>
                <div className="text-gray-600">Expande para uma nova cidade</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Donation Tiers */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              Escolha Sua Forma de Apoiar
            </h2>
            
            <div className="grid md:grid-cols-3 gap-8">
              {/* Apoiador */}
              <Card className="border-2 border-emerald-200 hover:border-emerald-300 transition-all duration-300">
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">🌱</span>
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900">Apoiador</CardTitle>
                  <CardDescription className="text-lg font-semibold text-emerald-600">R$ 10 - R$ 39</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    <li className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-emerald-600 mr-3" />
                      <span className="text-gray-600">Badge especial &ldquo;Apoiador&rdquo; no perfil</span>
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-emerald-600 mr-3" />
                      <span className="text-gray-600">Nosso carinho e gratidão eterna</span>
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-emerald-600 mr-3" />
                      <span className="text-gray-600">Atualizações sobre o impacto</span>
                    </li>
                  </ul>
                  <Button 
                    className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                    onClick={() => handleDonation(10, 'Apoiador')}
                    disabled={loading === 'Apoiador'}
                  >
                    {loading === 'Apoiador' ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processando...
                      </>
                    ) : (
                      'Apoiar com R$ 10'
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Contribuidor */}
              <Card className="border-2 border-blue-300 hover:border-blue-400 transition-all duration-300 transform scale-105 shadow-xl">
                <CardHeader className="text-center pb-4">
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Mais Popular
                  </div>
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">🚀</span>
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900">Contribuidor</CardTitle>
                  <CardDescription className="text-lg font-semibold text-blue-600">R$ 40 - R$ 99</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    <li className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-blue-600 mr-3" />
                      <span className="text-gray-600">Tudo do nível Apoiador</span>
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-blue-600 mr-3" />
                      <span className="text-gray-600">Badge especial &ldquo;Contribuidor&rdquo;</span>
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-blue-600 mr-3" />
                      <span className="text-gray-600">Acesso antecipado a funcionalidades</span>
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-blue-600 mr-3" />
                      <span className="text-gray-600">Newsletter exclusiva mensal</span>
                    </li>
                  </ul>
                  <Button 
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    onClick={() => handleDonation(40, 'Contribuidor')}
                    disabled={loading === 'Contribuidor'}
                  >
                    {loading === 'Contribuidor' ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processando...
                      </>
                    ) : (
                      'Contribuir com R$ 40'
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Patrocinador */}
              <Card className="border-2 border-purple-200 hover:border-purple-300 transition-all duration-300">
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Star className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900">Patrocinador</CardTitle>
                  <CardDescription className="text-lg font-semibold text-purple-600">R$ 100+</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    <li className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-purple-600 mr-3" />
                      <span className="text-gray-600">Tudo dos níveis anteriores</span>
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-purple-600 mr-3" />
                      <span className="text-gray-600">Badge especial &ldquo;Patrocinador&rdquo;</span>
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-purple-600 mr-3" />
                      <span className="text-gray-600">Reconhecimento especial na plataforma</span>
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-purple-600 mr-3" />
                      <span className="text-gray-600">Relatórios exclusivos de impacto</span>
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-purple-600 mr-3" />
                      <span className="text-gray-600">Acesso direto ao Alexandre (criador)</span>
                    </li>
                  </ul>
                  <Button 
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    onClick={() => handleDonation(100, 'Patrocinador')}
                    disabled={loading === 'Patrocinador'}
                  >
                    {loading === 'Patrocinador' ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processando...
                      </>
                    ) : (
                      'Patrocinar com R$ 100'
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Transparency Section */}
      <section className="py-16 bg-white/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <div className="w-16 h-16 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Transparência Total
              </h2>
              <p className="text-lg text-gray-600">
                Acreditamos na transparência. Veja exatamente como suas doações são utilizadas.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Como Funciona</h3>
                <p className="text-gray-600 mb-6">É bem simples! Você faz uma doação e recebe um reconhecimento especial.</p>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">🌱</span>
                      <h4 className="font-semibold text-green-700">Apoiador - R$ 10 a R$ 39</h4>
                    </div>
                    <p className="text-gray-700">Você ganha um badge especial no seu perfil mostrando que apoia o projeto!</p>
                  </div>
                  
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">🚀</span>
                      <h4 className="font-semibold text-blue-700">Contribuidor - R$ 40 a R$ 99</h4>
                    </div>
                    <p className="text-gray-700">Badge especial + você fica sabendo primeiro sobre novidades!</p>
                  </div>
                  
                  <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">⭐</span>
                      <h4 className="font-semibold text-purple-700">Patrocinador - R$ 100 ou mais</h4>
                    </div>
                    <p className="text-gray-700">Badge premium + seu nome na página &ldquo;Sobre&rdquo; como agradecimento!</p>
                  </div>
                </div>
                
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-center text-gray-700">
                  <strong>💡 Resumindo:</strong> Você ajuda a manter o site funcionando e ganha um reconhecimento especial na comunidade!
                </p>
              </div>
              
              <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-xs text-blue-700">
                  <strong>Como funciona tecnicamente:</strong> Quando você faz uma doação, o sistema automaticamente atualiza seu perfil com o badge correspondente ao valor doado. Os badges aparecem no seu perfil e são visíveis para toda a comunidade.
                </p>
              </div>
              </Card>
              
              <Card className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Nossos Compromissos</h3>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-emerald-600 mr-3 mt-1" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Sempre Gratuito</h4>
                      <p className="text-sm text-gray-600">O ZapPorto sempre será 100% gratuito para candidatos e empresas.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-emerald-600 mr-3 mt-1" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Sem Anúncios</h4>
                      <p className="text-sm text-gray-600">Nunca colocaremos anúncios invasivos na plataforma.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-emerald-600 mr-3 mt-1" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Código Aberto</h4>
                      <p className="text-sm text-gray-600">Planejamos tornar o código aberto para a comunidade.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-emerald-600 mr-3 mt-1" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Relatórios Mensais</h4>
                      <p className="text-sm text-gray-600">Publicaremos relatórios mensais sobre uso dos recursos.</p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Other Ways to Help */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">
              Outras Formas de Ajudar
            </h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Outras Formas de Contribuir</h3>
                <p className="text-gray-600 mb-6">Nem tudo é sobre dinheiro! Existem várias maneiras de ajudar o projeto a crescer.</p>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">📢</div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Divulgue o Projeto</h4>
                      <p className="text-sm text-gray-600">Compartilhe com amigos, empresas e nas redes sociais</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">💡</div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Dê Feedback</h4>
                      <p className="text-sm text-gray-600">Sugestões e melhorias são sempre bem-vindas</p>
                    </div>
                  </div>
                </div>
              </Card>
              
              <Card className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Mais Maneiras de Ajudar</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">🏢</div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Indique Empresas</h4>
                      <p className="text-sm text-gray-600">Ajude empresas locais a conhecerem a plataforma</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">⭐</div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Use e Avalie</h4>
                      <p className="text-sm text-gray-600">Quanto mais pessoas usarem, melhor para todos</p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Juntos, Transformamos Vidas
            </h2>
            <p className="text-xl text-emerald-100 mb-8">
              Cada doação, por menor que seja, faz a diferença na vida de alguém em Porto Seguro.
              Seja parte desta transformação.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="bg-white text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 px-8 py-4 text-lg font-semibold"
                onClick={() => handleDonation(40, 'Contribuidor')}
                disabled={loading === 'Contribuidor'}
              >
                {loading === 'Contribuidor' ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    Processando...
                  </>
                ) : (
                  '💝 Fazer Doação Agora'
                )}
              </Button>
              <Link href="/about">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 hover:text-white hover:border-white/80 px-8 py-4 text-lg font-semibold">
                  Conhecer Nossa História
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400 mb-4">
            Criado com ❤️ por Alexandre de Cintra Martins para a comunidade de Porto Seguro
          </p>
          <p className="text-sm text-gray-500">
            ZapPorto Empregos - Conectando talentos, transformando vidas
          </p>
        </div>
      </footer>
    </main>
  )
}