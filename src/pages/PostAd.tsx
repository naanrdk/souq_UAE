import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { useAuth } from '../lib/useAuth';
import { EMIRATES, CATEGORIES } from '../constants';
import { Camera, Loader2, X } from 'lucide-react';
import { cn } from '../lib/utils';

const schema = z.object({
  title: z.string().min(5).max(100),
  description: z.string().min(20).max(5000),
  price: z.number().min(0),
  isNegotiable: z.boolean(),
  category: z.string(),
  emirate: z.string(),
  area: z.string().min(2),
  phoneNumber: z.string().optional()
});

type FormData = z.infer<typeof schema>;

export default function PostAd() {
  const { t } = useTranslation();
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      isNegotiable: false,
      price: 0
    }
  });

  if (!user) {
    return (
      <div className="container py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Please login to post an ad</h2>
        <button onClick={login} className="bg-primary text-white px-8 py-3 rounded-xl font-bold">
          Login with Google
        </button>
      </div>
    );
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (images.length + files.length > 10) {
      alert("Maximum 10 images allowed");
      return;
    }
    
    setImages(prev => [...prev, ...files]);
    const newPreviews = files.map(file => URL.createObjectURL(file as unknown as Blob));
    setPreviews(prev => [...prev, ...newPreviews]);
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: FormData) => {
    setUploading(true);
    try {
      const imageUrls = await Promise.all(
        images.map(async (image) => {
          const storageRef = ref(storage, `listings/${Date.now()}-${image.name}`);
          await uploadBytes(storageRef, image);
          return getDownloadURL(storageRef);
        })
      );

      const listingData = {
        ...data,
        images: imageUrls,
        sellerId: user.uid,
        sellerName: user.displayName,
        sellerPhoto: user.photoURL,
        status: 'active',
        views: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const docRef = await addDoc(collection(db, 'listings'), {
        ...listingData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      navigate(`/listing/${docRef.id}`);
    } catch (error) {
      console.error("Error posting ad:", error);
      alert("Failed to post ad. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container py-12 max-w-3xl">
      <h1 className="text-3xl font-bold mb-8">{t('post_ad')}</h1>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 bg-white p-8 rounded-3xl border shadow-sm">
        {/* Images */}
        <div className="space-y-4">
          <label className="block font-bold text-gray-700">Photos (Up to 10)</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {previews.map((preview, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden border">
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                <button 
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            {previews.length < 10 && (
              <label className="aspect-square rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-all">
                <Camera className="w-8 h-8 text-gray-400 mb-2" />
                <span className="text-xs font-bold text-gray-500">Add Photo</span>
                <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageChange} />
              </label>
            )}
          </div>
        </div>

        {/* Basic Info */}
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className="block font-bold text-gray-700 mb-2">Title</label>
            <input 
              {...register('title')}
              className={cn("w-full px-4 py-3 rounded-xl border outline-none focus:ring-2 focus:ring-primary/20", errors.title && "border-red-500")}
              placeholder="e.g. Toyota Camry 2018 for sale"
            />
            {errors.title && <p className="text-red-500 text-xs mt-1 font-medium">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block font-bold text-gray-700 mb-2">{t('categories')}</label>
              <select 
                {...register('category')}
                className="w-full px-4 py-3 rounded-xl border outline-none focus:ring-2 focus:ring-primary/20 bg-white"
              >
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-bold text-gray-700 mb-2">{t('emirates')}</label>
              <select 
                {...register('emirate')}
                className="w-full px-4 py-3 rounded-xl border outline-none focus:ring-2 focus:ring-primary/20 bg-white"
              >
                {EMIRATES.map(emirate => <option key={emirate} value={emirate}>{emirate}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-2">Area</label>
            <input 
              {...register('area')}
              className="w-full px-4 py-3 rounded-xl border outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="e.g. Dubai Marina, JLT"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
            <div>
              <label className="block font-bold text-gray-700 mb-2">{t('price')} (AED)</label>
              <input 
                type="number"
                {...register('price', { valueAsNumber: true })}
                className="w-full px-4 py-3 rounded-xl border outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="0"
              />
            </div>
            <div className="flex items-center gap-2 pb-3">
              <input type="checkbox" {...register('isNegotiable')} id="negotiable" className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary" />
              <label htmlFor="negotiable" className="font-bold text-gray-700">{t('negotiable')}</label>
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-2">{t('description')}</label>
            <textarea 
              {...register('description')}
              rows={6}
              className="w-full px-4 py-3 rounded-xl border outline-none focus:ring-2 focus:ring-primary/20 resize-none"
              placeholder="Tell buyers about your item..."
            />
            {errors.description && <p className="text-red-500 text-xs mt-1 font-medium">{errors.description.message}</p>}
          </div>
        </div>

        <button 
          type="submit" 
          disabled={uploading}
          className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              Posting Ad...
            </>
          ) : (
            'Publish Ad'
          )}
        </button>
      </form>
    </div>
  );
}
