'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Search, MapPin, Users, Building2, TrendingUp, Star, ArrowRight, Briefcase, User, Shield, Heart, Coffee } from 'lucide-react'
import Header from '@/components/layout/Header'
import AnnouncementModal from '@/components/ui/announcement-modal'
import { useEffect, useState } from 'react'

interface Stats {
  activeJobs: number
  totalCompanies: number
  totalCandidates: number
  trustRate: number
  totalApplications: number
  recentActivity: number
}

export default function Home() {
  const [stats, setStats] = useState<Stats>({
    activeJobs: 0,
    totalCompanies: 0,
    totalCandidates: 0,
    trustRate: 0,
    totalApplications: 0,
    recentActivity: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/stats')
        const result = await response.json()
        if (result.success) {
          setStats(result.data)
        }
      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Header/Navbar */}
      <Header variant="transparent" />

      {/* Hero Section */}
      <section className="pt-20 pb-16">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Conectando
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> Talentos </span>
              com
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent"> Oportunidades</span>
            </h2>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              O maior portal de empregos de Porto Seguro, Bahia. Encontre a vaga dos seus sonhos 
              ou contrate os melhores talentos da região.
            </p>
            

            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mb-8">
              <div className="flex flex-col md:flex-row gap-4 p-6 bg-white rounded-2xl shadow-xl border border-white/20">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <Input 
                    placeholder="Cargo, empresa ou palavra-chave..." 
                    className="pl-10 h-12 border-gray-200 focus:border-blue-500 text-lg"
                  />
                </div>
                <div className="flex-1 relative">
                  <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <Input 
                    placeholder="Porto Seguro, BA" 
                    className="pl-10 h-12 border-gray-200 focus:border-blue-500 text-lg"
                  />
                </div>
                <Link href="/jobs">
                  <Button className="h-12 px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-lg font-semibold">
                    Buscar Vagas
                  </Button>
                </Link>
              </div>
            </div>

            {/* Quick Stats - Dados Reais */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">
                  {loading ? '...' : stats.activeJobs}
                </div>
                <div className="text-gray-600">Vagas Ativas</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-indigo-600">
                  {loading ? '...' : stats.totalCompanies}
                </div>
                <div className="text-gray-600">Empresas</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">
                  {loading ? '...' : stats.totalCandidates}
                </div>
                <div className="text-gray-600">Candidatos</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-pink-600">
                  {loading ? '...' : `${stats.trustRate}%`}
                </div>
                <div className="text-gray-600">Confiança</div>
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* Features Section */}
      <section className="py-16 bg-white/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-gray-900 mb-4">
              Por que escolher o ZapPorto?
            </h3>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              A plataforma mais completa para conectar talentos locais com as melhores oportunidades de Porto Seguro.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-8 border-0 shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50 hover:shadow-2xl transition-all duration-300">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <User className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-900">Para Candidatos</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600 text-lg leading-relaxed">
                  Encontre vagas exclusivas, receba notificações personalizadas e construa seu perfil profissional. 
                  Conecte-se diretamente com recrutadores locais.
                </CardDescription>
                <Link href="/candidate/dashboard">
                  <Button className="w-full mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                    Dashboard do Candidato <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/jobs">
                  <Button variant="outline" className="w-full mt-2">
                    Buscar Vagas
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="p-8 border-0 shadow-xl bg-gradient-to-br from-purple-50 to-pink-50 hover:shadow-2xl transition-all duration-300">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Building2 className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-900">Para Empresas</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600 text-lg leading-relaxed">
                  Publique vagas, encontre talentos qualificados e gerencie processos seletivos. 
                  Ferramentas completas para RH moderno.
                </CardDescription>
                <Link href="/company/dashboard">
                  <Button className="w-full mt-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                    Publicar Vaga <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="p-8 border-0 shadow-xl bg-gradient-to-br from-emerald-50 to-teal-50 hover:shadow-2xl transition-all duration-300">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-900">Segurança Total</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600 text-lg leading-relaxed">
                  Plataforma 100% segura com verificação de empresas, proteção de dados 
                  e sistema de avaliações confiável.
                </CardDescription>
                <Button className="w-full mt-6 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700">
                  Saber Mais <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Pronto para dar o próximo passo?
            </h3>
            <p className="text-xl text-blue-100 mb-8 leading-relaxed">
              Junte-se à nossa comunidade e ajude a construir o futuro do trabalho em Porto Seguro.
            </p>
            <div className="flex flex-col md:flex-row gap-4 justify-center">
              <Link href="/auth/register">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50 hover:text-blue-700 px-8 py-4 text-lg font-semibold border border-white">
                  Cadastrar como Candidato
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button size="lg" className="bg-white/20 text-white border border-white/30 hover:bg-white hover:text-blue-600 px-8 py-4 text-lg font-semibold backdrop-blur-sm">
                  Cadastrar Empresa
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Support Section */}
      <section className="py-16 bg-gradient-to-br from-emerald-50 to-teal-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-full flex items-center justify-center mr-4">
                <span className="text-2xl">💝</span>
              </div>
              <h3 className="text-3xl font-bold text-gray-900">
                Apoie Nossa Missão
              </h3>
            </div>
            
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              O ZapPorto é <strong>100% gratuito</strong> para candidatos e empresas. 
              Sua doação nos ajuda a manter a plataforma funcionando e crescendo para toda a comunidade.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white p-6 rounded-xl shadow-lg border border-emerald-100">
                <div className="text-emerald-600 text-2xl mb-3">🌱</div>
                <h4 className="font-semibold text-gray-900 mb-2">Apoiador</h4>
                <p className="text-sm text-gray-600 mb-3">R$ 10 - R$ 39</p>
                <p className="text-xs text-gray-500">Badge especial no perfil + nossa gratidão</p>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-lg border border-emerald-200 transform scale-105">
                <div className="text-emerald-600 text-2xl mb-3">🚀</div>
                <h4 className="font-semibold text-gray-900 mb-2">Contribuidor</h4>
                <p className="text-sm text-gray-600 mb-3">R$ 40 - R$ 99</p>
                <p className="text-xs text-gray-500">Badge diferenciado + reconhecimento especial</p>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-lg border border-emerald-100">
                <div className="text-emerald-600 text-2xl mb-3">⭐</div>
                <h4 className="font-semibold text-gray-900 mb-2">Patrocinador</h4>
                <p className="text-sm text-gray-600 mb-3">R$ 100</p>
                <p className="text-xs text-gray-500">Badge premium + nome na página de apoiadores</p>
              </div>
            </div>
            
            <div className="bg-white/70 p-6 rounded-xl mb-6">
              <p className="text-sm text-gray-600 mb-4">
                <strong>💡 Transparência Total:</strong> Cada R$ 10 doado ajuda aproximadamente 5 pessoas a encontrarem emprego. 
                Seus recursos mantêm nossos servidores funcionando, melhoram a plataforma e expandem nosso alcance.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/apoiar">
                <Button className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-8 py-3">
                  💝 Apoiar o Projeto
                </Button>
              </Link>
              <Link href="/apoiar">
                <Button variant="outline" className="border-emerald-600 text-emerald-600 hover:bg-emerald-50 px-8 py-3">
                  Saber Mais
                </Button>
              </Link>
            </div>
            
            <p className="text-xs text-gray-500 mt-4">
              Sua doação é voluntária e nos ajuda a manter o ZapPorto gratuito para todos.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Briefcase className="h-6 w-6 text-blue-400" />
                <span className="text-xl font-bold">ZapPorto Empregos</span>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Criado com ❤️ por Alexandre de Cintra Martins para conectar 
                talentos com oportunidades em Porto Seguro, Bahia.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Candidatos</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Buscar Vagas</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Criar Perfil</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Dicas de Carreira</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Empresas</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Publicar Vaga</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Encontrar Talentos</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Planos</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Suporte</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/about" className="hover:text-white transition-colors">Sobre Nós</Link></li>
                <li><Link href="/apoiar" className="hover:text-white transition-colors">💝 Apoiar o Projeto</Link></li>
                <li><Link href="/help" className="hover:text-white transition-colors">Central de Ajuda</Link></li>
                <li><Link href="/privacy" className="hover:text-white transition-colors">Política de Privacidade</Link></li>
              </ul>
              <div className="mt-6">
                <h5 className="font-semibold mb-2 text-sm">Contato</h5>
                <p className="text-gray-400 text-sm">
                  <a href="mailto:contato.zapporto@gmail.com" className="hover:text-white transition-colors">
                    contato.zapporto@gmail.com
                  </a>
                </p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; 2024 ZapPorto Empregos. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
      
      {/* Modal de Anúncios */}
      <AnnouncementModal />
    </main>
  )
}