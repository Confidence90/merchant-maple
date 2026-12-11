import type { UseFormSetValue } from 'react-hook-form';
interface SuggestedCategoriesProps {
  categories: any[];
  setValue: UseFormSetValue<{ title: string; description: string; price: number; quantity: number; type: string; condition: string; location: string; category: string; is_featured: boolean; images: any[]; }>;
  suggestedCategories: { name: string; icon: string; }[];
}

export default function SuggestedCategories({ categories, setValue, suggestedCategories }: SuggestedCategoriesProps) {
  return (
    <div className="mb-8">
    <h3 className="text-lg font-bold mb-3">Catégories suggérées</h3>
    <div className="flex flex-wrap gap-2">
    {suggestedCategories.map((cat, index) => (
    <button
    key={index}
    type="button"
    onClick={() => {
    // Trouver la catégorie correspondante dans les catégories récupérées
    const matchingCategory = categories.find(c => 
    c.name.toLowerCase().includes(cat.name.toLowerCase()) ||
    cat.name.toLowerCase().includes(c.name.toLowerCase())
    );
    if (matchingCategory) {
    setValue("category", matchingCategory.id.toString());
    }
    }}
    className="flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full text-sm font-medium hover:bg-blue-100"
    >
    <span>{cat.icon}</span>
    <span>{cat.name}</span>
    </button>
    ))}
    </div>
    </div>
  );
}
