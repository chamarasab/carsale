import { Car, CarSummary, CustomerHandover } from './types';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'https://carsale-1.onrender.com/api';
const apiPublicUrl = apiUrl.replace(/\/api\/?$/, '');
const PUBLIC_API_REVALIDATE_SECONDS = 300;
const PUBLIC_API_TIMEOUT_MS = 25_000;

export type CarFetchResult =
  | { status: 'ok'; car: Car }
  | { status: 'not-found' }
  | { status: 'unavailable' };

function publicApiOptions(revalidate = PUBLIC_API_REVALIDATE_SECONDS): RequestInit & { next: { revalidate: number } } {
  return {
    next: { revalidate },
    signal: AbortSignal.timeout(PUBLIC_API_TIMEOUT_MS),
  };
}

export async function getCars(): Promise<CarSummary[]> {
  try {
    const response = await fetch(`${apiUrl}/cars`, publicApiOptions());
    if (!response.ok) return [];
    return normalizeCars((await response.json()) as CarSummary[]);
  } catch {
    return [];
  }
}

export async function getCarResult(id: string): Promise<CarFetchResult> {
  try {
    const response = await fetch(`${apiUrl}/cars/${id}`, publicApiOptions());
    if (response.status === 404 || response.status === 400) {
      return { status: 'not-found' };
    }
    if (!response.ok) {
      return { status: 'unavailable' };
    }
    return { status: 'ok', car: normalizeCar((await response.json()) as Car) };
  } catch {
    return { status: 'unavailable' };
  }
}

export async function getCar(id: string): Promise<Car | null> {
  const result = await getCarResult(id);
  return result.status === 'ok' ? result.car : null;
}

export async function getExchangeRate() {
  try {
    const response = await fetch(`${apiUrl}/settings/exchange-rate`, publicApiOptions(60 * 60 * 6));
    if (!response.ok) return null;
    return (await response.json()) as {
      base: 'JPY';
      quote: 'LKR';
      rate: number;
      date: string;
      provider: string;
      source: string;
      fallback: boolean;
    };
  } catch {
    return null;
  }
}

export async function getCustomerHandovers(options: { throwOnError?: boolean } = {}): Promise<CustomerHandover[]> {
  try {
    const response = await fetch(`${apiUrl}/customer-handovers`, publicApiOptions());
    if (!response.ok) throw new Error('Could not load customer handovers');
    const handovers = (await response.json()) as CustomerHandover[];
    return handovers.map((handover) => ({
      ...handover,
      cardImageUrl: handover.cardImageUrl ? normalizeMediaUrl(handover.cardImageUrl) : undefined,
      imageUrl: normalizeMediaUrl(handover.imageUrl),
    }));
  } catch (error) {
    if (options.throwOnError) throw error;
    return [];
  }
}

export async function createInquiry(payload: {
  carId: string;
  name: string;
  email: string;
  phone: string;
  message?: string;
}) {
  const response = await fetch(`${apiUrl}/inquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Inquiry could not be submitted');
  }

  return response.json();
}

function normalizeCars<T extends CarSummary>(cars: T[]) {
  return cars.map(normalizeCar);
}

function normalizeCar<T extends CarSummary>(car: T): T {
  return {
    ...car,
    images: car.images.map(normalizeMediaUrl),
  } as T;
}

function normalizeMediaUrl(url: string) {
  const normalized = url.replace(/^https?:\/\/(?:localhost|127\.0\.0\.1):4000/i, apiPublicUrl);
  const gridFsMatch = normalized.match(/\/images\/gridfs\/([a-f\d]{24})\/([^/?#]+)$/i);
  if (gridFsMatch) {
    return `/api/media/${gridFsMatch[1]}/${gridFsMatch[2]}`;
  }
  return normalized;
}
