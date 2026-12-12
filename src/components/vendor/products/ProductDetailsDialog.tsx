import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { VendorProduct } from '@/services/vendorApi';

interface ProductDetailsDialogProps {
  conditionLabels: { new: string; used: string; };
  handleEditClick: (product: VendorProduct) => void;
  selectedProduct: VendorProduct;
  setViewDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  statusColors: { active: string; out_of_stock: string; expired: string; sold: string; };
  statusLabels: { active: string; out_of_stock: string; expired: string; sold: string; };
  viewDialogOpen: boolean;
}

export default function ProductDetailsDialog({ conditionLabels, handleEditClick, selectedProduct, setViewDialogOpen, statusColors, statusLabels, viewDialogOpen }: ProductDetailsDialogProps) {
  return (
    <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Détails du produit</DialogTitle>
          <DialogDescription>
            Informations complètes sur votre produit
          </DialogDescription>
        </DialogHeader>
        {selectedProduct && (
          <div className="space-y-4">
            <div className="flex gap-4">
              {selectedProduct.images && selectedProduct.images.length > 0 ? (
                <img
                  src={selectedProduct.images[0].image}
                  alt={selectedProduct.title}
                  className="h-32 w-32 rounded-lg object-cover"
                />
              ) : (
                <div className="h-32 w-32 rounded-lg bg-muted flex items-center justify-center">
                  <span className="text-sm text-muted-foreground">Aucune image</span>
                </div>
              )}
              <div className="flex-1">
                <h3 className="text-xl font-bold">{selectedProduct.title}</h3>
                <p className="text-muted-foreground">{selectedProduct.description}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Catégorie</p>
                <p className="font-medium">{selectedProduct.category_name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Prix</p>
                <p className="font-medium">{selectedProduct.price.toLocaleString()} XOF</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Stock disponible</p>
                <p className="font-medium">{selectedProduct.available_quantity}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ventes</p>
                <p className="font-medium">{selectedProduct.quantity_sold}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Condition</p>
                <Badge variant="outline">
                  {conditionLabels[selectedProduct.condition as keyof typeof conditionLabels]}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Statut</p>
                <Badge 
                  variant="outline" 
                  className={statusColors[selectedProduct.status as keyof typeof statusColors]}
                >
                  {statusLabels[selectedProduct.status as keyof typeof statusLabels]}
                </Badge>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 pt-4">
              <Button 
                variant="outline" 
                onClick={() => setViewDialogOpen(false)}
              >
                Fermer
              </Button>
              <Button 
                onClick={() => {
                  setViewDialogOpen(false);
                  handleEditClick(selectedProduct);
                }}
              >
                Modifier le produit
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
