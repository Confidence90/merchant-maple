// src/pages/vendor/Reviews.tsx (version corrigée)
import { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, Download, RefreshCw, AlertCircle } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useSellerReviews } from '@/hooks/useSellerReviews';
import { ReplyDialog } from '@/components/reviews/ReplyDialog';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

import ReviewStatsCards from '@/components/reviews/ReviewStatsCards';
import AllReviewsTab from '@/components/reviews/AllReviewsTab';
import PositiveReviewsTab from '@/components/reviews/PositiveReviewsTab';
import PendingReviewsTab from '@/components/reviews/PendingReviewsTab';
import ReviewAnalyticsTab from '@/components/reviews/ReviewAnalyticsTab';
export default function Reviews() {
  const {
    averageRating,
    positiveReviews,
    pendingReviews,
    allReviews,
    loading,
    error,
    allReviewsPage,
    positiveReviewsPage,
    pendingReviewsPage,
    refreshAll,
    replyToReview,
    exportReviews,
    goToAllReviewsPage,
    goToPositiveReviewsPage,
    goToPendingReviewsPage,
  } = useSellerReviews();

  const [activeTab, setActiveTab] = useState('all');
  const [replyDialogOpen, setReplyDialogOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<number | null>(null);

  // Gérer la réponse à un avis
  const handleReply = async (reviewId: number, reply: string) => {
    try {
      await replyToReview(reviewId, reply);
      toast.success('Réponse envoyée avec succès');
      setReplyDialogOpen(false);
    } catch {
      toast.error('Erreur lors de l\'envoi de la réponse');
    }
  };

  // Gérer l'export
  const handleExport = async () => {
    try {
      await exportReviews();
      toast.success('Export réussi');
    } catch {
      toast.error('Erreur lors de l\'export');
    }
  };

  // Navigation pagination
  const handleAllReviewsPrevPage = () => {
    if (allReviews?.pagination.has_previous) {
      goToAllReviewsPage(allReviewsPage - 1);
    }
  };

  const handleAllReviewsNextPage = () => {
    if (allReviews?.pagination.has_next) {
      goToAllReviewsPage(allReviewsPage + 1);
    }
  };

  const handlePositiveReviewsPrevPage = () => {
    if (positiveReviews?.pagination.has_previous) {
      goToPositiveReviewsPage(positiveReviewsPage - 1);
    }
  };

  const handlePositiveReviewsNextPage = () => {
    if (positiveReviews?.pagination.has_next) {
      goToPositiveReviewsPage(positiveReviewsPage + 1);
    }
  };

  const handlePendingReviewsPrevPage = () => {
    if (pendingReviews?.pagination.has_previous) {
      goToPendingReviewsPage(pendingReviewsPage - 1);
    }
  };

  const handlePendingReviewsNextPage = () => {
    if (pendingReviews?.pagination.has_next) {
      goToPendingReviewsPage(pendingReviewsPage + 1);
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <p className="text-lg font-semibold text-destructive">{error}</p>
        <Button onClick={refreshAll}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Réessayer
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Avis clients</h1>
          <p className="text-muted-foreground">Consultez et répondez aux avis sur vos produits et votre boutique</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={refreshAll}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Button 
            variant="outline" 
            onClick={handleExport}
            disabled={loading}
          >
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
        </div>
      </div>

      {/* Statistiques */}
      {loading ? (
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="shadow-md">
              <CardContent className="p-6">
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : averageRating && (
        <ReviewStatsCards
          averageRating={averageRating}
          pendingReviews={pendingReviews}
        />
      )}

      {/* Distribution des notes */}
      {!loading && averageRating && (
        <Card className="shadow-md">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Distribution des notes</h3>
            <div className="space-y-3">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count = averageRating.distribution[rating] || 0;
                const total = averageRating.summary.total_reviews;
                const percentage = total > 0 ? (count / total) * 100 : 0;
                
                return (
                  <div key={rating} className="flex items-center gap-4">
                    <div className="flex items-center gap-1 w-20">
                      <span className="text-sm font-medium w-4">{rating}</span>
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs text-muted-foreground ml-1">
                        ({count})
                      </span>
                    </div>
                    <Progress 
                      value={percentage} 
                      className="flex-1 h-3"
                    />
                    <span className="text-sm text-muted-foreground w-12 text-right">
                      {percentage.toFixed(0)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Onglets */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">Tous les avis</TabsTrigger>
          <TabsTrigger value="positive">Avis positifs</TabsTrigger>
          <TabsTrigger value="pending">En attente</TabsTrigger>
          <TabsTrigger value="stats">Statistiques</TabsTrigger>
        </TabsList>

        {/* Tous les avis */}
        <AllReviewsTab
          allReviews={allReviews}
          allReviewsPage={allReviewsPage}
          handleAllReviewsNextPage={handleAllReviewsNextPage}
          handleAllReviewsPrevPage={handleAllReviewsPrevPage}
          loading={loading}
          setReplyDialogOpen={setReplyDialogOpen}
          setSelectedReview={setSelectedReview}
        />

        {/* Avis positifs */}
        <PositiveReviewsTab
          handlePositiveReviewsNextPage={handlePositiveReviewsNextPage}
          handlePositiveReviewsPrevPage={handlePositiveReviewsPrevPage}
          loading={loading}
          positiveReviews={positiveReviews}
          positiveReviewsPage={positiveReviewsPage}
          setReplyDialogOpen={setReplyDialogOpen}
          setSelectedReview={setSelectedReview}
        />

        {/* En attente */}
        <PendingReviewsTab
          handlePendingReviewsNextPage={handlePendingReviewsNextPage}
          handlePendingReviewsPrevPage={handlePendingReviewsPrevPage}
          loading={loading}
          pendingReviews={pendingReviews}
          pendingReviewsPage={pendingReviewsPage}
          setReplyDialogOpen={setReplyDialogOpen}
          setSelectedReview={setSelectedReview}
        />

        {/* Statistiques détaillées */}
        <ReviewAnalyticsTab
          allReviews={allReviews}
          averageRating={averageRating}
          loading={loading}
        />
      </Tabs>

      {/* Dialogue de réponse */}
      <ReplyDialog
        open={replyDialogOpen}
        onOpenChange={setReplyDialogOpen}
        reviewId={selectedReview}
        onReply={handleReply}
        loading={loading}
        suggestedResponses={pendingReviews?.suggested_responses || []}
      />
    </div>
  );
}
