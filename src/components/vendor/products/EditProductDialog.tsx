import type { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { VendorProduct } from '@/services/vendorApi';

interface EditProductDialogProps {
  editDialogOpen: boolean;
  selectedProduct: VendorProduct;
  setEditDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toast: ReturnType<typeof useToast>['toast'];
  updateProduct: (productId: number, data: any) => Promise<any>;
}

export default function EditProductDialog({ editDialogOpen, selectedProduct, setEditDialogOpen, toast, updateProduct }: EditProductDialogProps) {
  return (
    <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Modifier le produit</DialogTitle>
          <DialogDescription>
            Modifiez les informations de votre produit
          </DialogDescription>
        </DialogHeader>
    
        {selectedProduct && (
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await updateProduct(selectedProduct.id, {
                  title: (e.target as any).title.value,
                  description: (e.target as any).description.value,
                  price: parseFloat((e.target as any).price.value),
                  available_quantity: parseInt((e.target as any).available_quantity.value),
                });
                toast({ title: "✅ Produit mis à jour", description: `"${selectedProduct.title}" a été modifié.` });
                setEditDialogOpen(false);
              } catch (err) {
                toast({ title: "❌ Erreur", description: "Impossible de modifier le produit.", variant: "destructive" });
              }
            }}
          >
            <div>
              <label className="block text-sm font-medium text-muted-foreground">Titre</label>
              <Input name="title" defaultValue={selectedProduct.title} required />
            </div>
    
            <div>
              <label className="block text-sm font-medium text-muted-foreground">Description</label>
              <Input name="description" defaultValue={selectedProduct.description} required />
            </div>
    
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground">Prix (XOF)</label>
                <Input name="price" type="number" defaultValue={selectedProduct.price} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground">Stock disponible</label>
                <Input name="available_quantity" type="number" defaultValue={selectedProduct.available_quantity} required />
              </div>
            </div>
    
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>Annuler</Button>
              <Button type="submit">Enregistrer les modifications</Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
