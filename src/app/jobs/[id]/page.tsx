'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import {
  MapPin,
  Clock,
  DollarSign,
  Users,
  Calendar,
  Building2,
  ArrowLeft,
  Send,
  Heart,
  Share2
} from 'lucide-react'

interface Job {
  id: string
  title: string
  description: string
  requirements: string[]
  benefits: string[]
  salary: string
  location: string
  workType: string
  experienceLevel: string
  createdAt: string
  company: {
    id: string
    name: string
    logo?: string
    description?: string
    size?: string
    industry?: string
  }
  _count?: {
    applications: number
  }
}

export default function JobDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const [job, setJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [hasApplied, setHasApplied] = useState(false)
  const [isSaved, setIsSaved] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchJob()
      if (session?.user) {
        checkApplicationStatus()
        checkSavedStatus()
      }
    }
  }, [params.id, session])

  const fetchJob = async () => {
    try {
      const response = await fetch(`/api/jobs/${params.id}/public`)
      if (response.ok) {
        const data = await response.json()
        setJob(data)
      } else {
        toast.error('Vaga não encontrada')
        router.push('/jobs')
      }
    } catch (error) {
      console.error('Erro ao buscar vaga:', error)
      toast.error('Erro ao carregar vaga')
    } finally {
      setLoading(false)
    }
  }

  const checkApplicationStatus = async () => {
    try {
      const response = await fetch(`/api/applications/check/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setHasApplied(data.hasApplied)
      }
    } catch (error) {
      console.error('Erro ao verificar candidatura:', error)
    }
  }

  const checkSavedStatus = async () => {
    try {
      const response = await fetch(`/api/candidate/saved-jobs/check/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setIsSaved(data.isSaved)
      }
    } catch (error) {
      console.error('Erro ao verificar vaga salva:', error)
    }
  }

  const handleApply = async () => {
    if (!session?.user) {
      toast.error('Faça login para se candidatar')
      router.push('/auth/signin')
      return
    }

    if (session.user.role !== 'CANDIDATE') {
      toast.error('Apenas candidatos podem se candidatar a vagas')
      return
    }

    setApplying(true)
    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId: params.id,
        }),
      })

      if (response.ok) {
        setHasApplied(true)
        toast.success('Candidatura enviada com sucesso!')
      } else {
        const error = await response.json()
        toast.error(error.message || 'Erro ao enviar candidatura')
      }
    } catch (error) {
      console.error('Erro ao se candidatar:', error)
      toast.error('Erro ao enviar candidatura')
    } finally {
      setApplying(false)
    }
  }

  const handleSaveJob = async () => {
    if (!session?.user) {
      toast.error('Faça login para salvar vagas')
      return
    }

    try {
      const response = await fetch('/api/candidate/saved-jobs', {
        method: isSaved ? 'DELETE' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId: params.id,
        }),
      })

      if (response.ok) {
        setIsSaved(!isSaved)
        toast.success(isSaved ? 'Vaga removida dos salvos' : 'Vaga salva com sucesso!')
      } else {
        toast.error('Erro ao salvar vaga')
      }
    } catch (error) {
      console.error('Erro ao salvar vaga:', error)
      toast.error('Erro ao salvar vaga')
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: job?.title,
          text: `Confira esta vaga: ${job?.title} na ${job?.company.name}`,
          url: window.location.href,
        })
      } catch (error) {
        console.log('Erro ao compartilhar:', error)
      }
    } else {
      // Fallback para copiar URL
      navigator.clipboard.writeText(window.location.href)
      toast.success('Link copiado para a área de transferência!')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded mb-4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Vaga não encontrada</h1>
        <Button onClick={() => router.push('/jobs')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar para vagas
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>

        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-start gap-4 mb-4">
              {job.company.logo && (
                <img
                  src={job.company.logo}
                  alt={job.company.name}
                  className="w-16 h-16 rounded-lg object-cover"
                />
              )}
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2">{job.title}</h1>
                <div className="flex items-center gap-2 text-lg text-gray-600 mb-2">
                  <Building2 className="w-5 h-5" />
                  {job.company.name}
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {job.location}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {job.workType}
                  </div>
                  <div className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4" />
                    {job.salary}
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    Publicada em {formatDate(job.createdAt)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3 lg:w-64">
            {session?.user?.role === 'CANDIDATE' && (
              <Button
                onClick={handleApply}
                disabled={applying || hasApplied}
                className="w-full"
                size="lg"
              >
                <Send className="w-4 h-4 mr-2" />
                {applying ? 'Enviando...' : hasApplied ? 'Já Candidatado' : 'Candidatar-se'}
              </Button>
            )}
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleSaveJob}
                className="flex-1"
              >
                <Heart className={`w-4 h-4 mr-2 ${isSaved ? 'fill-red-500 text-red-500' : ''}`} />
                {isSaved ? 'Salva' : 'Salvar'}
              </Button>
              <Button
                variant="outline"
                onClick={handleShare}
                className="flex-1"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Compartilhar
              </Button>
            </div>

            {job._count && (
              <div className="text-center text-sm text-gray-500">
                <Users className="w-4 h-4 inline mr-1" />
                {job._count.applications} candidatos
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Descrição da Vaga</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose max-w-none">
                <p className="whitespace-pre-wrap">{job.description}</p>
              </div>
            </CardContent>
          </Card>

          {/* Requirements */}
          {job.requirements && job.requirements.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Requisitos</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {job.requirements.map((requirement, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                      <span>{requirement}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Benefits */}
          {job.benefits && job.benefits.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Benefícios</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {job.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Job Info */}
          <Card>
            <CardHeader>
              <CardTitle>Informações da Vaga</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Nível de Experiência</label>
                <p className="font-medium">{job.experienceLevel}</p>
              </div>
              <Separator />
              <div>
                <label className="text-sm font-medium text-gray-500">Tipo de Trabalho</label>
                <p className="font-medium">{job.workType}</p>
              </div>
              <Separator />
              <div>
                <label className="text-sm font-medium text-gray-500">Localização</label>
                <p className="font-medium">{job.location}</p>
              </div>
              <Separator />
              <div>
                <label className="text-sm font-medium text-gray-500">Salário</label>
                <p className="font-medium">{job.salary}</p>
              </div>
            </CardContent>
          </Card>

          {/* Company Info */}
          <Card>
            <CardHeader>
              <CardTitle>Sobre a Empresa</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                {job.company.logo && (
                  <img
                    src={job.company.logo}
                    alt={job.company.name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                )}
                <div>
                  <h3 className="font-semibold">{job.company.name}</h3>
                  {job.company.industry && (
                    <p className="text-sm text-gray-500">{job.company.industry}</p>
                  )}
                </div>
              </div>
              
              {job.company.description && (
                <>
                  <Separator />
                  <p className="text-sm">{job.company.description}</p>
                </>
              )}
              
              {job.company.size && (
                <>
                  <Separator />
                  <div>
                    <label className="text-sm font-medium text-gray-500">Tamanho da Empresa</label>
                    <p className="font-medium">{job.company.size}</p>
                  </div>
                </>
              )}
              
              <Separator />
              <Button
                variant="outline"
                className="w-full"
                onClick={() => router.push(`/company/${job.company.id}`)}
              >
                Ver Perfil da Empresa
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}