'use client'

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DonationBadge, getDonationTier } from '@/components/ui/donation-badge'
import { UserProfileHeader, UserComment } from '@/components/profile/user-profile-header'
import { Button } from '@/components/ui/button'
import { ArrowRight, CheckCircle, CreditCard, Zap } from 'lucide-react'
import Header from '@/components/layout/Header'

export default function DemoBadgesPage() {
  // Usuários de exemplo
  const exampleUsers = [
    {
      id: '1',
      name: 'Maria Silva',
      email: 'maria@email.com',
      avatar: null,
      role: 'CANDIDATE' as const,
      donationAmount: 25,
      tier: getDonationTier(25)
    },
    {
      id: '2', 
      name: 'João Santos',
      email: 'joao@empresa.com',
      avatar: null,
      role: 'COMPANY' as const,
      donationAmount: 75,
      tier: getDonationTier(75)
    },
    {
      id: '3',
      name: 'Ana Costa',
      email: 'ana@email.com', 
      avatar: null,
      role: 'CANDIDATE' as const,
      donationAmount: 100,
      tier: getDonationTier(100)
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="container mx-auto px-4 py-8 pt-24">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Como Funcionam os Badges de Doação
            </h1>
            <p className="text-xl text-gray-600">
              Sistema automático de reconhecimento para apoiadores da plataforma
            </p>
          </div>

          {/* Fluxo Automático */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-blue-600" />
                Fluxo Automático
              </CardTitle>
              <CardDescription>
                Como o sistema detecta e atribui badges automaticamente
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CreditCard className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold mb-2">1. Doação</h3>
                  <p className="text-sm text-gray-600">Usuário faz doação via Stripe</p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold mb-2">2. Processamento</h3>
                  <p className="text-sm text-gray-600">Sistema detecta pagamento aprovado</p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Zap className="h-6 w-6 text-purple-600" />
                  </div>
                  <h3 className="font-semibold mb-2">3. Cálculo</h3>
                  <p className="text-sm text-gray-600">Define tier baseado no valor</p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <ArrowRight className="h-6 w-6 text-yellow-600" />
                  </div>
                  <h3 className="font-semibold mb-2">4. Badge</h3>
                  <p className="text-sm text-gray-600">Aparece automaticamente no perfil</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tipos de Badges */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Tipos de Badges</CardTitle>
              <CardDescription>
                Diferentes níveis de reconhecimento baseados no valor da doação
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center p-4 border rounded-lg">
                  <DonationBadge tier="SUPPORTER" className="mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Apoiador</h3>
                  <p className="text-sm text-gray-600 mb-2">R$ 10 - R$ 39</p>
                  <p className="text-xs text-gray-500">Badge verde especial no perfil</p>
                </div>
                
                <div className="text-center p-4 border rounded-lg">
                  <DonationBadge tier="CONTRIBUTOR" className="mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Contribuidor</h3>
                  <p className="text-sm text-gray-600 mb-2">R$ 40 - R$ 99</p>
                  <p className="text-xs text-gray-500">Badge azul diferenciado</p>
                </div>
                
                <div className="text-center p-4 border rounded-lg">
                  <DonationBadge tier="SPONSOR" className="mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Patrocinador</h3>
                  <p className="text-sm text-gray-600 mb-2">R$ 100</p>
                  <p className="text-xs text-gray-500">Badge dourado premium + nome na página Sobre</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Exemplos Visuais */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Como Aparecem nos Perfis</CardTitle>
              <CardDescription>
                Exemplos reais de como os badges são exibidos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {exampleUsers.map((user) => (
                <div key={user.id}>
                  <div className="mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      Doação: R$ {user.donationAmount} → Badge: {user.tier || 'Nenhum'}
                    </span>
                  </div>
                  <UserProfileHeader 
                    user={user} 
                    showDonationBadge={true}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Exemplo em Comentários */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Badges em Comentários</CardTitle>
              <CardDescription>
                Como aparecem em avaliações e comentários
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <UserComment 
                  user={{ id: '1', name: 'Maria Silva', avatar: null }}
                  comment="Excelente empresa para trabalhar! Ambiente muito acolhedor e oportunidades de crescimento."
                  date={new Date()}
                />
                <UserComment 
                  user={{ id: '2', name: 'João Santos', avatar: null }}
                  comment="Candidato muito qualificado, recomendo para outras empresas da região."
                  date={new Date()}
                />
              </div>
            </CardContent>
          </Card>

          {/* Implementação Técnica */}
          <Card>
            <CardHeader>
              <CardTitle>Implementação Técnica</CardTitle>
              <CardDescription>
                Como funciona por trás dos panos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold mb-2">1. Webhook do Stripe</h4>
                  <p className="text-sm text-gray-600">
                    Quando uma doação é aprovada, o Stripe envia um webhook para <code>/api/stripe/webhook</code>
                  </p>
                </div>
                
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold mb-2">2. Cálculo Automático</h4>
                  <p className="text-sm text-gray-600">
                    Sistema calcula o tier baseado no valor: R$ 10-39 = Apoiador, R$ 40-99 = Contribuidor, R$ 100 = Patrocinador
                  </p>
                </div>
                
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold mb-2">3. Atualização do Banco</h4>
                  <p className="text-sm text-gray-600">
                    Campo <code>tier</code> na tabela <code>donations</code> é atualizado automaticamente
                  </p>
                </div>
                
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold mb-2">4. Exibição Dinâmica</h4>
                  <p className="text-sm text-gray-600">
                    Componente <code>DonationBadge</code> busca o tier via API <code>/api/users/[id]/donation-tier</code>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}