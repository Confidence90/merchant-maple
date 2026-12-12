import type { PositiveReviewsResponse } from '@/services/reviewsApi';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, MessageSquare } from 'lucide-react';
import { ReviewCard } from '@/components/reviews/ReviewCards';
import { Skeleton } from '@/components/ui/skeleton';
import { TabsContent } from '@/components/ui/tabs';

interface PositiveReviewsTabProps {
  handlePositiveReviewsNextPage: () => void;
  handlePositiveReviewsPrevPage: () => void;
  loading: boolean;
  positiveReviews: PositiveReviewsResponse;
  positiveReviewsPage: number;
  setReplyDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedReview: React.Dispatch<React.SetStateAction<number>>;
}

export default function PositiveReviewsTab({ handlePositiveReviewsNextPage, handlePositiveReviewsPrevPage, loading, positiveReviews, positiveReviewsPage, setReplyDialogOpen, setSelectedReview }: PositiveReviewsTabProps) {
  return (
    <TabsContent value="positive" className="space-y-6">
      <Card className="shadow-md">
        <CardContent className="p-6">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : positiveReviews ? (
            <>
              {/* Mots-clés positifs */}
              {positiveReviews.highlights?.common_words && positiveReviews.highlights.common_words.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-semibold mb-3">Mots-clés récurrents</h4>
                  <div className="flex flex-wrap gap-2">
                    {positiveReviews.highlights.common_words.map((word, index) => (
                      <Badge key={index} variant="secondary" className="text-sm">
                        {word.word} ({word.count})
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
    
              {/* Avis détaillés */}
              <div className="space-y-6">
                {positiveReviews.reviews.map((review) => (
                  <ReviewCard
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
              {positiveReviews.pagination.total_pages > 1 && (
                <div className="flex justify-between items-center pt-4 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePositiveReviewsPrevPage}
                    disabled={!positiveReviews.pagination.has_previous}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Précédent
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {positiveReviewsPage} sur {positiveReviews.pagination.total_pages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePositiveReviewsNextPage}
                    disabled={!positiveReviews.pagination.has_next}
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
              <p className="text-muted-foreground">
                Aucun avis positif pour le moment.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </TabsContent>
  );
}
