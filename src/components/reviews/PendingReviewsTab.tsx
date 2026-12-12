import type { PendingReplyResponse } from '@/services/reviewsApi';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, MessageSquare } from 'lucide-react';
import { PendingReviewCard } from '@/components/reviews/ReviewCards';
import { Skeleton } from '@/components/ui/skeleton';
import { TabsContent } from '@/components/ui/tabs';

interface PendingReviewsTabProps {
  handlePendingReviewsNextPage: () => void;
  handlePendingReviewsPrevPage: () => void;
  loading: boolean;
  pendingReviews: PendingReplyResponse;
  pendingReviewsPage: number;
  setReplyDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedReview: React.Dispatch<React.SetStateAction<number>>;
}

export default function PendingReviewsTab({ handlePendingReviewsNextPage, handlePendingReviewsPrevPage, loading, pendingReviews, pendingReviewsPage, setReplyDialogOpen, setSelectedReview }: PendingReviewsTabProps) {
  return (
    <TabsContent value="pending" className="space-y-6">
      <Card className="shadow-md">
        <CardContent className="p-6">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : pendingReviews && pendingReviews.reviews.length > 0 ? (
            <>
              {/* Priorités */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                  { label: 'Haute priorité', value: pendingReviews.priority_summary.high, color: 'text-red-500' },
                  { label: 'Moyenne', value: pendingReviews.priority_summary.medium, color: 'text-yellow-500' },
                  { label: 'Basse', value: pendingReviews.priority_summary.low, color: 'text-gray-500' },
                ].map((item) => (
                  <div key={item.label} className="text-center">
                    <p className={`text-3xl font-bold ${item.color}`}>{item.value}</p>
                    <p className="text-sm text-muted-foreground">{item.label}</p>
                  </div>
                ))}
              </div>
    
              {/* Avis en attente */}
              <div className="space-y-6">
                {pendingReviews.reviews.map((review) => (
                  <PendingReviewCard
                    key={review.id}
                    review={review}
                    onReply={() => {
                      setSelectedReview(review.id);
                      setReplyDialogOpen(true);
                    }}
                  />
                ))}
              </div>
    
              {/* Pagination */}
              {pendingReviews.pagination.total_pages > 1 && (
                <div className="flex justify-between items-center pt-4 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePendingReviewsPrevPage}
                    disabled={!pendingReviews.pagination.has_previous}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Précédent
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {pendingReviewsPage} sur {pendingReviews.pagination.total_pages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePendingReviewsNextPage}
                    disabled={!pendingReviews.pagination.has_next}
                  >
                    Suivant
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Aucun avis en attente
              </h3>
              <p className="text-muted-foreground">
                Vous avez répondu à tous les avis. Excellent travail !
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </TabsContent>
  );
}
