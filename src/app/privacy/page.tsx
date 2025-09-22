import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, Mail, FileText, Users, Lock, Eye, Cookie, UserCheck } from 'lucide-react'
import Header from '@/components/layout/Header'

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-20 pb-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Shield className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Política de Privacidade
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Transparência total sobre como coletamos, usamos e protegemos seus dados no ZapPorto Empregos.
            </p>
            <div className="text-sm text-gray-500">
              Última atualização: Dezembro de 2024
            </div>
          </div>
        </div>
      </section>

      {/* Navigation */}
      <section className="pb-8">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Card className="mb-8">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">Navegação Rápida</h3>
                <div className="grid md:grid-cols-4 gap-4">
                  <a href="#coleta" className="text-blue-600 hover:text-blue-800 text-sm">
                    1. Coleta de Dados
                  </a>
                  <a href="#uso" className="text-blue-600 hover:text-blue-800 text-sm">
                    2. Uso dos Dados
                  </a>
                  <a href="#cookies" className="text-blue-600 hover:text-blue-800 text-sm">
                    3. Cookies
                  </a>
                  <a href="#direitos" className="text-blue-600 hover:text-blue-800 text-sm">
                    4. Seus Direitos
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto space-y-8">
            
            {/* Introdução */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <FileText className="h-6 w-6 text-blue-600" />
                  <CardTitle>Introdução</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="prose prose-gray max-w-none">
                <p className="text-gray-700 leading-relaxed">
                  O ZapPorto Empregos, criado por Alexandre de Cintra Martins, é uma plataforma dedicada a conectar 
                  talentos com oportunidades de trabalho em Porto Seguro, Bahia. Respeitamos sua privacidade e estamos 
                  comprometidos em proteger seus dados pessoais de acordo com a Lei Geral de Proteção de Dados (LGPD).
                </p>
                <p className="text-gray-700 leading-relaxed">
                  Esta política explica como coletamos, usamos, armazenamos e protegemos suas informações quando você 
                  utiliza nossa plataforma.
                </p>
              </CardContent>
            </Card>

            {/* Coleta de Dados */}
            <Card id="coleta">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Users className="h-6 w-6 text-green-600" />
                  <CardTitle>1. Quais Dados Coletamos</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Dados de Cadastro</h4>
                    <ul className="list-disc list-inside text-gray-700 space-y-1">
                      <li>Nome completo, email e senha</li>
                      <li>Telefone e endereço (candidatos)</li>
                      <li>CPF (candidatos) e CNPJ (empresas)</li>
                      <li>Informações profissionais e educacionais</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Dados de Uso</h4>
                    <ul className="list-disc list-inside text-gray-700 space-y-1">
                      <li>Candidaturas realizadas e vagas visualizadas</li>
                      <li>Mensagens trocadas na plataforma</li>
                      <li>Avaliações e comentários sobre empresas</li>
                      <li>Histórico de doações e badges conquistados</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Dados Técnicos</h4>
                    <ul className="list-disc list-inside text-gray-700 space-y-1">
                      <li>Endereço IP e informações do dispositivo</li>
                      <li>Dados de navegação e cookies</li>
                      <li>Logs de acesso e segurança</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Uso dos Dados */}
            <Card id="uso">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Eye className="h-6 w-6 text-purple-600" />
                  <CardTitle>2. Como Usamos Seus Dados</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2">Funcionalidades da Plataforma</h4>
                    <p className="text-blue-800 text-sm">
                      Conectar candidatos com vagas, facilitar comunicação entre empresas e talentos, 
                      processar candidaturas e gerenciar perfis profissionais.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-semibold text-green-900 mb-2">Comunicação</h4>
                    <p className="text-green-800 text-sm">
                      Enviar notificações sobre candidaturas, novas vagas, mensagens e atualizações 
                      importantes da plataforma.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <h4 className="font-semibold text-purple-900 mb-2">Melhorias e Analytics</h4>
                    <p className="text-purple-800 text-sm">
                      Analisar uso da plataforma para melhorar funcionalidades, gerar insights de mercado 
                      e personalizar recomendações de vagas.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-orange-50 rounded-lg">
                    <h4 className="font-semibold text-orange-900 mb-2">Segurança e Conformidade</h4>
                    <p className="text-orange-800 text-sm">
                      Prevenir fraudes, garantir segurança da plataforma e cumprir obrigações legais.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cookies */}
            <Card id="cookies">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Cookie className="h-6 w-6 text-amber-600" />
                  <CardTitle>3. Cookies e Tecnologias Similares</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-gray-700">
                    Utilizamos cookies para melhorar sua experiência na plataforma:
                  </p>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-semibold mb-2">Cookies Essenciais</h4>
                      <p className="text-sm text-gray-600">
                        Necessários para funcionamento básico, como autenticação e segurança.
                      </p>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-semibold mb-2">Cookies de Preferência</h4>
                      <p className="text-sm text-gray-600">
                        Lembram suas configurações e preferências na plataforma.
                      </p>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-semibold mb-2">Cookies Analíticos</h4>
                      <p className="text-sm text-gray-600">
                        Ajudam a entender como você usa a plataforma para melhorias.
                      </p>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-semibold mb-2">Cookies de Marketing</h4>
                      <p className="text-sm text-gray-600">
                        Personalizam conteúdo e recomendações de vagas relevantes.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Direitos LGPD */}
            <Card id="direitos">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <UserCheck className="h-6 w-6 text-emerald-600" />
                  <CardTitle>4. Seus Direitos (LGPD)</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-gray-700 mb-4">
                    De acordo com a LGPD, você tem os seguintes direitos sobre seus dados:
                  </p>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                      <h4 className="font-semibold text-blue-900 mb-2">Acesso</h4>
                      <p className="text-blue-800 text-sm">
                        Confirmar se processamos seus dados e acessar suas informações.
                      </p>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                      <h4 className="font-semibold text-green-900 mb-2">Correção</h4>
                      <p className="text-green-800 text-sm">
                        Corrigir dados incompletos, inexatos ou desatualizados.
                      </p>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
                      <h4 className="font-semibold text-purple-900 mb-2">Exclusão</h4>
                      <p className="text-purple-800 text-sm">
                        Solicitar eliminação de dados desnecessários ou excessivos.
                      </p>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg">
                      <h4 className="font-semibold text-orange-900 mb-2">Portabilidade</h4>
                      <p className="text-orange-800 text-sm">
                        Receber seus dados em formato estruturado e legível.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Segurança */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Lock className="h-6 w-6 text-red-600" />
                  <CardTitle>5. Segurança dos Dados</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-gray-700">
                    Implementamos medidas técnicas e organizacionais para proteger seus dados:
                  </p>
                  
                  <ul className="list-disc list-inside text-gray-700 space-y-2">
                    <li>Criptografia de senhas e dados sensíveis</li>
                    <li>Conexões seguras (HTTPS) em toda a plataforma</li>
                    <li>Controle de acesso restrito aos dados</li>
                    <li>Monitoramento contínuo de segurança</li>
                    <li>Backups regulares e seguros</li>
                    <li>Treinamento da equipe em proteção de dados</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Contato */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Mail className="h-6 w-6 text-blue-600" />
                  <CardTitle>6. Contato e Dúvidas</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-gray-700">
                    Para exercer seus direitos, esclarecer dúvidas ou reportar problemas relacionados à privacidade:
                  </p>
                  
                  <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                    <div className="flex items-center gap-3 mb-3">
                      <Mail className="h-5 w-5 text-blue-600" />
                      <h4 className="font-semibold text-blue-900">Email de Contato</h4>
                    </div>
                    <p className="text-blue-800 font-medium text-lg">
                      contato.zapporto@gmail.com
                    </p>
                    <p className="text-blue-700 text-sm mt-2">
                      Responderemos sua solicitação em até 15 dias úteis.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <h4 className="font-semibold text-yellow-900 mb-2">Autoridade Nacional de Proteção de Dados (ANPD)</h4>
                    <p className="text-yellow-800 text-sm">
                      Você também pode entrar em contato com a ANPD para questões sobre proteção de dados: 
                      <a href="https://www.gov.br/anpd" className="text-yellow-900 underline">www.gov.br/anpd</a>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Alterações */}
            <Card>
              <CardHeader>
                <CardTitle>7. Alterações nesta Política</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-4">
                  Esta política pode ser atualizada periodicamente. Notificaremos sobre mudanças significativas 
                  através da plataforma e por email.
                </p>
                <p className="text-sm text-gray-500">
                  Recomendamos revisar esta página regularmente para se manter informado sobre nossas práticas de privacidade.
                </p>
              </CardContent>
            </Card>

            {/* CTA */}
            <div className="text-center pt-8">
              <Link href="/">
                <Button size="lg" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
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