'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

export default function AnnouncementImageCarousel({
  images,
  title,
  sizes,
  priority = false,
}: {
  images: string[];
  title: string;
  sizes: string;
  priority?: boolean;
}) {
  const slides = images.map((image) => image.trim()).filter(Boolean);
  const displayImages = slides.length > 0 ? slides : ['/logo.png'];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (displayImages.length < 2) return;
    const interval = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % displayImages.length);
    }, 3000);
    return () => window.clearInterval(interval);
  }, [displayImages.length]);

  return (
    <>
      <Image
        src={displayImages[activeIndex % displayImages.length]}
        alt={title}
        fill
        priority={priority}
        unoptimized
        sizes={sizes}
        className="object-cover"
      />
      {displayImages.length > 1 && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2" aria-label="Image slides">
          {displayImages.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`h-2.5 w-2.5 rounded-full border border-white shadow ${
                index === activeIndex ? 'bg-white' : 'bg-black/40'
              }`}
              aria-label={`Show image ${index + 1} of ${displayImages.length}`}
              aria-current={index === activeIndex}
            />
          ))}
        </div>
      )}
    </>
  );
}
