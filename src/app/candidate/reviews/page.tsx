'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Star, Plus, Filter, Search, Building2, MapPin } from 'lucide-react';
import { toast } from 'sonner';

interface Company {
  id: string;
  name: string;
  logo?: string;
  city?: string;
  state?: string;
  industry?: string;
  rating?: number;
  totalRatings: number;
}

interface CompanyReview {
  id: string;
  companyId: string;
  overallRating: number;
  title?: string;
  comment?: string;
  workEnvironment?: number;
  benefits?: number;
  management?: number;
  careerGrowth?: number;
  workLifeBalance?: number;
  compensation?: number;
  culture?: number;
  pros?: string;
  cons?: string;
  advice?: string;
  jobTitle?: string;
  department?: string;
  workDuration?: string;
  employmentType?: string;
  helpfulVotes: number;
  createdAt: string;
  company: {
    name: string;
    logo?: string;
    city?: string;
    state?: string;
  };
}

interface ReviewFormData {
  companyId: string;
  overallRating: number;
  title: string;
  comment: string;
  workEnvironment: number;
  benefits: number;
  management: number;
  careerGrowth: number;
  workLifeBalance: number;
  compensation: number;
  culture: number;
  pros: string;
  cons: string;
  advice: string;
  jobTitle: string;
  department: string;
  workDuration: string;
  employmentType: string;
}

export default function CandidateReviewsPage() {
  const { data: session } = useSession();
  const [reviews, setReviews] = useState<CompanyReview[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    minRating: '',
    sortBy: 'createdAt',
    order: 'desc'
  });

  const [formData, setFormData] = useState<ReviewFormData>({
    companyId: '',
    overallRating: 0,
    title: '',
    comment: '',
    workEnvironment: 0,
    benefits: 0,
    management: 0,
    careerGrowth: 0,
    workLifeBalance: 0,
    compensation: 0,
    culture: 0,
    pros: '',
    cons: '',
    advice: '',
    jobTitle: '',
    department: '',
    workDuration: '',
    employmentType: ''
  });

  useEffect(() => {
    if (session?.user) {
      fetchReviews();
      fetchCompanies();
    }
  }, [session, page, filters]);

  const fetchReviews = async () => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        sortBy: filters.sortBy,
        order: filters.order
      });

      if (filters.minRating) params.append('minRating', filters.minRating);

      const response = await fetch(`/api/reviews/company?${params}`);
      const data = await response.json();

      if (response.ok) {
        setReviews(data.reviews);
        setTotalPages(data.pagination.pages);
      } else {
        toast.error(data.error || 'Erro ao carregar avaliações');
      }
    } catch (error) {
      toast.error('Erro ao carregar avaliações');
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await fetch('/api/companies');
      const data = await response.json();

      if (response.ok) {
        setCompanies(data.companies || []);
      }
    } catch (error) {
      console.error('Erro ao carregar empresas:', error);
    }
  };

  const handleSubmitReview = async () => {
    if (!selectedCompany || formData.overallRating === 0) {
      toast.error('Selecione uma empresa e dê uma avaliação');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/reviews/company', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          companyId: selectedCompany.id
        })
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Avaliação enviada com sucesso!');
        setShowReviewForm(false);
        setSelectedCompany(null);
        setFormData({
          companyId: '',
          overallRating: 0,
          title: '',
          comment: '',
          workEnvironment: 0,
          benefits: 0,
          management: 0,
          careerGrowth: 0,
          workLifeBalance: 0,
          compensation: 0,
          culture: 0,
          pros: '',
          cons: '',
          advice: '',
          jobTitle: '',
          department: '',
          workDuration: '',
          employmentType: ''
        });
        fetchReviews();
      } else {
        toast.error(data.error || 'Erro ao enviar avaliação');
      }
    } catch (error) {
      toast.error('Erro ao enviar avaliação');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (rating: number, interactive = false, onRate?: (rating: number) => void) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-5 h-5 ${
          i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
        } ${interactive ? 'cursor-pointer hover:text-yellow-400' : ''}`}
        onClick={() => interactive && onRate && onRate(i + 1)}
      />
    ));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getCategoryLabel = (category: string) => {
    const labels: { [key: string]: string } = {
      workEnvironment: 'Ambiente de Trabalho',
      benefits: 'Benefícios',
      management: 'Gestão',
      careerGrowth: 'Crescimento',
      workLifeBalance: 'Equilíbrio',
      compensation: 'Remuneração',
      culture: 'Cultura'
    };
    return labels[category] || category;
  };

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Avaliações de Empresas</h1>
        <Dialog open={showReviewForm} onOpenChange={setShowReviewForm}>
          <DialogTrigger asChild>
            <Button className="flex items-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>Avaliar Empresa</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Avaliar Empresa</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Seleção de Empresa */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Empresa *</label>
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Buscar empresa..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  {searchTerm && (
                    <div className="max-h-40 overflow-y-auto border rounded-md">
                      {filteredCompanies.map((company) => (
                        <div
                          key={company.id}
                          className={`p-3 cursor-pointer hover:bg-gray-50 border-b last:border-b-0 ${
                            selectedCompany?.id === company.id ? 'bg-blue-50' : ''
                          }`}
                          onClick={() => {
                            setSelectedCompany(company);
                            setSearchTerm('');
                          }}
                        >
                          <div className="flex items-center space-x-3">
                            <Building2 className="w-5 h-5 text-gray-400" />
                            <div>
                              <p className="font-medium">{company.name}</p>
                              {(company.city || company.industry) && (
                                <p className="text-sm text-gray-600">
                                  {company.city && company.state && (
                                    <span className="flex items-center">
                                      <MapPin className="w-3 h-3 mr-1" />
                                      {company.city}, {company.state}
                                    </span>
                                  )}
                                  {company.industry && (
                                    <span className="ml-2">{company.industry}</span>
                                  )}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {selectedCompany && (
                    <div className="p-3 bg-blue-50 rounded-md">
                      <p className="font-medium">Empresa selecionada: {selectedCompany.name}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Avaliação Geral */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Avaliação Geral *</label>
                <div className="flex items-center space-x-2">
                  <div className="flex">
                    {renderStars(formData.overallRating, true, (rating) => 
                      setFormData({...formData, overallRating: rating})
                    )}
                  </div>
                  <span className="text-sm text-gray-600">
                    {formData.overallRating > 0 ? `${formData.overallRating}/5` : 'Clique para avaliar'}
                  </span>
                </div>
              </div>

              {/* Título */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Título da Avaliação</label>
                <Input
                  placeholder="Ex: Ótimo ambiente de trabalho"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                />
              </div>

              {/* Avaliações por Categoria */}
              <div className="space-y-4">
                <h3 className="font-medium">Avaliações Específicas</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { key: 'workEnvironment', label: 'Ambiente de Trabalho' },
                    { key: 'benefits', label: 'Benefícios' },
                    { key: 'management', label: 'Gestão' },
                    { key: 'careerGrowth', label: 'Crescimento' },
                    { key: 'workLifeBalance', label: 'Equilíbrio Vida/Trabalho' },
                    { key: 'compensation', label: 'Remuneração' },
                    { key: 'culture', label: 'Cultura da Empresa' }
                  ].map(({ key, label }) => (
                    <div key={key} className="space-y-2">
                      <label className="text-sm font-medium">{label}</label>
                      <div className="flex items-center space-x-2">
                        <div className="flex">
                          {renderStars(
                            formData[key as keyof ReviewFormData] as number,
                            true,
                            (rating) => setFormData({...formData, [key]: rating})
                          )}
                        </div>
                        <span className="text-sm text-gray-600">
                          {(formData[key as keyof ReviewFormData] as number) || 0}/5
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Informações do Trabalho */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Cargo</label>
                  <Input
                    placeholder="Ex: Desenvolvedor Frontend"
                    value={formData.jobTitle}
                    onChange={(e) => setFormData({...formData, jobTitle: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Departamento</label>
                  <Input
                    placeholder="Ex: Tecnologia"
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Tempo de Trabalho</label>
                  <Input
                    placeholder="Ex: 2 anos"
                    value={formData.workDuration}
                    onChange={(e) => setFormData({...formData, workDuration: e.target.value})}
                  />
                </div>
              </div>

              {/* Tipo de Emprego */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Tipo de Emprego</label>
                <Select value={formData.employmentType} onValueChange={(value) => setFormData({...formData, employmentType: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FULL_TIME">Tempo Integral</SelectItem>
                    <SelectItem value="PART_TIME">Meio Período</SelectItem>
                    <SelectItem value="CONTRACT">Contrato</SelectItem>
                    <SelectItem value="INTERNSHIP">Estágio</SelectItem>
                    <SelectItem value="FREELANCE">Freelance</SelectItem>
                    <SelectItem value="TEMPORARY">Temporário</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Comentário */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Comentário Geral</label>
                <Textarea
                  placeholder="Descreva sua experiência na empresa..."
                  value={formData.comment}
                  onChange={(e) => setFormData({...formData, comment: e.target.value})}
                  rows={3}
                />
              </div>

              {/* Prós e Contras */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Pontos Positivos</label>
                  <Textarea
                    placeholder="O que você mais gostou na empresa?"
                    value={formData.pros}
                    onChange={(e) => setFormData({...formData, pros: e.target.value})}
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Pontos Negativos</label>
                  <Textarea
                    placeholder="O que poderia ser melhorado?"
                    value={formData.cons}
                    onChange={(e) => setFormData({...formData, cons: e.target.value})}
                    rows={3}
                  />
                </div>
              </div>

              {/* Conselho */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Conselho para a Gestão</label>
                <Textarea
                  placeholder="Que conselho você daria para a gestão da empresa?"
                  value={formData.advice}
                  onChange={(e) => setFormData({...formData, advice: e.target.value})}
                  rows={2}
                />
              </div>

              {/* Botões */}
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setShowReviewForm(false)}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleSubmitReview}
                  disabled={submitting || !selectedCompany || formData.overallRating === 0}
                >
                  {submitting ? 'Enviando...' : 'Enviar Avaliação'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">Todas as Avaliações</TabsTrigger>
          <TabsTrigger value="my">Minhas Avaliações</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          {/* Filtros */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Filter className="w-5 h-5" />
                <span>Filtros</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium">Avaliação Mínima</label>
                  <Select value={filters.minRating} onValueChange={(value) => setFilters({...filters, minRating: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Todas</SelectItem>
                      <SelectItem value="1">1+ estrelas</SelectItem>
                      <SelectItem value="2">2+ estrelas</SelectItem>
                      <SelectItem value="3">3+ estrelas</SelectItem>
                      <SelectItem value="4">4+ estrelas</SelectItem>
                      <SelectItem value="5">5 estrelas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Ordenar por</label>
                  <Select value={filters.sortBy} onValueChange={(value) => setFilters({...filters, sortBy: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="createdAt">Mais Recentes</SelectItem>
                      <SelectItem value="overallRating">Melhor Avaliadas</SelectItem>
                      <SelectItem value="helpfulVotes">Mais Úteis</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Ordem</label>
                  <Select value={filters.order} onValueChange={(value) => setFilters({...filters, order: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="desc">Decrescente</SelectItem>
                      <SelectItem value="asc">Crescente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lista de Avaliações */}
          <div className="space-y-4">
            {reviews.map((review) => (
              <Card key={review.id}>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-3">
                          <Building2 className="w-5 h-5 text-gray-400" />
                          <h3 className="text-lg font-semibold">{review.company.name}</h3>
                          {review.company.city && (
                            <Badge variant="outline">
                              {review.company.city}, {review.company.state}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="flex">{renderStars(review.overallRating)}</div>
                          <span className="font-medium">{review.overallRating}/5</span>
                          {review.title && (
                            <span className="text-lg font-medium">{review.title}</span>
                          )}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          {review.jobTitle && (
                            <Badge variant="outline">{review.jobTitle}</Badge>
                          )}
                          <span>{formatDate(review.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Avaliações por Categoria */}
                    {(review.workEnvironment || review.benefits) && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                        {Object.entries({
                          workEnvironment: review.workEnvironment,
                          benefits: review.benefits,
                          management: review.management,
                          careerGrowth: review.careerGrowth,
                          workLifeBalance: review.workLifeBalance,
                          compensation: review.compensation,
                          culture: review.culture
                        }).map(([key, value]) => {
                          if (!value) return null;
                          return (
                            <div key={key} className="text-center">
                              <p className="text-xs text-gray-600">{getCategoryLabel(key)}</p>
                              <div className="flex justify-center">{renderStars(value)}</div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Comentário */}
                    {review.comment && (
                      <p className="text-gray-800">{review.comment}</p>
                    )}

                    {/* Prós e Contras */}
                    {(review.pros || review.cons) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {review.pros && (
                          <div className="space-y-2">
                            <h4 className="font-medium text-green-700">Pontos Positivos</h4>
                            <p className="text-sm text-gray-700">{review.pros}</p>
                          </div>
                        )}
                        {review.cons && (
                          <div className="space-y-2">
                            <h4 className="font-medium text-red-700">Pontos Negativos</h4>
                            <p className="text-sm text-gray-700">{review.cons}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Conselho */}
                    {review.advice && (
                      <div className="space-y-2">
                        <h4 className="font-medium text-blue-700">Conselho para a Gestão</h4>
                        <p className="text-sm text-gray-700">{review.advice}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Paginação */}
          {totalPages > 1 && (
            <div className="flex justify-center space-x-2">
              <Button
                variant="outline"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
              >
                Anterior
              </Button>
              <span className="flex items-center px-4">
                Página {page} de {totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
              >
                Próxima
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="my">
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-gray-600">Suas avaliações aparecerão aqui.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}