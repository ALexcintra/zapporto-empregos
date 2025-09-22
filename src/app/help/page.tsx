'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  HelpCircle, 
  Search, 
  Users, 
  Building2, 
  Mail, 
  Phone, 
  MessageSquare, 
  FileText, 
  Star, 
  Heart, 
  Shield, 
  Zap,
  ChevronRight,
  BookOpen,
  Settings,
  CreditCard
} from 'lucide-react'
import Header from '@/components/layout/Header'

export default function HelpCenterPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('candidates')

  const candidateFaqs = [
    {
      question: "Como criar meu perfil de candidato?",
      answer: "Para criar seu perfil, clique em 'Cadastrar-se' na página inicial, escolha 'Candidato', preencha seus dados pessoais, adicione sua experiência profissional, educação e habilidades. Quanto mais completo seu perfil, maiores as chances de ser encontrado pelas empresas."
    },
    {
      question: "Como candidatar-se a uma vaga?",
      answer: "Navegue pelas vagas disponíveis, clique na vaga de interesse, leia a descrição completa e clique em 'Candidatar-se'. Você pode adicionar uma mensagem personalizada para a empresa. Acompanhe suas candidaturas na seção 'Minhas Candidaturas'."
    },
    {
      question: "Como funciona o sistema de badges?",
      answer: "Os badges são conquistas que você ganha ao usar a plataforma: completar perfil, receber avaliações positivas, fazer doações, etc. Eles aumentam sua credibilidade e visibilidade para as empresas."
    },
    {
      question: "Posso avaliar empresas?",
      answer: "Sim! Após uma entrevista ou experiência com uma empresa, você pode deixar uma avaliação anônima para ajudar outros candidatos. Acesse o perfil da empresa e clique em 'Avaliar Empresa'."
    },
    {
      question: "Como funciona o sistema de doações?",
      answer: "Você pode apoiar a plataforma fazendo doações voluntárias. Doadores recebem badges especiais e ajudam a manter o ZapPorto gratuito para todos. Acesse 'Apoiar Projeto' no menu."
    },
    {
      question: "Não estou recebendo notificações de vagas",
      answer: "Verifique suas configurações de notificação no perfil, confirme se seu email está verificado e se as vagas correspondem ao seu perfil. Você também pode ativar notificações por WhatsApp."
    }
  ]

  const companyFaqs = [
    {
      question: "Como cadastrar minha empresa?",
      answer: "Clique em 'Cadastrar Empresa' na página inicial, preencha os dados da empresa (CNPJ, razão social, endereço), adicione descrição, fotos e informações sobre cultura organizacional. Aguarde a verificação que ocorre em até 24 horas."
    },
    {
      question: "Como publicar uma vaga?",
      answer: "No painel da empresa, clique em 'Nova Vaga', preencha título, descrição, requisitos, salário (opcional), benefícios e localização. Você pode definir se a vaga é presencial, remota ou híbrida."
    },
    {
      question: "Como gerenciar candidaturas?",
      answer: "Acesse 'Candidaturas' no painel da empresa. Você pode visualizar perfis completos, filtrar por critérios, enviar mensagens aos candidatos e marcar status (em análise, entrevista agendada, aprovado, etc.)."
    },
    {
      question: "Posso enviar mensagens para candidatos?",
      answer: "Sim! Você pode enviar mensagens diretas para candidatos que se candidataram às suas vagas ou para talentos que encontrou na busca. Use o sistema de mensagens interno da plataforma."
    },
    {
      question: "Como funciona a verificação da empresa?",
      answer: "Verificamos CNPJ, dados da empresa e autenticidade. Empresas verificadas recebem um selo especial que aumenta a confiança dos candidatos. O processo leva até 24 horas."
    },
    {
      question: "Posso editar vagas já publicadas?",
      answer: "Sim! Acesse 'Minhas Vagas' no painel, clique na vaga desejada e em 'Editar'. Você pode atualizar informações, pausar ou encerrar a vaga a qualquer momento."
    }
  ]

  const guides = {
    candidates: [
      {
        title: "Criando um Perfil Atrativo",
        description: "Dicas para destacar suas qualificações",
        icon: <Star className="h-5 w-5" />,
        steps: [
          "Adicione uma foto profissional",
          "Escreva um resumo objetivo e impactante",
          "Liste experiências com resultados quantificados",
          "Inclua habilidades técnicas e comportamentais",
          "Mantenha informações sempre atualizadas"
        ]
      },
      {
        title: "Estratégias de Candidatura",
        description: "Como se destacar nas candidaturas",
        icon: <Zap className="h-5 w-5" />,
        steps: [
          "Leia completamente a descrição da vaga",
          "Personalize sua mensagem para cada empresa",
          "Destaque experiências relevantes",
          "Demonstre conhecimento sobre a empresa",
          "Seja proativo no acompanhamento"
        ]
      }
    ],
    companies: [
      {
        title: "Criando Vagas Eficazes",
        description: "Como atrair os melhores candidatos",
        icon: <FileText className="h-5 w-5" />,
        steps: [
          "Escreva títulos claros e específicos",
          "Detalhe responsabilidades e requisitos",
          "Inclua informações sobre benefícios",
          "Seja transparente sobre salário",
          "Destaque a cultura da empresa"
        ]
      },
      {
        title: "Gerenciando Candidatos",
        description: "Melhores práticas de recrutamento",
        icon: <Users className="h-5 w-5" />,
        steps: [
          "Responda rapidamente às candidaturas",
          "Use filtros para organizar candidatos",
          "Mantenha comunicação transparente",
          "Forneça feedback construtivo",
          "Atualize status das candidaturas"
        ]
      }
    ]
  }

  const filteredFaqs = (activeTab === 'candidates' ? candidateFaqs : companyFaqs)
    .filter(faq => 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-20 pb-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <HelpCircle className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Central de Ajuda
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Encontre respostas, guias e suporte para aproveitar ao máximo o ZapPorto Empregos.
            </p>
            
            {/* Search */}
            <div className="max-w-md mx-auto relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                placeholder="Buscar ajuda..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 py-3 text-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="pb-12">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <Mail className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Contato Direto</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Fale conosco diretamente
                  </p>
                  <p className="text-blue-600 font-medium">
                    contato.zapporto@gmail.com
                  </p>
                </CardContent>
              </Card>
              
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <MessageSquare className="h-12 w-12 text-green-600 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Chat de Suporte</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Suporte em tempo real
                  </p>
                  <Button variant="outline" size="sm">
                    Iniciar Chat
                  </Button>
                </CardContent>
              </Card>
              
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <BookOpen className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Guias Completos</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Tutoriais passo a passo
                  </p>
                  <Button variant="outline" size="sm">
                    Ver Guias
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <Tabs defaultValue={activeTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8">
                <TabsTrigger value="candidates" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Para Candidatos
                </TabsTrigger>
                <TabsTrigger value="companies" className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Para Empresas
                </TabsTrigger>
              </TabsList>

              <TabsContent value="candidates" className="space-y-8">
                {/* Guides for Candidates */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Guias para Candidatos</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    {guides.candidates.map((guide, index) => (
                      <Card key={index} className="hover:shadow-lg transition-shadow">
                        <CardHeader>
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                              {guide.icon}
                            </div>
                            <div>
                              <CardTitle className="text-lg">{guide.title}</CardTitle>
                              <CardDescription>{guide.description}</CardDescription>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {guide.steps.map((step, stepIndex) => (
                              <li key={stepIndex} className="flex items-start gap-2 text-sm">
                                <ChevronRight className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                <span className="text-gray-700">{step}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* FAQ for Candidates */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Perguntas Frequentes - Candidatos</h2>
                  <Card>
                    <CardContent className="p-6">
                      <Accordion type="single" collapsible className="w-full">
                        {filteredFaqs.map((faq, index) => (
                          <AccordionItem key={index} value={`item-${index}`}>
                            <AccordionTrigger className="text-left">
                              {faq.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-gray-700 leading-relaxed">
                              {faq.answer}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="companies" className="space-y-8">
                {/* Guides for Companies */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Guias para Empresas</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    {guides.companies.map((guide, index) => (
                      <Card key={index} className="hover:shadow-lg transition-shadow">
                        <CardHeader>
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-100 rounded-lg text-green-600">
                              {guide.icon}
                            </div>
                            <div>
                              <CardTitle className="text-lg">{guide.title}</CardTitle>
                              <CardDescription>{guide.description}</CardDescription>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {guide.steps.map((step, stepIndex) => (
                              <li key={stepIndex} className="flex items-start gap-2 text-sm">
                                <ChevronRight className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                                <span className="text-gray-700">{step}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* FAQ for Companies */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Perguntas Frequentes - Empresas</h2>
                  <Card>
                    <CardContent className="p-6">
                      <Accordion type="single" collapsible className="w-full">
                        {filteredFaqs.map((faq, index) => (
                          <AccordionItem key={index} value={`item-${index}`}>
                            <AccordionTrigger className="text-left">
                              {faq.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-gray-700 leading-relaxed">
                              {faq.answer}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>

            {/* Troubleshooting */}
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Problemas Comuns</h2>
              <div className="grid md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Shield className="h-6 w-6 text-red-600" />
                      <CardTitle className="text-lg">Problemas de Login</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-sm text-gray-700 space-y-2">
                      <li>• Verifique email e senha</li>
                      <li>• Use "Esqueci minha senha"</li>
                      <li>• Limpe cache do navegador</li>
                      <li>• Tente outro navegador</li>
                    </ul>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Settings className="h-6 w-6 text-blue-600" />
                      <CardTitle className="text-lg">Problemas Técnicos</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-sm text-gray-700 space-y-2">
                      <li>• Atualize a página</li>
                      <li>• Verifique sua conexão</li>
                      <li>• Desative bloqueadores</li>
                      <li>• Use versão atualizada</li>
                    </ul>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <CreditCard className="h-6 w-6 text-green-600" />
                      <CardTitle className="text-lg">Problemas de Pagamento</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-sm text-gray-700 space-y-2">
                      <li>• Verifique dados do cartão</li>
                      <li>• Confirme limite disponível</li>
                      <li>• Tente outro método</li>
                      <li>• Entre em contato conosco</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Contact Form */}
            <div className="mt-12">
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">Ainda precisa de ajuda?</CardTitle>
                  <CardDescription>
                    Nossa equipe está pronta para ajudar você. Entre em contato conosco!
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-8">
                    <div>
                      <h4 className="font-semibold mb-4">Informações de Contato</h4>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <Mail className="h-5 w-5 text-blue-600" />
                          <div>
                            <p className="font-medium">Email</p>
                            <p className="text-blue-600">contato.zapporto@gmail.com</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <MessageSquare className="h-5 w-5 text-green-600" />
                          <div>
                            <p className="font-medium">Chat Online</p>
                            <p className="text-gray-600">Segunda a Sexta, 8h às 18h</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <Heart className="h-5 w-5 text-red-600" />
                          <div>
                            <p className="font-medium">Suporte Premium</p>
                            <p className="text-gray-600">Para doadores da plataforma</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-4">Tempo de Resposta</h4>
                      <div className="space-y-3">
                        <div className="p-3 bg-green-50 rounded-lg">
                          <p className="font-medium text-green-900">Questões Urgentes</p>
                          <p className="text-green-700 text-sm">Até 2 horas</p>
                        </div>
                        
                        <div className="p-3 bg-blue-50 rounded-lg">
                          <p className="font-medium text-blue-900">Dúvidas Gerais</p>
                          <p className="text-blue-700 text-sm">Até 24 horas</p>
                        </div>
                        
                        <div className="p-3 bg-purple-50 rounded-lg">
                          <p className="font-medium text-purple-900">Sugestões</p>
                          <p className="text-purple-700 text-sm">Até 48 horas</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-8 text-center">
                    <Button size="lg" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                      <Mail className="h-4 w-4 mr-2" />
                      Enviar Email
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Back to Home */}
            <div className="text-center pt-8">
              <Link href="/">
                <Button variant="outline" size="lg">
                  Voltar à Página Principal
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}