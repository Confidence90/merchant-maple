import type { FieldErrors, UseFormRegister } from 'react-hook-form';
interface ProductBasicInfoStepProps {
  categories: any[];
  errors: FieldErrors<{ title: string; description: string; price: number; quantity: number; type: string; condition: string; location: string; category: string; is_featured: boolean; images: any[]; }>;
  getCategoryIcon: (categoryName: string) => string;
  register: UseFormRegister<{ title: string; description: string; price: number; quantity: number; type: string; condition: string; location: string; category: string; is_featured: boolean; images: any[]; }>;
}

export default function ProductBasicInfoStep({ categories, errors, getCategoryIcon, register }: ProductBasicInfoStepProps) {
  return (
    <div className="mb-8">
    <h3 className="text-lg font-bold mb-4">Étape 1 : Informations de base</h3>
    <div className="space-y-5">
    {/* Titre */}
    <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">Titre *</label>
    <input
    {...register("title")}
    placeholder="Entrez le titre de l'annonce"
    className={`w-full px-4 py-3 rounded-xl border ${errors.title ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
    />
    {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
    </div>
    
    {/* Description */}
    <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
    <textarea
    {...register("description")}
    rows={4}
    placeholder="Décrivez votre article en détail..."
    className={`w-full px-4 py-3 rounded-xl border ${errors.description ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
    />
    {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>}
    </div>
    
    {/* Prix, Quantité et Localisation */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
    <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">Prix (FCFA) *</label>
    <input
    type="number"
    {...register("price")}
    placeholder="1000000"
    className={`w-full px-4 py-3 rounded-xl border ${errors.price ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
    />
    {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>}
    </div>
    
    <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">Quantité *</label>
    <input
    type="number"
    {...register("quantity")}
    placeholder="1"
    min="1"
    className={`w-full px-4 py-3 rounded-xl border ${errors.quantity ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
    />
    {errors.quantity && <p className="mt-1 text-sm text-red-600">{errors.quantity.message}</p>}
    </div>
    
    <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">Localisation *</label>
    <input
    {...register("location")}
    placeholder="Ex: Koulikoro, Bamako"
    className={`w-full px-4 py-3 rounded-xl border ${errors.location ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
    />
    {errors.location && <p className="mt-1 text-sm text-red-600">{errors.location.message}</p>}
    </div>
    </div>
    
    {/* Type et État */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
    <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
    <select
    {...register("type")}
    className={`w-full px-4 py-3 rounded-xl border ${errors.type ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
    >
    <option value="sale">À vendre</option>
    <option value="rental">À louer</option>
    </select>
    {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>}
    </div>
    
    <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">État *</label>
    <select
    {...register("condition")}
    className={`w-full px-4 py-3 rounded-xl border ${errors.condition ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
    >
    <option value="new">Neuf</option>
    <option value="used">Occasion</option>
    </select>
    {errors.condition && <p className="mt-1 text-sm text-red-600">{errors.condition.message}</p>}
    </div>
    </div>
    
    {/* Catégorie */}
    <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie *</label>
    <select
    {...register("category")}
    className={`w-full px-4 py-3 rounded-xl border ${errors.category ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
    >
    <option value="">Sélectionnez une catégorie</option>
    {categories.map(cat => (
    cat.subcategories && cat.subcategories.length > 0 ? (
    <optgroup key={cat.id} label={cat.name}>
    {cat.subcategories.map((sub: any) => (
    <option key={sub.id} value={sub.id.toString()}>
    {getCategoryIcon(cat.name)} {sub.name}
    </option>
    ))}
    </optgroup>
    ) : (
    <option key={cat.id} value={cat.id.toString()}>
    {getCategoryIcon(cat.name)} {cat.name}
    </option>
    )
    ))}
    </select>
    {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>}
    </div>
    </div>
    </div>
  );
}
