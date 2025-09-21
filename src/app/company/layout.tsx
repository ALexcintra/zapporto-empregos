'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import { Building2, LayoutDashboard, Briefcase, Users, MessageSquare, BarChart3, Settings, LogOut, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const navigation = [
  { name: 'Dashboard', href: '/company/dashboard', icon: LayoutDashboard },
  { name: 'Vagas', href: '/company/jobs', icon: Briefcase },
  { name: 'Candidatos', href: '/company/candidates', icon: Users },
  { name: 'Mensagens', href: '/company/messages', icon: MessageSquare },
  { name: 'Análises', href: '/company/analytics', icon: BarChart3 },
  { name: 'Configurações', href: '/company/settings', icon: Settings },
]

interface CompanyLayoutProps {
  children: React.ReactNode
}

export default function CompanyLayout({ children }: CompanyLayoutProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { data: session, status } = useSession()

  // Verificação de autenticação e autorização
  useEffect(() => {
    if (status === 'loading') return // Ainda carregando
    
    if (status === 'unauthenticated') {
      // Usuário não autenticado - redirecionar para login
      router.push('/auth/login')
      return
    }
    
    if (session?.user?.role !== 'COMPANY') {
      // Usuário autenticado mas não é empresa - redirecionar para home
      router.push('/')
      return
    }
  }, [session, status, router])

  // Mostrar loading enquanto verifica autenticação
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <p className="text-slate-600">Verificando autenticação...</p>
        </div>
      </div>
    )
  }

  // Não renderizar nada se não estiver autenticado ou não for empresa
  if (status === 'unauthenticated' || session?.user?.role !== 'COMPANY') {
    return null
  }

  const handleLogout = async () => {
    try {
      await signOut({ redirect: false })
      router.push('/')
    } catch (error) {
      console.error('Erro ao fazer logout:', error)
      // Fallback para limpeza manual
      localStorage.clear()
      router.push('/')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex">
      {/* Sidebar */}
      <div className={`
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
        lg:relative lg:translate-x-0 lg:flex lg:flex-shrink-0 lg:w-80 
        flex flex-col fixed inset-y-0 left-0 z-50 transition-transform duration-300 ease-in-out
      `}>
        <div className="flex flex-col flex-grow bg-white border-r border-slate-200 shadow-xl">
          {/* Header da Sidebar */}
          <div className="px-6 py-6 border-b border-slate-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">ZapPorto</h1>
                <p className="text-sm text-slate-600">Painel Empresarial</p>
              </div>
            </div>
          </div>

          {/* Navegação */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`
                    flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200
                    ${isActive 
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg' 
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }
                  `}
                >
                  <item.icon className={`
                    mr-3 h-5 w-5 
                    ${isActive ? 'text-white' : 'text-slate-500'}
                  `} />
                  {item.name}
                  {item.name === 'Mensagens' && (
                    <Badge variant="secondary" className="ml-auto bg-red-100 text-red-800 border-red-200">
                      3
                    </Badge>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Footer da Sidebar */}
          <div className="px-4 py-6 border-t border-slate-200">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">TechCorp Solutions</p>
                  <p className="text-xs text-slate-600">contato@techcorp.com</p>
                </div>
              </div>
            </div>
            
            <Button 
              variant="outline" 
              onClick={handleLogout}
              className="w-full justify-start text-slate-700 border-slate-200 hover:bg-slate-50"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h1 className="text-lg font-semibold text-slate-900">ZapPorto</h1>
            </div>
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  )
}