import { Upload } from 'lucide-react';

interface ListingPreviewProps {
  categories: any[];
  findParentCategoryName: (subcategoryId: string) => any;
  formValues: { title: string; description: string; price: number; quantity: number; type: string; condition: string; location: string; category: string; is_featured: boolean; images: any[]; };
  getCategoryIcon: (categoryName: string) => string;
  previewImageIndex: number;
  selectedImages: string[];
}

export default function ListingPreview({ categories, findParentCategoryName, formValues, getCategoryIcon, previewImageIndex, selectedImages }: ListingPreviewProps) {
  return (
    <div className="w-full lg:w-96 bg-white rounded-xl shadow-lg overflow-hidden h-fit sticky top-8">
    <div className="p-6">
    <h2 className="text-xl font-bold mb-4">Aperçu de l'annonce</h2>
    <div className="space-y-4">
    {/* Image d'aperçu */}
    <div className="relative h-48 bg-gray-100 rounded-lg overflow-hidden">
    {selectedImages.length > 0 ? (
    <img
      src={selectedImages[previewImageIndex]}
      alt="Preview"
      className="w-full h-full object-contain bg-white rounded-lg"
    />
    ) : (
    <div className="w-full h-full flex items-center justify-center text-gray-400">
    <Upload className="w-12 h-12" />
    </div>
    )}
    </div>
    
    {/* Contenu de l'aperçu */}
    <div>
    <h3 className="font-bold text-lg">
    {formValues.title || "Titre de l'annonce"}
    </h3>
    <p className="text-gray-600 text-sm mt-1">
    {formValues.location || "Localisation"}
    </p>
    <p className="text-gray-500 text-sm mt-2 line-clamp-2">
    {formValues.description || "Description de l'annonce"}
    </p>
    <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
    <span>📦 Quantité :</span>
    <span className="font-medium">{formValues.quantity || 1}</span>
    </div>
    
    {/* Affichage de la catégorie avec icône */}
    {formValues.category && (
    <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
    <span>📁 Catégorie :</span>
    <span className="font-medium">
    {getCategoryIcon(findParentCategoryName(formValues.category))} 
    {categories.find(cat => 
    cat.id.toString() === formValues.category || 
    (cat.subcategories && cat.subcategories.some((sub: any) => sub.id.toString() === formValues.category))
    )?.name || formValues.category}
    </span>
    </div>
    )}
    
    <div className="mt-3 flex justify-between items-center">
    <span className="font-bold text-blue-600">
    {formValues.price ? `${Number(formValues.price).toLocaleString()} FCFA` : "Prix"}
    </span>
    <div className="flex items-center gap-2">
    <span className="text-xs bg-gray-100 px-2 py-1 rounded-full text-gray-600">
    {formValues.type === "rental" ? "À louer" : "À vendre"}
    </span>
    <span className="text-xs bg-green-100 px-2 py-1 rounded-full text-green-600">
    {formValues.condition === "new" ? "Neuf" : "Occasion"}
    </span>
    </div>
    </div>
    </div>
    </div>
    </div>
    </div>
  );
}
