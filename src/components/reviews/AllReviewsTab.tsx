import type { AllReviewsResponse } from '@/services/reviewsApi';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, MessageSquare } from 'lucide-react';
import { ReviewCard } from '@/components/reviews/ReviewCards';
import { Skeleton } from '@/components/ui/skeleton';
import { TabsContent } from '@/components/ui/tabs';

interface AllReviewsTabProps {
  allReviews: AllReviewsResponse;
  allReviewsPage: number;
  handleAllReviewsNextPage: () => void;
  handleAllReviewsPrevPage: () => void;
  loading: boolean;
  setReplyDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedReview: React.Dispatch<React.SetStateAction<number>>;
}

export default function AllReviewsTab({ allReviews, allReviewsPage, handleAllReviewsNextPage, handleAllReviewsPrevPage, loading, setReplyDialogOpen, setSelectedReview }: AllReviewsTabProps) {
  return (
    <TabsContent value="all" className="space-y-6">
      <Card className="shadow-md">
        <CardContent className="p-6">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : allReviews && allReviews.reviews.length > 0 ? (
            <div className="space-y-6">
              {allReviews.reviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  onReply={() => {
                    setSelectedReview(review.id);
                    setReplyDialogOpen(true);
                  }}
                />
              ))}
              
              {/* Pagination */}
              {allReviews.pagination.total_pages > 1 && (
                <div className="flex justify-between items-center pt-4 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAllReviewsPrevPage}
                    disabled={!allReviews.pagination.has_previous}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Précédent
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {allReviewsPage} sur {allReviews.pagination.total_pages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAllReviewsNextPage}
                    disabled={!allReviews.pagination.has_next}
                  >
                    Suivant
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Aucun avis pour le moment
              </h3>
              <p className="text-muted-foreground">
                Vos clients n'ont pas encore laissé d'avis sur vos produits.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </TabsContent>
  );
}
