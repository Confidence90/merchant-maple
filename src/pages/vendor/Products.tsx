// src/pages/vendor/Products.tsx
import { useState } from "react";
import { Plus, Trash2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom"; 
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ProductStats } from "@/components/vendor/ProductStats";
import { useVendorProducts } from "@/hooks/useVendorProducts";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { VendorProduct } from "@/services/vendorApi";

import ProductsTableCard from '@/components/vendor/products/ProductsTableCard';
import ProductDetailsDialog from '@/components/vendor/products/ProductDetailsDialog';
import EditProductDialog from '@/components/vendor/products/EditProductDialog';
const statusColors = {
  active: "bg-success/10 text-success border-success/20",
  out_of_stock: "bg-destructive/10 text-destructive border-destructive/20",
  expired: "bg-muted text-muted-foreground border-border",
  sold: "bg-warning/10 text-warning border-warning/20",
};

const statusLabels = {
  active: "Actif",
  out_of_stock: "Rupture",
  expired: "Expiré",
  sold: "Vendu",
};

const conditionLabels = {
  new: "Neuf",
  used: "Occasion",
};

export default function Products() {
  const navigate = useNavigate(); //
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<VendorProduct | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<VendorProduct | null>(null);
  
  const { products, loading, error, deeleteProduct, updateProduct, toggleProductStatus } = useVendorProducts();
  const { toast } = useToast();
  const handleAddProduct = () => {
    navigate("/products/add");
  };
  // Filtrer les produits selon la recherche
  const filteredProducts = products.filter(product =>
    product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.category_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 🔥 ACTION: Voir les détails d'un produit
  const handleViewClick = (product: VendorProduct) => {
    setSelectedProduct(product);
    setViewDialogOpen(true);
  };

  // 🔥 ACTION: Modifier un produit
  const handleEditClick = (product: VendorProduct) => {
    setSelectedProduct(product);
    setEditDialogOpen(true);
  };
  

  // 🔥 ACTION: Supprimer un produit
  const handleDeleteClick = (product: VendorProduct) => {
    setProductToDelete(product);
    setDeleteDialogOpen(true);
  };

  /*const handleConfirmDelete = async () => {
    if (!productToDelete) return;

    try {
      await deleteProduct(productToDelete.id);
      toast({
        title: "✅ Produit supprimé",
        description: `"${productToDelete.title}" a été supprimé avec succès.`,
      });
    } catch (err) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de supprimer le produit.",
        variant: "destructive",
      });
    } finally {
      setDeleteDialogOpen(false);
      setProductToDelete(null);
    }
  };*/
  const handleConfirmDelete = async () => {
  if (!productToDelete) return;
  try {
    await deeleteProduct(productToDelete.id);
    toast({ title: '✅ Produit supprimé', description: `"${productToDelete.title}" supprimé avec succès.` });
  } catch (err) {
    toast({ title: '❌ Erreur', description: 'Impossible de supprimer le produit.', variant: 'destructive' });
  } finally {
    setDeleteDialogOpen(false);
    setProductToDelete(null);
  }
};

  // 🔥 ACTION: Changer le statut d'un produit
  /*const handleStatusChange = async (productId: number, newStatus: string) => {
    try {
      await updateProduct(productId, { status: newStatus });
      toast({
        title: "✅ Statut mis à jour",
        description: "Le statut du produit a été modifié.",
      });
    } catch (err) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de modifier le statut du produit.",
        variant: "destructive",
      });
    }
  };*/
  const handleStatusChange = async (productId: number, newStatus: 'active' | 'expired') => {
  try {
    await toggleProductStatus(productId, newStatus);
    toast({ title: '✅ Statut mis à jour', description: 'Le statut du produit a été modifié.' });
  } catch (err) {
    toast({ title: '❌ Erreur', description: 'Impossible de modifier le statut.', variant: 'destructive' });
  }
};

  // 🔥 ACTION: Exporter les produits
  const handleExportClick = () => {
    const csvContent = [
      ['ID', 'Titre', 'Catégorie', 'Prix', 'Stock', 'Ventes', 'Statut', 'Condition'],
      ...products.map(product => [
        product.id,
        product.title,
        product.category_name,
        `${product.price} XOF`,
        product.available_quantity,
        product.quantity_sold,
        statusLabels[product.status as keyof typeof statusLabels],
        conditionLabels[product.condition as keyof typeof conditionLabels]
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `produits-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "📤 Export réussi",
      description: `Vos ${products.length} produits ont été exportés en CSV.`,
    });
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-10 w-40" />
        </div>
        <Card className="shadow-md">
          <CardContent className="p-6">
            <Skeleton className="h-10 w-full mb-6" />
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Gestion des produits</h1>
          <p className="text-muted-foreground">Gérez votre catalogue de produits</p>
        </div>
        <Card className="p-6 text-center">
          <p className="text-destructive">{error}</p>
          <Button onClick={() => window.location.reload()} className="mt-4">
            Réessayer
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Gestion des produits</h1>
          <p className="text-muted-foreground">
            {products.length} produit(s) dans votre catalogue
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="gap-2"
            onClick={handleExportClick}
            disabled={products.length === 0}
          >
            <Download className="h-4 w-4" />
            Exporter
          </Button>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
          onClick={handleAddProduct}
          >
            <Plus className="h-4 w-4" />
            Ajouter un produit
          </Button>
        </div>
      </div>

      <ProductStats products={products} />

      <ProductsTableCard
        conditionLabels={conditionLabels}
        filteredProducts={filteredProducts}
        handleAddProduct={handleAddProduct}
        handleDeleteClick={handleDeleteClick}
        handleEditClick={handleEditClick}
        handleViewClick={handleViewClick}
        products={products}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        statusColors={statusColors}
        statusLabels={statusLabels}
      />

      {/* 🔥 DIALOG: Voir les détails d'un produit */}
      <ProductDetailsDialog
        conditionLabels={conditionLabels}
        handleEditClick={handleEditClick}
        selectedProduct={selectedProduct}
        setViewDialogOpen={setViewDialogOpen}
        statusColors={statusColors}
        statusLabels={statusLabels}
        viewDialogOpen={viewDialogOpen}
      />

      {/* 🔥 DIALOG: Modifier un produit (version basique) */}
      {/* 🔥 DIALOG: Modifier un produit */}
<EditProductDialog
  editDialogOpen={editDialogOpen}
  selectedProduct={selectedProduct}
  setEditDialogOpen={setEditDialogOpen}
  toast={toast}
  updateProduct={updateProduct}
/>

      {/* 🔥 DIALOG: Confirmation de suppression */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr de vouloir supprimer ce produit ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le produit "{productToDelete?.title}" sera définitivement supprimé de votre catalogue.
              {productToDelete && productToDelete.quantity_sold > 0 && (
                <div className="mt-2 p-2 bg-warning/10 border border-warning/20 rounded">
                  ⚠️ Attention : Ce produit a déjà été vendu {productToDelete.quantity_sold} fois.
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Supprimer définitivement
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}