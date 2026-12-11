// Cartes d'avis de la page Avis clients (tous les avis / avis en attente de réponse).
import { MessageSquare, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Composant pour une carte d'avis
interface ReviewCardProps {
  review: any;
  onReply: () => void;
}

export function ReviewCard({ review, onReply }: ReviewCardProps) {
  const initials = review.reviewer_public_info?.full_name
    ? review.reviewer_public_info.full_name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
    : '??';

  return (
    <div className="p-4 rounded-lg bg-muted/30 space-y-3 hover:bg-muted/50 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Avatar>
            {review.reviewer_public_info?.avatar ? (
              <AvatarImage 
                src={review.reviewer_public_info.avatar} 
                alt={review.reviewer_public_info.full_name}
              />
            ) : null}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-foreground">
              {review.reviewer_public_info?.full_name || 'Anonyme'}
            </p>
            <p className="text-sm text-muted-foreground">
              {review.reviewer_public_info?.location_display || 'Localisation inconnue'}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 mb-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < review.rating
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <p className="text-xs text-muted-foreground">
              {review.time_ago || 'Récemment'}
            </p>
            {review.is_verified_purchase && (
              <Badge variant="secondary" className="text-xs h-5">
                ✓ Vérifié
              </Badge>
            )}
          </div>
        </div>
      </div>

      <p className="text-sm text-foreground">{review.comment}</p>

      {review.seller_reply ? (
        <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
          <div className="flex items-center gap-2 mb-2">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-xs bg-blue-100 text-blue-800">VOUS</AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium text-foreground">Votre réponse</span>
            <span className="text-xs text-muted-foreground">
              {review.reply_date ? new Date(review.reply_date).toLocaleDateString('fr-FR') : ''}
            </span>
          </div>
          <p className="text-sm text-foreground">{review.seller_reply}</p>
        </div>
      ) : (
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-2 mt-2"
          onClick={onReply}
        >
          <MessageSquare className="h-4 w-4" />
          Répondre
        </Button>
      )}
    </div>
  );
}

// Composant pour les avis en attente
interface PendingReviewCardProps {
  review: any;
  onReply: () => void;
}

export function PendingReviewCard({ review, onReply }: PendingReviewCardProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high': return 'Haute priorité';
      case 'medium': return 'Moyenne';
      default: return 'Basse';
    }
  };

  const initials = review.reviewer_public_info?.full_name
    ? review.reviewer_public_info.full_name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
    : '??';

  return (
    <div className="p-4 rounded-lg border space-y-3 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Avatar>
            {review.reviewer_public_info?.avatar ? (
              <AvatarImage 
                src={review.reviewer_public_info.avatar} 
                alt={review.reviewer_public_info.full_name}
              />
            ) : null}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-foreground">
                {review.reviewer_public_info?.full_name || 'Anonyme'}
              </p>
              <Badge 
                className={cn("text-xs", getPriorityColor(review.priority))}
              >
                {getPriorityLabel(review.priority)}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              En attente depuis {review.waiting_days} jour{review.waiting_days > 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 mb-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < review.rating
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{review.time_ago || 'Récemment'}</p>
        </div>
      </div>

      <p className="text-sm text-foreground">{review.comment}</p>

      <div className="flex justify-between items-center pt-2">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {review.rating} ★
          </Badge>
          {review.is_verified_purchase && (
            <Badge variant="secondary" className="text-xs">
              ✓ Achat vérifié
            </Badge>
          )}
        </div>
        <Button 
          size="sm" 
          className="gap-2"
          onClick={onReply}
        >
          <MessageSquare className="h-4 w-4" />
          Répondre maintenant
        </Button>
      </div>
    </div>
  );
}