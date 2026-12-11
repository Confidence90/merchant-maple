import type { AverageRatingResponse, PendingReplyResponse } from '@/services/reviewsApi';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Star, TrendingDown, TrendingUp } from 'lucide-react';

interface ReviewStatsCardsProps {
  averageRating: AverageRatingResponse;
  pendingReviews: PendingReplyResponse;
}

export default function ReviewStatsCards({ averageRating, pendingReviews }: ReviewStatsCardsProps) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {/* Note moyenne */}
      <Card className="shadow-md hover:shadow-lg transition-shadow">
        <CardContent className="p-6 text-center">
          <p className="text-sm text-muted-foreground mb-2">Note moyenne</p>
          <div className="flex items-center justify-center gap-2 mb-2">
            <p className="text-4xl font-bold text-foreground">
              {averageRating.average_rating.value.toFixed(1)}
            </p>
            <div className="flex items-center">
              <Star className="h-8 w-8 fill-yellow-400 text-yellow-400" />
              <span className="ml-1 text-muted-foreground">/5</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Sur {averageRating.summary.total_reviews} avis
          </p>
          <div className="mt-3 flex items-center justify-center gap-1">
            {averageRating.comparison.difference >= 0 ? (
              <>
                <TrendingUp className="h-4 w-4 text-green-500" />
                <span className="text-sm text-green-500">
                  +{averageRating.comparison.difference.toFixed(1)} vs plateforme
                </span>
              </>
            ) : (
              <>
                <TrendingDown className="h-4 w-4 text-red-500" />
                <span className="text-sm text-red-500">
                  {averageRating.comparison.difference.toFixed(1)} vs plateforme
                </span>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    
      {/* Avis positifs */}
      <Card className="shadow-md hover:shadow-lg transition-shadow">
        <CardContent className="p-6 text-center">
          <p className="text-sm text-muted-foreground mb-2">Avis positifs</p>
          <p className="text-4xl font-bold text-green-500 mb-2">
            {averageRating.summary.positive_percentage.toFixed(0)}%
          </p>
          <div className="mb-3">
            <Progress 
              value={averageRating.summary.positive_percentage} 
              className="h-2"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            {averageRating.summary.positive_reviews} avis 4★+
          </p>
        </CardContent>
      </Card>
    
      {/* En attente de réponse */}
      <Card className="shadow-md hover:shadow-lg transition-shadow">
        <CardContent className="p-6 text-center">
          <p className="text-sm text-muted-foreground mb-2">En attente de réponse</p>
          {pendingReviews ? (
            <>
              <p className="text-4xl font-bold text-yellow-500 mb-2">
                {pendingReviews.stats.total_pending}
              </p>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Attente moyenne</span>
                  <span className="font-medium">
                    {pendingReviews.stats.avg_waiting_days.toFixed(1)} jours
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Taux de réponse</span>
                  <span className="font-medium">
                    {pendingReviews.seller.response_rate}%
                  </span>
                </div>
              </div>
            </>
          ) : (
            <Skeleton className="h-20 w-full" />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
