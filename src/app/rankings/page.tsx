'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Star, Trophy, TrendingUp, Users, Building2, MapPin, Award } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

interface TopCompany {
  id: string;
  name: string;
  logo?: string;
  city?: string;
  state?: string;
  industry?: string;
  size?: string;
  rating: number;
  totalRatings: number;
  reviews: {
    overallRating: number;
    workEnvironment?: number;
    benefits?: number;
    management?: number;
    careerGrowth?: number;
    workLifeBalance?: number;
    compensation?: number;
    culture?: number;
    createdAt: string;
  }[];
}

interface TopCandidate {
  id: string;
  user: {
    name: string;
    avatar?: string;
  };
  city?: string;
  state?: string;
  skills?: string;
  rating: number;
  totalRatings: number;
  receivedReviews: {
    overallRating: number;
    technicalSkills?: number;
    communication?: number;
    teamwork?: number;
    punctuality?: number;
    workQuality?: number;
    problemSolving?: number;
    adaptability?: number;
    leadership?: number;
    wouldHireAgain?: boolean;
    wouldRecommend?: boolean;
    createdAt: string;
  }[];
}

interface OverviewStats {
  totalCompanyReviews: number;
  totalCandidateReviews: number;
  averageCompanyRating: number;
  averageCandidateRating: number;
}

interface RatingDistribution {
  companies: { overallRating: number; _count: { id: number } }[];
  candidates: { overallRating: number; _count: { id: number } }[];
}

interface RecentReview {
  id: string;
  overallRating: number;
  title?: string;
  comment?: string;
  createdAt: string;
  company?: {
    name: string;
    logo?: string;
  };
  candidate?: {
    user: {
      name: string;
      avatar?: string;
    };
  };
}

export default function RankingsPage() {
  const [topCompanies, setTopCompanies] = useState<TopCompany[]>([]);
  const [topCandidates, setTopCandidates] = useState<TopCandidate[]>([]);
  const [overviewStats, setOverviewStats] = useState<OverviewStats | null>(null);
  const [ratingDistribution, setRatingDistribution] = useState<RatingDistribution | null>(null);
  const [recentReviews, setRecentReviews] = useState<{ companies: RecentReview[]; candidates: RecentReview[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    city: '',
    state: '',
    limit: '10'
  });

  useEffect(() => {
    fetchStats();
  }, [filters]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      // Buscar estatísticas gerais
      const overviewResponse = await fetch('/api/reviews/stats?type=overview');
      if (overviewResponse.ok) {
        const overviewData = await overviewResponse.json();
        setOverviewStats(overviewData.overview);
        setRatingDistribution(overviewData.ratingDistribution);
        setRecentReviews(overviewData.recentReviews);
      }

      // Buscar top empresas
      const companyParams = new URLSearchParams({
        type: 'companies',
        limit: filters.limit
      });
      if (filters.city) companyParams.append('city', filters.city);
      if (filters.state) companyParams.append('state', filters.state);

      const companiesResponse = await fetch(`/api/reviews/stats?${companyParams}`);
      if (companiesResponse.ok) {
        const companiesData = await companiesResponse.json();
        setTopCompanies(companiesData.topCompanies);
      }

      // Buscar top candidatos
      const candidateParams = new URLSearchParams({
        type: 'candidates',
        limit: filters.limit
      });
      if (filters.city) candidateParams.append('city', filters.city);
      if (filters.state) candidateParams.append('state', filters.state);

      const candidatesResponse = await fetch(`/api/reviews/stats?${candidateParams}`);
      if (candidatesResponse.ok) {
        const candidatesData = await candidatesResponse.json();
        setTopCandidates(candidatesData.topCandidates);
      }

    } catch (error) {
      toast.error('Erro ao carregar estatísticas');
    } finally {
      setLoading(false);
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

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (index === 1) return <Award className="w-5 h-5 text-gray-400" />;
    if (index === 2) return <Award className="w-5 h-5 text-amber-600" />;
    return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-gray-600">{index + 1}</span>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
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
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold">Rankings & Estatísticas</h1>
        <p className="text-gray-600">Descubra as melhores empresas e candidatos do ZapPorto</p>
      </div>

      {/* Estatísticas Gerais */}
      {overviewStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Building2 className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold">{overviewStats.totalCompanyReviews}</p>
                  <p className="text-sm text-gray-600">Avaliações de Empresas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">{overviewStats.totalCandidateReviews}</p>
                  <p className="text-sm text-gray-600">Avaliações de Candidatos</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-yellow-400" />
                <div>
                  <p className="text-2xl font-bold">{overviewStats.averageCompanyRating}</p>
                  <p className="text-sm text-gray-600">Média Empresas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-purple-500" />
                <div>
                  <p className="text-2xl font-bold">{overviewStats.averageCandidateRating}</p>
                  <p className="text-sm text-gray-600">Média Candidatos</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium">Cidade</label>
              <Select value={filters.city} onValueChange={(value) => setFilters({...filters, city: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Todas as cidades" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todas as cidades</SelectItem>
                  <SelectItem value="Porto Seguro">Porto Seguro</SelectItem>
                  <SelectItem value="Salvador">Salvador</SelectItem>
                  <SelectItem value="São Paulo">São Paulo</SelectItem>
                  <SelectItem value="Rio de Janeiro">Rio de Janeiro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Estado</label>
              <Select value={filters.state} onValueChange={(value) => setFilters({...filters, state: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos os estados" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos os estados</SelectItem>
                  <SelectItem value="BA">Bahia</SelectItem>
                  <SelectItem value="SP">São Paulo</SelectItem>
                  <SelectItem value="RJ">Rio de Janeiro</SelectItem>
                  <SelectItem value="MG">Minas Gerais</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Limite</label>
              <Select value={filters.limit} onValueChange={(value) => setFilters({...filters, limit: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">Top 5</SelectItem>
                  <SelectItem value="10">Top 10</SelectItem>
                  <SelectItem value="20">Top 20</SelectItem>
                  <SelectItem value="50">Top 50</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button onClick={fetchStats} className="w-full">
                Aplicar Filtros
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="companies" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="companies">Top Empresas</TabsTrigger>
          <TabsTrigger value="candidates">Top Candidatos</TabsTrigger>
          <TabsTrigger value="distribution">Distribuição</TabsTrigger>
          <TabsTrigger value="recent">Recentes</TabsTrigger>
        </TabsList>

        <TabsContent value="companies" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                <span>Empresas Mais Bem Avaliadas</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topCompanies.map((company, index) => (
                  <div key={company.id} className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center justify-center w-10 h-10">
                      {getRankIcon(index)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h3 className="font-semibold text-lg">{company.name}</h3>
                        {company.industry && (
                          <Badge variant="outline">{company.industry}</Badge>
                        )}
                        {company.size && (
                          <Badge variant="secondary">{company.size}</Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-4 mt-1">
                        <div className="flex items-center space-x-1">
                          <div className="flex">{renderStars(Math.round(company.rating))}</div>
                          <span className="font-medium">{company.rating.toFixed(1)}</span>
                        </div>
                        <span className="text-sm text-gray-600">
                          {company.totalRatings} avaliações
                        </span>
                        {company.city && (
                          <div className="flex items-center text-sm text-gray-600">
                            <MapPin className="w-3 h-3 mr-1" />
                            {company.city}, {company.state}
                          </div>
                        )}
                      </div>
                    </div>

                    <Link href={`/companies/${company.id}`}>
                      <Button variant="outline" size="sm">
                        Ver Perfil
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="candidates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-blue-500" />
                <span>Candidatos Mais Bem Avaliados</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topCandidates.map((candidate, index) => (
                  <div key={candidate.id} className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center justify-center w-10 h-10">
                      {getRankIcon(index)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h3 className="font-semibold text-lg">{candidate.user.name}</h3>
                        {candidate.skills && (
                          <Badge variant="outline">
                            {JSON.parse(candidate.skills).slice(0, 2).join(', ')}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-4 mt-1">
                        <div className="flex items-center space-x-1">
                          <div className="flex">{renderStars(Math.round(candidate.rating))}</div>
                          <span className="font-medium">{candidate.rating.toFixed(1)}</span>
                        </div>
                        <span className="text-sm text-gray-600">
                          {candidate.totalRatings} avaliações
                        </span>
                        {candidate.city && (
                          <div className="flex items-center text-sm text-gray-600">
                            <MapPin className="w-3 h-3 mr-1" />
                            {candidate.city}, {candidate.state}
                          </div>
                        )}
                      </div>
                    </div>

                    <Link href={`/candidates/${candidate.id}`}>
                      <Button variant="outline" size="sm">
                        Ver Perfil
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-4">
          {ratingDistribution && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Distribuição - Empresas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[5, 4, 3, 2, 1].map((rating) => {
                      const item = ratingDistribution.companies.find(d => d.overallRating === rating);
                      const count = item?._count.id || 0;
                      const total = ratingDistribution.companies.reduce((sum, d) => sum + d._count.id, 0);
                      const percentage = total > 0 ? (count / total) * 100 : 0;
                      
                      return (
                        <div key={rating} className="flex items-center space-x-3">
                          <div className="flex items-center space-x-1 w-16">
                            <span className="text-sm">{rating}</span>
                            <Star className="w-3 h-3 text-yellow-400" />
                          </div>
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-500 h-2 rounded-full"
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

              <Card>
                <CardHeader>
                  <CardTitle>Distribuição - Candidatos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[5, 4, 3, 2, 1].map((rating) => {
                      const item = ratingDistribution.candidates.find(d => d.overallRating === rating);
                      const count = item?._count.id || 0;
                      const total = ratingDistribution.candidates.reduce((sum, d) => sum + d._count.id, 0);
                      const percentage = total > 0 ? (count / total) * 100 : 0;
                      
                      return (
                        <div key={rating} className="flex items-center space-x-3">
                          <div className="flex items-center space-x-1 w-16">
                            <span className="text-sm">{rating}</span>
                            <Star className="w-3 h-3 text-yellow-400" />
                          </div>
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-green-500 h-2 rounded-full"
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

        <TabsContent value="recent" className="space-y-4">
          {recentReviews && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Avaliações Recentes - Empresas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentReviews.companies.map((review) => (
                      <div key={review.id} className="p-4 border rounded-lg">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="flex">{renderStars(review.overallRating)}</div>
                          <span className="font-medium">{review.overallRating}/5</span>
                          <span className="text-sm text-gray-600">{formatDate(review.createdAt)}</span>
                        </div>
                        {review.company && (
                          <p className="font-medium text-sm">{review.company.name}</p>
                        )}
                        {review.title && (
                          <p className="font-medium">{review.title}</p>
                        )}
                        {review.comment && (
                          <p className="text-sm text-gray-700 mt-1">
                            {review.comment.length > 100 
                              ? `${review.comment.substring(0, 100)}...` 
                              : review.comment
                            }
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Avaliações Recentes - Candidatos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentReviews.candidates.map((review) => (
                      <div key={review.id} className="p-4 border rounded-lg">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="flex">{renderStars(review.overallRating)}</div>
                          <span className="font-medium">{review.overallRating}/5</span>
                          <span className="text-sm text-gray-600">{formatDate(review.createdAt)}</span>
                        </div>
                        {review.candidate && (
                          <p className="font-medium text-sm">{review.candidate.user.name}</p>
                        )}
                        {review.title && (
                          <p className="font-medium">{review.title}</p>
                        )}
                        {review.comment && (
                          <p className="text-sm text-gray-700 mt-1">
                            {review.comment.length > 100 
                              ? `${review.comment.substring(0, 100)}...` 
                              : review.comment
                            }
                          </p>
                        )}
                      </div>
                    ))}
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