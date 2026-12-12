import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Edit, Eye, Plus, Search, Trash2, Upload } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { VendorProduct } from '@/services/vendorApi';

interface ProductsTableCardProps {
  conditionLabels: { new: string; used: string; };
  filteredProducts: VendorProduct[];
  handleAddProduct: () => void;
  handleDeleteClick: (product: VendorProduct) => void;
  handleEditClick: (product: VendorProduct) => void;
  handleViewClick: (product: VendorProduct) => void;
  products: VendorProduct[];
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  statusColors: { active: string; out_of_stock: string; expired: string; sold: string; };
  statusLabels: { active: string; out_of_stock: string; expired: string; sold: string; };
}

export default function ProductsTableCard({ conditionLabels, filteredProducts, handleAddProduct, handleDeleteClick, handleEditClick, handleViewClick, products, searchQuery, setSearchQuery, statusColors, statusLabels }: ProductsTableCardProps) {
  return (
    <Card className="shadow-md">
      <CardContent className="p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Rechercher un produit par titre, description ou catégorie..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
    
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {products.length === 0 ? "Aucun produit" : "Aucun résultat"}
            </h3>
            <p className="text-muted-foreground mb-4">
              {products.length === 0 
                ? "Commencez par ajouter votre premier produit à votre catalogue."
                : "Aucun produit ne correspond à votre recherche."
              }
            </p>
            {products.length === 0 && (
              <Button className="gap-2" onClick={handleAddProduct}>
                <Plus className="h-4 w-4" />
                Ajouter votre premier produit
              </Button>
            )}
          </div>
        ) : (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produit</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>Prix</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Ventes</TableHead>
                  <TableHead>Condition</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow key={product.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {product.images && product.images.length > 0 ? (
                          <img
                            src={product.images[0].image}
                            alt={product.title}
                            className="h-10 w-10 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                            <span className="text-xs text-muted-foreground">No img</span>
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-foreground">{product.title}</p>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {product.description}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{product.category_name}</TableCell>
                    <TableCell className="font-semibold">
                      {product.price.toLocaleString()} XOF
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className={product.is_out_of_stock ? "text-destructive font-medium" : ""}>
                          {product.available_quantity} dispo.
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {product.quantity} au total
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">{product.quantity_sold}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {conditionLabels[product.condition as keyof typeof conditionLabels] || product.condition}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={statusColors[product.status as keyof typeof statusColors] || "bg-muted text-muted-foreground border-border"}
                      >
                        {statusLabels[product.status as keyof typeof statusLabels] || product.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* 🔥 BOUTON VOIR */}
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleViewClick(product)}
                          title="Voir les détails"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        
                        {/* 🔥 BOUTON MODIFIER */}
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleEditClick(product)}
                          title="Modifier le produit"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        
                        {/* 🔥 BOUTON SUPPRIMER */}
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleDeleteClick(product)}
                          title="Supprimer le produit"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
