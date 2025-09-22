'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { 
  Briefcase, 
  User, 
  Building2, 
  LogOut, 
  ChevronDown,
  Settings,
  LayoutDashboard
} from 'lucide-react'

interface HeaderProps {
  className?: string
  variant?: 'default' | 'transparent'
}

export default function Header({ className = '', variant = 'default' }: HeaderProps) {
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const { data: session } = useSession() || {}
  const router = useRouter()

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

  const getDashboardLink = () => {
    if (!session) return '/'
    
    switch (session.user.role) {
      case 'ADMIN':
        return '/admin/dashboard'
      case 'COMPANY':
        return '/company/dashboard'
      case 'CANDIDATE':
        return '/candidate/dashboard'
      default:
        return '/'
    }
  }

  const getUserTypeLabel = () => {
    if (!session) return ''
    
    switch (session.user.role) {
      case 'ADMIN':
        return 'Administrador'
      case 'COMPANY':
        return 'Empresa'
      case 'CANDIDATE':
        return 'Candidato'
      default:
        return 'Usuário'
    }
  }

  const baseClasses = variant === 'transparent' 
    ? 'bg-white/80 backdrop-blur-md border-white/20' 
    : 'bg-white border-gray-200'

  return (
    <header className={`border-b sticky top-0 z-50 ${baseClasses} ${className}`}>
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <Briefcase className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              ZapPorto Empregos
            </h1>
          </Link>

          {/* Navigation */}
          <div className="flex items-center space-x-4">
            {/* Links públicos */}
            <Link href="/jobs">
              <Button variant="ghost" className="text-gray-600 hover:text-blue-600 hover:bg-blue-50">
                Buscar Vagas
              </Button>
            </Link>
            <Link href="/about">
              <Button variant="ghost" className="text-gray-600 hover:text-blue-600 hover:bg-blue-50">
                Sobre
              </Button>
            </Link>
            <Link href="/apoiar">
              <Button variant="ghost" className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50">
                💝 Apoiar
              </Button>
            </Link>

            {session ? (
              <>
                {/* Links baseados no tipo de usuário */}
                {session.user.role === 'COMPANY' && (
                  <Link href="/company/dashboard">
                    <Button variant="ghost" className="text-gray-600 hover:text-blue-600 hover:bg-blue-50">
                      Minhas Vagas
                    </Button>
                  </Link>
                )}

                {/* Dropdown do usuário logado */}
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center space-x-2 px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
                      {session.user.role === 'COMPANY' ? (
                        <Building2 className="w-4 h-4 text-white" />
                      ) : (
                        <User className="w-4 h-4 text-white" />
                      )}
                    </div>
                    <div className="text-left hidden md:block">
                      <div className="text-sm font-medium">{session.user.name}</div>
                      <div className="text-xs text-gray-500">{getUserTypeLabel()}</div>
                    </div>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <div className="text-sm font-medium text-gray-900">{session.user.name}</div>
                        <div className="text-xs text-gray-500">{session.user.email}</div>
                        <div className="text-xs text-blue-600 font-medium">{getUserTypeLabel()}</div>
                      </div>
                      
                      <Link
                        href={getDashboardLink()}
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50"
                        onClick={() => setUserDropdownOpen(false)}
                      >
                        <LayoutDashboard className="w-4 h-4 mr-3" />
                        Dashboard
                      </Link>

                      {session.user.role === 'COMPANY' && (
                        <Link
                          href="/company/settings"
                          className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50"
                          onClick={() => setUserDropdownOpen(false)}
                        >
                          <Settings className="w-4 h-4 mr-3" />
                          Configurações
                        </Link>
                      )}

                      {session.user.role === 'ADMIN' && (
                        <Link
                          href="/admin/settings"
                          className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50"
                          onClick={() => setUserDropdownOpen(false)}
                        >
                          <Settings className="w-4 h-4 mr-3" />
                          Configurações
                        </Link>
                      )}

                      <hr className="my-1 border-gray-100" />
                      
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false)
                          handleLogout()
                        }}
                        className="flex items-center w-full px-4 py-2 text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="w-4 h-4 mr-3" />
                        Sair
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* Botões para usuários não logados */}
                <Link href="/company/dashboard">
                  <Button variant="ghost" className="text-gray-600 hover:text-blue-600 hover:bg-blue-50">
                    Para Empresas
                  </Button>
                </Link>
                <Link href="/auth/login">
                  <Button variant="outline" className="border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300">
                    Entrar
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                    Cadastrar
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}