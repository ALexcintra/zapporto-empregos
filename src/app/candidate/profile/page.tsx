'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import {
  User,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Briefcase,
  GraduationCap,
  FileText,
  Upload,
  Edit,
  Save,
  X,
  Plus,
  Trash2,
  Star
} from 'lucide-react'

interface PersonalInfo {
  name: string
  email: string
  phone: string
  cpf: string
  birthDate: string
  address: string
  city: string
  state: string
  zipCode: string
  bio: string
}

interface Experience {
  id: string
  company: string
  position: string
  startDate: string
  endDate: string
  current: boolean
  description: string
}

interface Education {
  id: string
  institution: string
  degree: string
  field: string
  startDate: string
  endDate: string
  current: boolean
}

interface Skill {
  id: string
  name: string
  level: number
}

export default function CandidateProfile() {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(false)
  const [profileCompleteness, setProfileCompleteness] = useState(65)
  
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    name: session?.user?.name || '',
    email: session?.user?.email || '',
    phone: '',
    cpf: '',
    birthDate: '',
    address: '',
    city: 'Porto Seguro',
    state: 'BA',
    zipCode: '',
    bio: ''
  })

  const [experiences, setExperiences] = useState<Experience[]>([
    {
      id: '1',
      company: 'TechCorp Solutions',
      position: 'Desenvolvedor Frontend',
      startDate: '2022-01',
      endDate: '',
      current: true,
      description: 'Desenvolvimento de aplicações web com React e TypeScript'
    }
  ])

  const [education, setEducation] = useState<Education[]>([
    {
      id: '1',
      institution: 'Universidade Federal da Bahia',
      degree: 'Bacharelado',
      field: 'Ciência da Computação',
      startDate: '2018-03',
      endDate: '2022-12',
      current: false
    }
  ])

  const [skills, setSkills] = useState<Skill[]>([
    { id: '1', name: 'React', level: 4 },
    { id: '2', name: 'TypeScript', level: 4 },
    { id: '3', name: 'Node.js', level: 3 },
    { id: '4', name: 'Python', level: 3 }
  ])

  const [resume, setResume] = useState<File | null>(null)
  const [resumeUrl, setResumeUrl] = useState<string>('')

  const handlePersonalInfoChange = (field: keyof PersonalInfo, value: string) => {
    setPersonalInfo(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      // Simular salvamento
      await new Promise(resolve => setTimeout(resolve, 1000))
      setEditing(false)
      // Aqui você faria a chamada real para a API
    } catch (error) {
      console.error('Erro ao salvar:', error)
    } finally {
      setLoading(false)
    }
  }

  const addExperience = () => {
    const newExp: Experience = {
      id: Date.now().toString(),
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      current: false,
      description: ''
    }
    setExperiences([...experiences, newExp])
  }

  const removeExperience = (id: string) => {
    setExperiences(experiences.filter(exp => exp.id !== id))
  }

  const addEducation = () => {
    const newEdu: Education = {
      id: Date.now().toString(),
      institution: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
      current: false
    }
    setEducation([...education, newEdu])
  }

  const removeEducation = (id: string) => {
    setEducation(education.filter(edu => edu.id !== id))
  }

  const addSkill = () => {
    const skillName = prompt('Nome da habilidade:')
    if (skillName) {
      const newSkill: Skill = {
        id: Date.now().toString(),
        name: skillName,
        level: 3
      }
      setSkills([...skills, newSkill])
    }
  }

  const removeSkill = (id: string) => {
    setSkills(skills.filter(skill => skill.id !== id))
  }

  const handleResumeUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setResume(file)
      // Aqui você faria o upload real do arquivo
      setResumeUrl(URL.createObjectURL(file))
    }
  }

  const getSkillLevelText = (level: number) => {
    const levels = ['Iniciante', 'Básico', 'Intermediário', 'Avançado', 'Especialista']
    return levels[level - 1] || 'Básico'
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Meu Perfil</h1>
          <p className="text-gray-600 mt-1">Gerencie suas informações profissionais</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-sm text-gray-600">Completude do perfil</p>
            <div className="flex items-center space-x-2 mt-1">
              <Progress value={profileCompleteness} className="w-24" />
              <span className="text-sm font-medium">{profileCompleteness}%</span>
            </div>
          </div>
          {!editing ? (
            <Button onClick={() => setEditing(true)}>
              <Edit className="h-4 w-4 mr-2" />
              Editar Perfil
            </Button>
          ) : (
            <div className="flex space-x-2">
              <Button variant="outline" onClick={() => setEditing(false)}>
                <X className="h-4 w-4 mr-2" />
                Cancelar
              </Button>
              <Button onClick={handleSave} disabled={loading}>
                <Save className="h-4 w-4 mr-2" />
                {loading ? 'Salvando...' : 'Salvar'}
              </Button>
            </div>
          )}
        </div>
      </div>

      <Tabs defaultValue="personal" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="personal">Dados Pessoais</TabsTrigger>
          <TabsTrigger value="professional">Experiência</TabsTrigger>
          <TabsTrigger value="education">Educação</TabsTrigger>
          <TabsTrigger value="skills">Habilidades</TabsTrigger>
        </TabsList>

        {/* Dados Pessoais */}
        <TabsContent value="personal">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="h-5 w-5 mr-2" />
                Informações Pessoais
              </CardTitle>
              <CardDescription>
                Mantenha suas informações atualizadas para que as empresas possam entrar em contato
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar */}
              <div className="flex items-center space-x-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={session?.user?.image || ''} />
                  <AvatarFallback className="bg-blue-600 text-white text-xl">
                    {personalInfo.name.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                {editing && (
                  <Button variant="outline" size="sm">
                    <Upload className="h-4 w-4 mr-2" />
                    Alterar Foto
                  </Button>
                )}
              </div>

              {/* Formulário */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome Completo</Label>
                  <Input
                    id="name"
                    value={personalInfo.name}
                    onChange={(e) => handlePersonalInfoChange('name', e.target.value)}
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={personalInfo.email}
                    onChange={(e) => handlePersonalInfoChange('email', e.target.value)}
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <Input
                    id="phone"
                    value={personalInfo.phone}
                    onChange={(e) => handlePersonalInfoChange('phone', e.target.value)}
                    disabled={!editing}
                    placeholder="(73) 99999-9999"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cpf">CPF</Label>
                  <Input
                    id="cpf"
                    value={personalInfo.cpf}
                    onChange={(e) => handlePersonalInfoChange('cpf', e.target.value)}
                    disabled={!editing}
                    placeholder="000.000.000-00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="birthDate">Data de Nascimento</Label>
                  <Input
                    id="birthDate"
                    type="date"
                    value={personalInfo.birthDate}
                    onChange={(e) => handlePersonalInfoChange('birthDate', e.target.value)}
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zipCode">CEP</Label>
                  <Input
                    id="zipCode"
                    value={personalInfo.zipCode}
                    onChange={(e) => handlePersonalInfoChange('zipCode', e.target.value)}
                    disabled={!editing}
                    placeholder="45810-000"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Endereço</Label>
                  <Input
                    id="address"
                    value={personalInfo.address}
                    onChange={(e) => handlePersonalInfoChange('address', e.target.value)}
                    disabled={!editing}
                    placeholder="Rua, número, bairro"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">Cidade</Label>
                  <Input
                    id="city"
                    value={personalInfo.city}
                    onChange={(e) => handlePersonalInfoChange('city', e.target.value)}
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">Estado</Label>
                  <Input
                    id="state"
                    value={personalInfo.state}
                    onChange={(e) => handlePersonalInfoChange('state', e.target.value)}
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="bio">Sobre Mim</Label>
                  <Textarea
                    id="bio"
                    value={personalInfo.bio}
                    onChange={(e) => handlePersonalInfoChange('bio', e.target.value)}
                    disabled={!editing}
                    placeholder="Conte um pouco sobre você, suas paixões e objetivos profissionais..."
                    rows={4}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Experiência Profissional */}
        <TabsContent value="professional">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center">
                    <Briefcase className="h-5 w-5 mr-2" />
                    Experiência Profissional
                  </CardTitle>
                  <CardDescription>
                    Adicione suas experiências de trabalho mais relevantes
                  </CardDescription>
                </div>
                {editing && (
                  <Button onClick={addExperience} size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {experiences.map((exp, index) => (
                <div key={exp.id} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Experiência {index + 1}</h4>
                    {editing && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeExperience(exp.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Empresa</Label>
                      <Input
                        value={exp.company}
                        disabled={!editing}
                        placeholder="Nome da empresa"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Cargo</Label>
                      <Input
                        value={exp.position}
                        disabled={!editing}
                        placeholder="Seu cargo"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Data de Início</Label>
                      <Input
                        type="month"
                        value={exp.startDate}
                        disabled={!editing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Data de Fim</Label>
                      <Input
                        type="month"
                        value={exp.endDate}
                        disabled={!editing || exp.current}
                        placeholder={exp.current ? 'Atual' : ''}
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Descrição</Label>
                      <Textarea
                        value={exp.description}
                        disabled={!editing}
                        placeholder="Descreva suas principais responsabilidades e conquistas..."
                        rows={3}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Educação */}
        <TabsContent value="education">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center">
                    <GraduationCap className="h-5 w-5 mr-2" />
                    Educação
                  </CardTitle>
                  <CardDescription>
                    Adicione sua formação acadêmica e cursos relevantes
                  </CardDescription>
                </div>
                {editing && (
                  <Button onClick={addEducation} size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {education.map((edu, index) => (
                <div key={edu.id} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Formação {index + 1}</h4>
                    {editing && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeEducation(edu.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Instituição</Label>
                      <Input
                        value={edu.institution}
                        disabled={!editing}
                        placeholder="Nome da instituição"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Grau</Label>
                      <Input
                        value={edu.degree}
                        disabled={!editing}
                        placeholder="Bacharelado, Mestrado, etc."
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Área de Estudo</Label>
                      <Input
                        value={edu.field}
                        disabled={!editing}
                        placeholder="Ciência da Computação, Administração, etc."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Data de Início</Label>
                      <Input
                        type="month"
                        value={edu.startDate}
                        disabled={!editing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Data de Conclusão</Label>
                      <Input
                        type="month"
                        value={edu.endDate}
                        disabled={!editing || edu.current}
                        placeholder={edu.current ? 'Em andamento' : ''}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Habilidades */}
        <TabsContent value="skills">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Habilidades */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Habilidades Técnicas</CardTitle>
                    <CardDescription>
                      Avalie seu nível de conhecimento em cada habilidade
                    </CardDescription>
                  </div>
                  {editing && (
                    <Button onClick={addSkill} size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Adicionar
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {skills.map((skill) => (
                  <div key={skill.id} className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium">{skill.name}</span>
                        <span className="text-sm text-gray-500">
                          {getSkillLevelText(skill.level)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        {[1, 2, 3, 4, 5].map((level) => (
                          <Star
                            key={level}
                            className={`h-4 w-4 ${
                              level <= skill.level
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {editing && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSkill(skill.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Currículo */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  Currículo
                </CardTitle>
                <CardDescription>
                  Faça upload do seu currículo em PDF
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {resumeUrl ? (
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <FileText className="h-8 w-8 text-red-600" />
                        <div>
                          <p className="font-medium">Currículo.pdf</p>
                          <p className="text-sm text-gray-500">Enviado com sucesso</p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          Visualizar
                        </Button>
                        {editing && (
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-2">Nenhum currículo enviado</p>
                    {editing && (
                      <div>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={handleResumeUpload}
                          className="hidden"
                          id="resume-upload"
                        />
                        <Button
                          variant="outline"
                          onClick={() => document.getElementById('resume-upload')?.click()}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Enviar Currículo
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}