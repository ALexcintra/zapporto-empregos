'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Briefcase,
  Heart,
  MessageSquare,
  Search,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  User,
  Settings
} from 'lucide-react'
import Link from 'next/link'

export default function CandidateDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/login')
      return
    }
    if (session.user.role !== 'CANDIDATE') {
      router.push('/company')
      return
    }
  }, [session, status, router])

  if (status === 'loading') {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!session || session.user.role !== 'CANDIDATE') {
    return null
  }

  // Dados simulados para o dashboard
  const stats = {
    applications: 12,
    savedJobs: 8,
    messages: 3,
    profileViews: 45
  }

  const recentApplications = [
    {
      id: '1',
      jobTitle: 'Desenvolvedor React Sênior',
      company: 'TechCorp Solutions',
      status: 'Em análise',
      appliedAt: '2024-01-15',
      statusColor: 'bg-yellow-100 text-yellow-800'
    },
    {
      id: '2',
      jobTitle: 'Designer UX/UI',
      company: 'Creative Digital Agency',
      status: 'Visualizada',
      appliedAt: '2024-01-14',
      statusColor: 'bg-blue-100 text-blue-800'
    },
    {
      id: '3',
      jobTitle: 'Gerente de Marketing Digital',
      company: 'Hotel Paradise Resort',
      status: 'Entrevista agendada',
      appliedAt: '2024-01-13',
      statusColor: 'bg-green-100 text-green-800'
    }
  ]

  const recommendedJobs = [
    {
      id: '1',
      title: 'Desenvolvedor Frontend React',
      company: 'StartupTech',
      location: 'São Paulo, SP',
      salary: 'R$ 8.000 - R$ 12.000',
      type: 'CLT',
      match: 95
    },
    {
      id: '2',
      title: 'Full Stack Developer',
      company: 'InnovaCorp',
      location: 'Remote',
      salary: 'R$ 10.000 - R$ 15.000',
      type: 'PJ',
      match: 88
    }
  ]

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Olá, {session.user.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-600 mt-1">
            Bem-vindo ao seu painel de candidato
          </p>
        </div>
        <div className="flex space-x-3">
          <Button asChild variant="outline">
            <Link href="/candidate/profile">
              <User className="h-4 w-4 mr-2" />
              Perfil
            </Link>
          </Button>
          <Button asChild>
            <Link href="/candidate/search">
              <Search className="h-4 w-4 mr-2" />
              Buscar Vagas
            </Link>
          </Button>
        </div>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Candidaturas</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.applications}</div>
            <p className="text-xs text-muted-foreground">
              +2 esta semana
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vagas Salvas</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.savedJobs}</div>
            <p className="text-xs text-muted-foreground">
              +1 hoje
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mensagens</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.messages}</div>
            <p className="text-xs text-muted-foreground">
              Não lidas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Visualizações</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.profileViews}</div>
            <p className="text-xs text-muted-foreground">
              Do seu perfil
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Candidaturas Recentes */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Candidaturas Recentes</CardTitle>
                <CardDescription>
                  Acompanhe o status das suas últimas candidaturas
                </CardDescription>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/candidate/applications">
                  Ver todas
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentApplications.map((application) => (
                <div key={application.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">
                      {application.jobTitle}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {application.company}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Candidatura em {new Date(application.appliedAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <Badge className={application.statusColor}>
                    {application.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Vagas Recomendadas */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Vagas Recomendadas</CardTitle>
                <CardDescription>
                  Baseadas no seu perfil e preferências
                </CardDescription>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/candidate/search">
                  Ver mais
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recommendedJobs.map((job) => (
                <div key={job.id} className="p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">
                        {job.title}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {job.company} • {job.location}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        {job.salary} • {job.type}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary">
                        {job.match}% match
                      </Badge>
                    </div>
                  </div>
                  <div className="flex space-x-2 mt-3">
                    <Button size="sm" variant="outline">
                      <Heart className="h-4 w-4 mr-1" />
                      Salvar
                    </Button>
                    <Button size="sm">
                      Candidatar-se
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ações Rápidas */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
          <CardDescription>
            Acesse rapidamente as principais funcionalidades
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/candidate/profile">
                <User className="h-6 w-6 mb-2" />
                Editar Perfil
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/candidate/search">
                <Search className="h-6 w-6 mb-2" />
                Buscar Vagas
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/candidate/messages">
                <MessageSquare className="h-6 w-6 mb-2" />
                Mensagens
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/candidate/settings">
                <Settings className="h-6 w-6 mb-2" />
                Configurações
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}