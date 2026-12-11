import type { FieldErrors } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Upload, X } from 'lucide-react';

interface ProductImagesFieldProps {
  errors: FieldErrors<{ title: string; description: string; price: number; quantity: number; type: string; condition: string; location: string; category: string; is_featured: boolean; images: any[]; }>;
  handleImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  previewImageIndex: number;
  selectedImages: string[];
  setPreviewImageIndex: React.Dispatch<React.SetStateAction<number>>;
  setSelectedImages: React.Dispatch<React.SetStateAction<string[]>>;
}

export default function ProductImagesField({ errors, handleImageChange, previewImageIndex, selectedImages, setPreviewImageIndex, setSelectedImages }: ProductImagesFieldProps) {
  return (
    <div className="mb-8">
    <h3 className="text-lg font-bold mb-3">Images *</h3>
    <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
    <input
    type="file"
    multiple
    accept="image/*"
    onChange={handleImageChange}
    className="hidden"
    id="image-upload"
    />
    <label
    htmlFor="image-upload"
    className="cursor-pointer flex flex-col items-center justify-center gap-3"
    >
    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
    <Upload className="w-6 h-6 text-blue-600" />
    </div>
    <div>
    <p className="font-medium">Glissez-déposez vos images ici</p>
    <p className="text-sm text-gray-500">ou cliquez pour sélectionner</p>
    </div>
    <button
    type="button"
    className="px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-medium hover:bg-blue-100"
    >
    Télécharger
    </button>
    </label>
    </div>
    {errors.images && <p className="mt-2 text-sm text-red-600 text-center">{errors.images.message}</p>}
    
    {/* Aperçu des images */}
    {selectedImages.length > 0 && (
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
        {selectedImages.map((src, index) => (
          <div
            key={index}
            className={`relative group cursor-pointer bg-gray-50 border rounded-lg flex items-center justify-center overflow-hidden ${
              previewImageIndex === index ? 'ring-2 ring-primary ring-offset-2' : ''
            }`}
            onClick={() => setPreviewImageIndex(index)}
          >
            <img
              src={src}
              alt={`Preview ${index}`}
              className="max-h-32 object-contain rounded-lg transition-transform duration-200 group-hover:scale-105"
            />
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6"
              onClick={(e) => {
                e.stopPropagation();
                const newImages = [...selectedImages];
                newImages.splice(index, 1);
                setSelectedImages(newImages);
                if (previewImageIndex >= newImages.length) {
                  setPreviewImageIndex(Math.max(0, newImages.length - 1));
                }
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    )}
    
    </div>
  );
}
