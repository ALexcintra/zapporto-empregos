'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Star, Filter, TrendingUp, Users, MessageSquare, ThumbsUp } from 'lucide-react';
import { toast } from 'sonner';

interface CompanyReview {
  id: string;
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
  reportCount: number;
  createdAt: string;
}

interface CompanyStats {
  totalReviews: number;
  averageRating: number;
  ratingDistribution: { [key: number]: number };
  categoryAverages: {
    workEnvironment: number;
    benefits: number;
    management: number;
    careerGrowth: number;
    workLifeBalance: number;
    compensation: number;
    culture: number;
  };
}

export default function CompanyReviewsPage() {
  const { data: session } = useSession();
  const [reviews, setReviews] = useState<CompanyReview[]>([]);
  const [stats, setStats] = useState<CompanyStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    minRating: '',
    maxRating: '',
    sortBy: 'createdAt',
    order: 'desc'
  });

  useEffect(() => {
    if (session?.user) {
      fetchReviews();
      fetchStats();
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
      if (filters.maxRating) params.append('maxRating', filters.maxRating);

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

  const fetchStats = async () => {
    try {
      // Simular estatísticas - em produção, criar endpoint específico
      const mockStats: CompanyStats = {
        totalReviews: reviews.length,
        averageRating: 4.2,
        ratingDistribution: { 1: 2, 2: 3, 3: 8, 4: 15, 5: 22 },
        categoryAverages: {
          workEnvironment: 4.1,
          benefits: 3.8,
          management: 4.0,
          careerGrowth: 3.9,
          workLifeBalance: 4.3,
          compensation: 3.7,
          culture: 4.2
        }
      };
      setStats(mockStats);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
        }`}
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

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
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
        <h1 className="text-3xl font-bold">Avaliações da Empresa</h1>
        <Badge variant="outline" className="text-lg px-3 py-1">
          {stats?.totalReviews || 0} avaliações
        </Badge>
      </div>

      {/* Estatísticas Gerais */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-yellow-400" />
                <div>
                  <p className="text-2xl font-bold">{stats.averageRating}</p>
                  <p className="text-sm text-gray-600">Avaliação Média</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold">{stats.totalReviews}</p>
                  <p className="text-sm text-gray-600">Total de Avaliações</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">
                    {Math.round((stats.ratingDistribution[4] + stats.ratingDistribution[5]) / stats.totalReviews * 100)}%
                  </p>
                  <p className="text-sm text-gray-600">Avaliações Positivas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <MessageSquare className="w-5 h-5 text-purple-500" />
                <div>
                  <p className="text-2xl font-bold">
                    {reviews.filter(r => r.comment).length}
                  </p>
                  <p className="text-sm text-gray-600">Com Comentários</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="reviews" className="space-y-6">
        <TabsList>
          <TabsTrigger value="reviews">Avaliações</TabsTrigger>
          <TabsTrigger value="analytics">Análises</TabsTrigger>
        </TabsList>

        <TabsContent value="reviews" className="space-y-6">
          {/* Filtros */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Filter className="w-5 h-5" />
                <span>Filtros</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-medium">Avaliação Mínima</label>
                  <Select value={filters.minRating} onValueChange={(value) => setFilters({...filters, minRating: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Todas</SelectItem>
                      <SelectItem value="1">1 estrela</SelectItem>
                      <SelectItem value="2">2 estrelas</SelectItem>
                      <SelectItem value="3">3 estrelas</SelectItem>
                      <SelectItem value="4">4 estrelas</SelectItem>
                      <SelectItem value="5">5 estrelas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Avaliação Máxima</label>
                  <Select value={filters.maxRating} onValueChange={(value) => setFilters({...filters, maxRating: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Todas</SelectItem>
                      <SelectItem value="1">1 estrela</SelectItem>
                      <SelectItem value="2">2 estrelas</SelectItem>
                      <SelectItem value="3">3 estrelas</SelectItem>
                      <SelectItem value="4">4 estrelas</SelectItem>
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
                      <SelectItem value="createdAt">Data</SelectItem>
                      <SelectItem value="overallRating">Avaliação</SelectItem>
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
                    {/* Header da Avaliação */}
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <div className="flex">{renderStars(review.overallRating)}</div>
                          <span className="font-medium">{review.overallRating}/5</span>
                          {review.title && (
                            <span className="text-lg font-semibold">{review.title}</span>
                          )}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          {review.jobTitle && (
                            <Badge variant="outline">{review.jobTitle}</Badge>
                          )}
                          {review.department && (
                            <Badge variant="outline">{review.department}</Badge>
                          )}
                          {review.workDuration && (
                            <span>Trabalhou por {review.workDuration}</span>
                          )}
                          <span>{formatDate(review.createdAt)}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <ThumbsUp className="w-4 h-4" />
                        <span className="text-sm">{review.helpfulVotes}</span>
                      </div>
                    </div>

                    {/* Avaliações por Categoria */}
                    {(review.workEnvironment || review.benefits || review.management) && (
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
                      <div className="space-y-2">
                        <p className="text-gray-800">{review.comment}</p>
                      </div>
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

                    {/* Conselho para a Gestão */}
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

        <TabsContent value="analytics" className="space-y-6">
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Médias por Categoria */}
              <Card>
                <CardHeader>
                  <CardTitle>Avaliações por Categoria</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(stats.categoryAverages).map(([key, value]) => (
                      <div key={key} className="flex justify-between items-center">
                        <span className="text-sm">{getCategoryLabel(key)}</span>
                        <div className="flex items-center space-x-2">
                          <div className="flex">{renderStars(Math.round(value))}</div>
                          <span className="text-sm font-medium">{value.toFixed(1)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Distribuição de Ratings */}
              <Card>
                <CardHeader>
                  <CardTitle>Distribuição de Avaliações</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[5, 4, 3, 2, 1].map((rating) => {
                      const count = stats.ratingDistribution[rating] || 0;
                      const percentage = stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0;
                      return (
                        <div key={rating} className="flex items-center space-x-3">
                          <div className="flex items-center space-x-1 w-16">
                            <span className="text-sm">{rating}</span>
                            <Star className="w-3 h-3 text-yellow-400" />
                          </div>
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-yellow-400 h-2 rounded-full"
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm w-12 text-right">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}