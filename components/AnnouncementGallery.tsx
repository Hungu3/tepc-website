'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { CloseIcon } from './Icons';

export default function AnnouncementGallery({ images, title }: { images: string[]; title: string }) {
  const galleryImages = images.map((image) => image.trim()).filter(Boolean);
  const displayImages = galleryImages.length > 0 ? galleryImages : ['/logo.png'];
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedImage) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedImage(null);
    };
    document.addEventListener('keydown', closeOnEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = '';
    };
  }, [selectedImage]);

  return (
    <>
      <div className={`mb-8 grid gap-3 ${displayImages.length > 1 ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
        {displayImages.map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => setSelectedImage(image)}
            className={`relative block w-full overflow-hidden rounded-xl bg-gray-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-gold ${
              displayImages.length > 1 ? 'h-56 sm:h-72' : 'h-64 sm:h-96'
            }`}
            aria-label={`View image ${index + 1} of ${displayImages.length} for ${title}`}
          >
            <Image
              src={image}
              alt={`${title}${displayImages.length > 1 ? ` - image ${index + 1}` : ''}`}
              fill
              priority={index === 0}
              unoptimized
              sizes="(min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-300 hover:scale-[1.02]"
            />
          </button>
        ))}
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} image viewer`}
          onClick={() => setSelectedImage(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            aria-label="Close image viewer"
          >
            <CloseIcon className="h-6 w-6" />
          </button>
          <div className="relative h-full max-h-[90vh] w-full max-w-6xl" onClick={(event) => event.stopPropagation()}>
            <Image src={selectedImage} alt={title} fill unoptimized sizes="100vw" className="object-contain" />
          </div>
        </div>
      )}
    </>
  );
}
