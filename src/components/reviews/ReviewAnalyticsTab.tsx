import type { AllReviewsResponse, AverageRatingResponse } from '@/services/reviewsApi';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Star, TrendingDown, TrendingUp } from 'lucide-react';
import { TabsContent } from '@/components/ui/tabs';

interface ReviewAnalyticsTabProps {
  allReviews: AllReviewsResponse;
  averageRating: AverageRatingResponse;
  loading: boolean;
}

export default function ReviewAnalyticsTab({ allReviews, averageRating, loading }: ReviewAnalyticsTabProps) {
  return (
    <TabsContent value="stats" className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-md">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Performance globale</h3>
            {loading ? (
              <Skeleton className="h-40 w-full" />
            ) : allReviews?.stats ? (
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Note moyenne</span>
                  <span className="font-semibold">
                    {allReviews.stats.average_rating.toFixed(1)}/5
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Achats vérifiés</span>
                  <span className="font-semibold">
                    {allReviews.stats.verified_percentage.toFixed(0)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Taux de réponse</span>
                  <span className="font-semibold">
                    {allReviews.stats.response_rate.toFixed(0)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Avis 5★</span>
                  <span className="font-semibold">
                    {allReviews.stats.five_star_count}
                  </span>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
    
        <Card className="shadow-md">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Comparaison plateforme</h3>
            {loading ? (
              <Skeleton className="h-40 w-full" />
            ) : averageRating?.comparison ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Votre note</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">
                      {averageRating.average_rating.value.toFixed(1)}/5
                    </span>
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Moyenne plateforme</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">
                      {averageRating.comparison.platform_average}/5
                    </span>
                    <Star className="h-4 w-4 text-gray-300" />
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <div className={`flex items-center gap-2 ${averageRating.comparison.difference >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {averageRating.comparison.difference >= 0 ? (
                      <TrendingUp className="h-5 w-5" />
                    ) : (
                      <TrendingDown className="h-5 w-5" />
                    )}
                    <span className="font-semibold">
                      {averageRating.comparison.difference >= 0 ? '+' : ''}
                      {averageRating.comparison.difference.toFixed(1)} points
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {averageRating.comparison.difference >= 0 
                      ? 'Au-dessus de la moyenne' 
                      : 'En dessous de la moyenne'}
                  </p>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </TabsContent>
  );
}
