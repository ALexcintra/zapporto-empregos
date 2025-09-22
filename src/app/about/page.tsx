import { Card, CardContent } from '@/components/ui/card'
import { Heart, Coffee, Users, Target, Lightbulb, MapPin, Star } from 'lucide-react'
import Header from '@/components/layout/Header'
import Link from 'next/link'

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <Header />

      {/* Hero Section */}
      <section className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex justify-center mb-8">
              <div className="w-24 h-24 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center shadow-xl">
                <Heart className="h-12 w-12 text-white" />
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Uma História de
              <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent"> Propósito</span>
            </h1>
            
            <p className="text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              Conheça a história por trás do ZapPorto Empregos e como uma simples observação 
              no dia a dia se transformou em uma plataforma que conecta talentos e oportunidades.
            </p>
          </div>
        </div>
      </section>

      {/* História Principal */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Card className="bg-white/80 backdrop-blur-sm shadow-2xl border-0 overflow-hidden">
              <CardContent className="p-8 md:p-12">
                <div className="flex items-center justify-center mb-8">
                  <Coffee className="h-8 w-8 text-amber-600 mr-3" />
                  <h2 className="text-3xl font-bold text-gray-900">Alexandre de Cintra Martins</h2>
                </div>
                
                <div className="prose prose-lg max-w-none">
                  <p className="text-xl text-gray-700 leading-relaxed mb-8 text-center font-medium">
                    Balconista de papelaria, entusiasta em tecnologia e criador do ZapPorto Empregos
                  </p>
                  
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 mb-8 border border-blue-100">
                    <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                      <Lightbulb className="h-6 w-6 text-yellow-500 mr-2" />
                      O Momento da Inspiração
                    </h3>
                    <p className="text-lg text-gray-700 leading-relaxed mb-4">
                      Todos os dias, no meu trabalho como balconista de papelaria em Porto Seguro, 
                      eu via a mesma cena se repetir: pessoas chegavam com esperança nos olhos, 
                      pedindo para fazer <strong>cópias de currículos</strong>.
                    </p>
                    <p className="text-lg text-gray-700 leading-relaxed">
                      Dezenas de folhas impressas, gastos com xerox, filas intermináveis... 
                      Era um processo caro, demorado e, muitas vezes, ineficiente. 
                      Aquilo me incomodava profundamente.
                    </p>
                  </div>

                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-8 mb-8 border border-purple-100">
                    <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                      <Target className="h-6 w-6 text-purple-500 mr-2" />
                      A Visão
                    </h3>
                    <p className="text-lg text-gray-700 leading-relaxed mb-4">
                      Foi então que pensei: <em>&ldquo;E se a tecnologia pudesse conectar essas pessoas 
                      diretamente com as empresas da nossa cidade?&rdquo;</em>
                    </p>
                    <p className="text-lg text-gray-700 leading-relaxed">
                      Porto Seguro tem tanto potencial! Tantos talentos locais e empresas que 
                      precisam de bons profissionais. Por que não criar uma ponte digital entre eles?
                    </p>
                  </div>

                  <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-8 mb-8 border border-emerald-100">
                    <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                      <Users className="h-6 w-6 text-emerald-500 mr-2" />
                      O Impacto na Comunidade
                    </h3>
                    <p className="text-lg text-gray-700 leading-relaxed mb-4">
                      Como entusiasta em tecnologia, sabia que poderia usar meus conhecimentos 
                      para fazer a diferença na vida das pessoas da minha cidade.
                    </p>
                    <p className="text-lg text-gray-700 leading-relaxed">
                      Cada linha de código do ZapPorto foi escrita pensando em:
                    </p>
                    <ul className="list-disc list-inside text-lg text-gray-700 mt-4 space-y-2">
                      <li>Facilitar a vida de quem busca trabalho</li>
                      <li>Ajudar empresas locais a encontrar talentos</li>
                      <li>Fortalecer a economia de Porto Seguro</li>
                      <li>Criar oportunidades reais para nossa comunidade</li>
                    </ul>
                  </div>

                  <div className="bg-gradient-to-r from-blue-100 to-indigo-100 rounded-2xl p-8 border border-blue-200">
                    <h3 className="text-2xl font-bold text-blue-800 mb-4 flex items-center">
                      <Star className="h-6 w-6 text-yellow-500 mr-2" />
                      Assim nasceu o ZapPorto Empregos
                    </h3>
                    <p className="text-lg text-blue-700 leading-relaxed">
                      Uma plataforma feita com amor, dedicação e o sonho de transformar 
                      o mercado de trabalho da nossa querida Porto Seguro. 
                      Mais do que um portal de empregos, é uma ferramenta de transformação social.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Missão e Valores */}
      <section className="py-16 bg-white/50">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
              Nossa Missão
            </h2>
            
            <div className="grid md:grid-cols-3 gap-8">
              <Card className="p-8 border-0 shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50 hover:shadow-2xl transition-all duration-300">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Heart className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Propósito</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Conectar pessoas e oportunidades, criando um ecossistema de empregabilidade 
                    que fortalece nossa comunidade local.
                  </p>
                </div>
              </Card>

              <Card className="p-8 border-0 shadow-xl bg-gradient-to-br from-purple-50 to-pink-50 hover:shadow-2xl transition-all duration-300">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <MapPin className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Local</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Focados em Porto Seguro, conhecemos as necessidades específicas 
                    do nosso mercado e da nossa gente.
                  </p>
                </div>
              </Card>

              <Card className="p-8 border-0 shadow-xl bg-gradient-to-br from-emerald-50 to-teal-50 hover:shadow-2xl transition-all duration-300">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Users className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Comunidade</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Mais que uma plataforma, somos uma comunidade que acredita 
                    no potencial de cada pessoa e empresa local.
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 bg-gradient-to-r from-amber-600 via-orange-600 to-red-600">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Faça Parte Desta História
            </h3>
            <p className="text-xl text-orange-100 mb-8 leading-relaxed">
              Junte-se a nós na missão de transformar o mercado de trabalho de Porto Seguro. 
              Cada cadastro, cada vaga, cada conexão faz a diferença!
            </p>
            <div className="flex flex-col md:flex-row gap-4 justify-center">
              <Link 
                href="/auth/register" 
                className="bg-white text-orange-600 hover:bg-orange-50 px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
              >
                Começar Agora
              </Link>
              <Link 
                href="/jobs" 
                className="border-2 border-white text-white hover:bg-white/10 px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
              >
                Ver Vagas
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}