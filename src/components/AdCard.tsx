import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapPin, Clock, Heart } from 'lucide-react';
import { Listing } from '../types';
import { formatPrice } from '../lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface AdCardProps {
  listing: Listing;
  key?: React.Key;
}

export default function AdCard({ listing }: AdCardProps) {
  const { t, i18n } = useTranslation();

  return (
    <Link 
      to={`/listing/${listing.id}`}
      className="group bg-white rounded-xl border overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={listing.images[0] || 'https://picsum.photos/seed/placeholder/400/300'}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <button 
          className="absolute top-2 right-2 p-1.5 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-colors shadow-sm"
          onClick={(e) => {
            e.preventDefault();
            // Handle favorite logic
          }}
        >
          <Heart className="w-5 h-5 text-gray-600" />
        </button>
        {listing.status === 'sold' && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-red-600 text-white px-3 py-1 rounded-full font-bold text-sm uppercase tracking-wider">
              Sold
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-bold text-lg text-primary truncate">
            {formatPrice(listing.price)}
          </h3>
          {listing.isNegotiable && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-green-600 bg-green-50 px-1.5 py-0.5 rounded border border-green-100">
              {t('negotiable')}
            </span>
          )}
        </div>

        <h4 className="text-gray-800 text-sm font-medium line-clamp-2 mb-3 h-10 group-hover:text-primary transition-colors">
          {listing.title}
        </h4>

        <div className="mt-auto pt-3 border-t flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{listing.area}, {t(listing.emirate.toLowerCase().replace(' ', '_'))}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>{formatDistanceToNow(new Date(listing.createdAt), { addSuffix: true })}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
