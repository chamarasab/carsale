import { CameraOff } from 'lucide-react';
import Image from 'next/image';
import { Car } from '@/lib/types';

const defaultCarImage = '/blank-car-logo.svg';
const fallbackImages = new Set(['/jdm-hero.png', '/jdm-hero.webp', defaultCarImage]);

type CarPhotoProps = {
  car: Pick<Car, 'images' | 'maker' | 'model' | 'source' | 'title'>;
  className?: string;
  image?: string;
  priority?: boolean;
  sizes?: string;
};

export function hasAuctionPhoto(image?: string) {
  return Boolean(image && !fallbackImages.has(image));
}

export function isLikelyAuctionSheet(image?: string) {
  if (!image) return false;
  return /auction[-_ ]?sheet|sheet|inspection|inspect|report|document|ais|uss|ju[-_ ]?sheet/i.test(decodeURIComponent(image));
}

export function firstVehiclePhoto(images: string[]) {
  return images.find((image) => hasAuctionPhoto(image) && !isLikelyAuctionSheet(image)) ?? images.find(hasAuctionPhoto) ?? images[0];
}

export function CarPhoto({ car, className = '', image = car.images[0], priority = false, sizes }: CarPhotoProps) {
  if (hasAuctionPhoto(image)) {
    return (
      <Image
        alt={car.title}
        className={`object-cover ${className}`}
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
        fill
        priority={priority}
        quality={70}
        sizes={sizes}
        src={image}
        unoptimized
      />
    );
  }

  return (
    <div className={`absolute inset-0 bg-field ${className}`}>
      <Image
        alt={`${car.title} default car image`}
        className="object-contain p-8"
        fill
        sizes={sizes}
        src={defaultCarImage}
      />
      <div className="absolute inset-4 flex flex-col justify-between border border-line p-4 text-foreground">
        <div className="flex items-center justify-between gap-3">
          <span className="grid h-10 w-10 place-items-center bg-surface text-muted shadow-sm">
            <CameraOff size={20} />
          </span>
          <span className="bg-surface px-2 py-1 text-right text-xs font-black uppercase tracking-wide text-muted shadow-sm">{car.source}</span>
        </div>
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-muted">{car.maker}</p>
          <p className="mt-1 text-2xl font-black leading-tight text-foreground">{car.model}</p>
          <p className="mt-2 text-xs font-bold uppercase tracking-wide text-muted">Auction photo pending</p>
        </div>
      </div>
    </div>
  );
}
