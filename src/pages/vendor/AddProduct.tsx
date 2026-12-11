// pages/AddProduct.tsx - CODE COMPLET CORRIGÉ
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { ShieldAlert, Store } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import VendorPermissionGuard from '@/components/VendorPermissionGuard';
import { useVendorPermission } from '@/hooks/useVendorPermission';
import { API_BASE_URL } from '@/config/api';
import { getAccessToken } from '@/lib/auth';

import ProductBasicInfoStep from '@/components/vendor/add-product/ProductBasicInfoStep';
import SuggestedCategories from '@/components/vendor/add-product/SuggestedCategories';
import ProductImagesField from '@/components/vendor/add-product/ProductImagesField';
import ListingPreview from '@/components/vendor/add-product/ListingPreview';
// Schéma de validation
const formSchema = z.object({
title: z.string().min(1, { message: "Le titre est requis" }),
description: z.string().min(1, { message: "La description est requise" }),
price: z.coerce.number().min(1, { message: "Le prix est requis" }),
quantity: z.coerce.number().min(1, { message: "La quantité doit être au moins 1" }),
type: z.enum(["sale", "rental"], { required_error: "Le type est requis" }),
condition: z.enum(["new", "used"], { required_error: "L'état est requis" }),
location: z.string().min(1, { message: "La localisation est requise" }),
category: z.string().min(1, { message: "La catégorie est requise" }),
is_featured: z.boolean().optional(),
images: z.any().refine((files) => files && files.length > 0, { 
message: "Ajoutez au moins une image." 
})
});

const categoryIcons = {
Electronique: '📱',
Véhicules: '🚗',
Immobilier: '🏠',
Mode: '👗',
'Sports & Loisirs': '⚽',
Enfants: '👶',
'Santé & Beauté': '💅',
Emplois: '💼',
Apprentissage: '🎓',
Service: '🤝',
Alimentation: '🍎',
Animaux: '🐾',
};

export default function AddProduct() {
const navigate = useNavigate();
const [selectedImages, setSelectedImages] = useState<string[]>([]);
const [previewImageIndex, setPreviewImageIndex] = useState(0);
const [isSubmitting, setIsSubmitting] = useState(false);
const [categories, setCategories] = useState<any[]>([]);
const { permission, checkPermission } = useVendorPermission();

const {
register,
handleSubmit,
formState: { errors },
reset,
setValue,
watch
} = useForm({
resolver: zodResolver(formSchema),
defaultValues: {
title: "",
description: "",
price: 0,
quantity: 1,
type: "sale",
condition: "new",
location: "",
category: "",
is_featured: false,
images: [],
},
});

useEffect(() => {
const fetchCategories = async () => {
try {
const response = await fetch(`${API_BASE_URL}/categories`);
const data = await response.json();
const cats = Array.isArray(data) ? data : data.results;
setCategories(cats || []);
} catch (error) {
console.error("Erreur lors du chargement des catégories", error);
setCategories([]);
}
};

fetchCategories();
}, []);

const suggestedCategories = [
{ name: "Électronique", icon: "📱" },
{ name: "Mobilier", icon: "🪑" },
{ name: "Vêtements", icon: "👕" },
{ name: "Livres", icon: "📚" },
{ name: "Sports", icon: "⚽" }
];

const onSubmit = async (data: any) => {
// Vérification finale des permissions avant soumission
const hasPermission = await checkPermission(true);
if (!hasPermission) {
return;
}

setIsSubmitting(true);
try {
const formData = new FormData();
// Ajouter les champs du formulaire
Object.entries(data).forEach(([key, value]) => {
if (key === "images") {
Array.from(value as FileList).forEach((file) => formData.append("images", file as Blob));
} else {
formData.append(key, String(value));
}
});

const token = getAccessToken();
const response = await fetch(`${API_BASE_URL}/listings/listings/`, {
method: 'POST',
headers: {
Authorization: token ? `Bearer ${token}` : '',
},
body: formData,
});

if (!response.ok) {
const errorData = await response.json();
// Gestion spécifique des erreurs de permission
if (response.status === 403) {
throw new Error("Accès refusé. Vérifiez votre statut vendeur.");
}
throw new Error(errorData.detail || errorData.error || "Erreur lors de la publication");
}

toast({
title: "Succès",
description: "Produit ajouté avec succès !",
});
reset();
setSelectedImages([]);
navigate('/products');
} catch (error: any) {
toast({
title: "Erreur",
description: error.message || "Impossible de publier le produit.",
variant: "destructive",
});
} finally {
setIsSubmitting(false);
}
};

const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
const files = Array.from(e.target.files || []);
setValue("images", files);
setSelectedImages(files.map(file => URL.createObjectURL(file)));
setPreviewImageIndex(0);
};

const formValues = watch();

// Fonction pour obtenir l'icône d'une catégorie
const getCategoryIcon = (categoryName: string) => {
return categoryIcons[categoryName as keyof typeof categoryIcons] || '';
};

// Fonction pour trouver le nom de la catégorie parente
const findParentCategoryName = (subcategoryId: string) => {
for (const category of categories) {
if (category.subcategories) {
const subcategory = category.subcategories.find((sub: any) => sub.id.toString() === subcategoryId);
if (subcategory) {
return category.name;
}
}
if (category.id.toString() === subcategoryId) {
return category.name;
}
}
return '';
};

// Bannière de statut vendeur
const StatusBanner = () => {
if (!permission) return null;

if (permission.can_create_listings) {
return (
<div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
<div className="flex items-center gap-3">
<div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
<ShieldAlert className="h-4 w-4 text-green-600" />
</div>
<div>
<h3 className="font-medium text-green-800">Statut vendeur vérifié</h3>
<p className="text-sm text-green-600">
Vous pouvez publier des annonces en tant que vendeur
</p>
</div>
</div>
</div>
);
}

return (
<div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
<div className="flex items-center gap-3">
<div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
<Store className="h-4 w-4 text-yellow-600" />
</div>
<div>
<h3 className="font-medium text-yellow-800">Permission limitée</h3>
<p className="text-sm text-yellow-600">
{permission.reasons.join(', ')}
</p>
</div>
</div>
</div>
);
};

return (
<VendorPermissionGuard>
<div className="min-h-screen bg-slate-50">
{/* Contenu principal du formulaire */}
<div className="container mx-auto px-6 py-8">
<div className="flex flex-col lg:flex-row gap-8">
{/* Colonne de gauche - Formulaire */}
<div className="flex-1 bg-white rounded-xl shadow-lg overflow-hidden">
<div className="p-6">
<h1 className="text-3xl font-bold text-gray-900 mb-2">Publier votre annonce</h1>
<p className="text-gray-600 mb-6">
Remplissez les informations de votre produit pour le mettre en vente
</p>
{/* Bannière de statut */}
<StatusBanner />

{/* Étape 1 : Informations de base */}
<ProductBasicInfoStep
  categories={categories}
  errors={errors}
  getCategoryIcon={getCategoryIcon}
  register={register}
/>

{/* Catégories suggérées */}
<SuggestedCategories
  categories={categories}
  setValue={setValue}
  suggestedCategories={suggestedCategories}
/>

{/* Case à cocher "En vedette" */}
<div className="mb-8">
<label className="flex items-center gap-3">
<input
type="checkbox"
{...register("is_featured")}
className="w-5 h-5 rounded border-2 border-blue-500 text-blue-600 focus:ring-blue-500"
/>
<span className="text-sm font-medium">Mettre cette annonce en avant</span>
</label>
</div>

{/* Téléchargement d'images */}
<ProductImagesField
  errors={errors}
  handleImageChange={handleImageChange}
  previewImageIndex={previewImageIndex}
  selectedImages={selectedImages}
  setPreviewImageIndex={setPreviewImageIndex}
  setSelectedImages={setSelectedImages}
/>

{/* Bouton de soumission */}
<div className="flex justify-end">
<button
type="submit"
onClick={handleSubmit(onSubmit)}
disabled={isSubmitting || !permission?.can_create_listings}
className="px-6 py-3 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
title={!permission?.can_create_listings ? "Permission vendeur requise" : ""}
>
{isSubmitting ? (
<span className="flex items-center gap-2">
<svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
</svg>
Publication...
</span>
) : (
"Publier l'annonce"
)}
</button>
</div>
</div>
</div>

{/* Colonne de droite - Aperçu */}
<ListingPreview
  categories={categories}
  findParentCategoryName={findParentCategoryName}
  formValues={formValues}
  getCategoryIcon={getCategoryIcon}
  previewImageIndex={previewImageIndex}
  selectedImages={selectedImages}
/>
</div>
</div>
</div>
</VendorPermissionGuard>
);
}
