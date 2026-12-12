'use client';

import { CarFront, CheckCircle2, Eye, ImagePlus, Pencil, Plus, RotateCcw, Save, Tags, Trash2, X } from 'lucide-react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { CarPhoto } from '@/components/car-photo';
import { Nav } from '@/components/nav';
import { AUCTION_GRADE_OPTIONS } from '@/lib/auction-grades';
import {
  createCarAdvertisement,
  createVehicleCategory,
  deleteCarAdvertisement,
  getManageableCars,
  getVehicleCategories,
  setCarPublished,
  updateCarAdvertisement,
  VehicleCategory,
  VehicleCategoryInput,
  uploadCarImages,
} from '@/lib/admin-api';
import { lkr } from '@/lib/format';
import { Car } from '@/lib/types';

type CarForm = {
  title: string;
  maker: string;
  model: string;
  modelCode: string;
  vehicleGrade: string;
  categoryId: string;
  categoryMeaning: string;
  year: string;
  mileageKm: string;
  fuelType: string;
  transmission: string;
  auctionGrade: string;
  chassisCode: string;
  location: string;
  auctionDate: string;
  sourceUrl: string;
  image: string;
  features: string;
  auctionPriceJpy: string;
  exchangeRateLkr: string;
  yellowBookValueJpy: string;
  freightJpy: string;
  insuranceJpy: string;
  vehicleType: string;
  engineCapacity: string;
  depreciationRate: string;
  exciseRatePerUnitLkr: string;
  exciseDutyLkr: string;
  luxuryThresholdLkr: string;
  luxuryRate: string;
  bankChargesLkr: string;
  clearingChargesLkr: string;
  supplierCommissionLkr: string;
  importerCommissionLkr: string;
  depositLkr: string;
  localTransportLkr: string;
  totalLkr: string;
  status: 'available' | 'reserved' | 'sold';
  published: boolean;
};

const emptyCategory: VehicleCategoryInput = {
  code: '',
  meaning: '',
  maker: 'Suzuki',
  model: 'Wagon R',
  grades: ['Hybrid FX-S'],
  yearFrom: 2024,
  yearTo: 2026,
  bodyType: 'Kei hatchback',
  vehicleType: 'Car',
  fuelType: 'Hybrid Petrol',
  driveType: 'FF / 4WD',
  transmission: 'CVT',
  engineCapacity: 660,
  defaultDepreciationRate: 0.85,
  defaultLuxuryThresholdLkr: 5500000,
  notes: '',
  active: true,
};

const initialCarForm: CarForm = {
  title: '',
  maker: '',
  model: '',
  modelCode: '',
  vehicleGrade: '',
  categoryId: '',
  categoryMeaning: '',
  year: '2026',
  mileageKm: '0',
  fuelType: '',
  transmission: 'Automatic',
  auctionGrade: '4',
  chassisCode: '',
  location: 'USS Tokyo',
  auctionDate: '',
  sourceUrl: '',
  image: '/blank-car-logo.svg',
  features: 'Auction sheet verified, Japan auction listing, Transparent Sri Lanka landed cost',
  auctionPriceJpy: '950000',
  exchangeRateLkr: '2.08',
  yellowBookValueJpy: '1100000',
  freightJpy: '220000',
  insuranceJpy: '25000',
  vehicleType: 'Car',
  engineCapacity: '',
  depreciationRate: '',
  exciseRatePerUnitLkr: '',
  exciseDutyLkr: '',
  luxuryThresholdLkr: '',
  luxuryRate: '',
  bankChargesLkr: '45000',
  clearingChargesLkr: '180000',
  supplierCommissionLkr: '180000',
  importerCommissionLkr: '220000',
  depositLkr: '100000',
  localTransportLkr: '80000',
  totalLkr: '',
  status: 'available',
  published: true,
};

const categoryNumberFields = [
  ['engineCapacity', 'Engine cc'],
  ['defaultDepreciationRate', 'Depreciation'],
  ['defaultExciseRatePerUnitLkr', 'Excise per cc'],
  ['defaultExciseDutyLkr', 'Fixed excise'],
  ['defaultLuxuryThresholdLkr', 'Luxury threshold'],
  ['defaultLuxuryRate', 'Luxury rate'],
] as const;

const costNumberFields = [
  ['auctionPriceJpy', 'Auction price JPY'],
  ['exchangeRateLkr', 'Exchange rate'],
  ['yellowBookValueJpy', 'Yellow Book JPY'],
  ['freightJpy', 'Freight JPY'],
  ['insuranceJpy', 'Insurance JPY'],
  ['engineCapacity', 'Engine cc'],
  ['depreciationRate', 'Depreciation'],
  ['exciseRatePerUnitLkr', 'Excise per cc'],
  ['exciseDutyLkr', 'Fixed excise'],
  ['luxuryThresholdLkr', 'Luxury threshold'],
  ['luxuryRate', 'Luxury rate'],
  ['bankChargesLkr', 'Bank charges'],
  ['clearingChargesLkr', 'Clearing'],
  ['supplierCommissionLkr', 'Supplier commission'],
  ['importerCommissionLkr', 'Importer commission'],
  ['depositLkr', 'Customer deposit'],
  ['localTransportLkr', 'Local transport'],
] as const;

function optionalNumber(value: string) {
  if (value.trim() === '') return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

const panelClass = 'min-w-0 rounded-panel bg-surface p-6 shadow-soft ring-1 ring-line';
const labelClass = 'grid min-w-0 gap-2 text-sm font-semibold text-muted';
const inputClass =
  'h-12 w-full min-w-0 max-w-full rounded-panel border border-line bg-field px-4 text-[15px] text-foreground outline-none transition focus:border-signal focus:bg-surface focus:ring-4 focus:ring-signal/10';
const textareaClass =
  'min-h-24 w-full min-w-0 max-w-full rounded-panel border border-line bg-field px-4 py-3 text-[15px] text-foreground outline-none transition focus:border-signal focus:bg-surface focus:ring-4 focus:ring-signal/10';
const primaryButtonClass =
  'bg-brand-gradient inline-flex h-12 items-center justify-center gap-2 rounded-panel px-6 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50';
const secondaryButtonClass =
  'inline-flex h-11 items-center justify-center gap-2 rounded-panel bg-field px-5 text-sm font-semibold text-foreground ring-1 ring-line transition hover:bg-surface-raised hover:ring-signal/40';

export default function AdminVehiclesPage() {
  const { data: session, status } = useSession();
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [cars, setCars] = useState<Car[]>([]);
  const [categoryForm, setCategoryForm] = useState<VehicleCategoryInput>(emptyCategory);
  const [carForm, setCarForm] = useState<CarForm>(initialCarForm);
  const [message, setMessage] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);
  const [savingCar, setSavingCar] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [editingCarId, setEditingCarId] = useState<string | null>(null);
  const [previewCar, setPreviewCar] = useState<Car | null>(null);
  const [reviewingCar, setReviewingCar] = useState(false);
  const [confirmingTrash, setConfirmingTrash] = useState(false);
  const [desktopColumnHeight, setDesktopColumnHeight] = useState<number | null>(null);
  const rightColumnRef = useRef<HTMLDivElement>(null);
  const carFormRef = useRef<HTMLFormElement>(null);
  const isAdmin = session?.user.role === 'ADMIN';

  useEffect(() => {
    if (!isAdmin) return;
    getVehicleCategories()
      .then(setCategories)
      .catch(() => setMessage('Could not load vehicle categories.'));
  }, [isAdmin]);

  useEffect(() => {
    if (!session?.accessToken) return;
    getManageableCars(session.accessToken)
      .then(setCars)
      .catch(() => setMessage('Could not load advertisements.'));
  }, [session?.accessToken]);

  useEffect(() => {
    if (!previewCar) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !reviewingCar) {
        setPreviewCar(null);
        setConfirmingTrash(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [previewCar, reviewingCar]);

  useEffect(() => {
    const rightColumn = rightColumnRef.current;
    if (!rightColumn) return;
    const desktop = window.matchMedia('(min-width: 1024px)');
    let frame = 0;
    const syncHeight = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        setDesktopColumnHeight(desktop.matches ? Math.ceil(rightColumn.getBoundingClientRect().height) : null);
      });
    };
    const observer = new ResizeObserver(syncHeight);
    observer.observe(rightColumn);
    desktop.addEventListener('change', syncHeight);
    syncHeight();
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      desktop.removeEventListener('change', syncHeight);
    };
  }, []);

  const activeCategories = useMemo(() => categories.filter((category) => category.active !== false), [categories]);

  function applyCategory(categoryId: string) {
    const category = categories.find((item) => item._id === categoryId);
    setCarForm((current) => {
      if (!category) {
        return { ...current, categoryId: '', modelCode: '', categoryMeaning: '' };
      }

      return {
        ...current,
        categoryId: category._id,
        categoryMeaning: category.meaning,
        maker: category.maker ?? current.maker,
        model: category.model ?? current.model,
        modelCode: category.code,
        fuelType: category.fuelType ?? current.fuelType,
        vehicleType: category.vehicleType ?? current.vehicleType,
        engineCapacity: category.engineCapacity?.toString() ?? current.engineCapacity,
        depreciationRate: category.defaultDepreciationRate?.toString() ?? current.depreciationRate,
        exciseRatePerUnitLkr: category.defaultExciseRatePerUnitLkr?.toString() ?? current.exciseRatePerUnitLkr,
        exciseDutyLkr: category.defaultExciseDutyLkr?.toString() ?? current.exciseDutyLkr,
        luxuryThresholdLkr: category.defaultLuxuryThresholdLkr?.toString() ?? current.luxuryThresholdLkr,
        luxuryRate: category.defaultLuxuryRate?.toString() ?? current.luxuryRate,
        title: current.title || `${current.year} ${category.maker ?? ''} ${category.model ?? ''} ${category.code}`.trim(),
      };
    });
  }

  async function onCategorySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session?.accessToken) {
      setMessage('Sign in with an account first.');
      return;
    }

    setSavingCategory(true);
    setMessage('');
    try {
      const saved = await createVehicleCategory(categoryForm, session.accessToken);
      setCategories((current) => [...current.filter((category) => category._id !== saved._id), saved]);
      setCategoryForm(emptyCategory);
      setMessage(`Saved category ${saved.code}.`);
    } catch {
      setMessage('Could not save category. Check admin permission and duplicate code.');
    } finally {
      setSavingCategory(false);
    }
  }

  async function onCarSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session?.accessToken) {
      setMessage('Sign in with an account first.');
      return;
    }

    setSavingCar(true);
    setMessage('');
    try {
      const images = carForm.image
        .split(',')
        .map((image) => image.trim())
        .filter((image) => Boolean(image) && (isAdmin || image !== '/blank-car-logo.svg'));

      if (!isAdmin && images.length === 0) {
        setMessage('Please upload at least one vehicle image.');
        setSavingCar(false);
        return;
      }

      const resolvedTitle =
        carForm.title.trim() || `${carForm.year} ${carForm.maker} ${carForm.model} ${carForm.vehicleGrade}`.trim();

      const payload = isAdmin
        ? {
            title: resolvedTitle,
            maker: carForm.maker,
            model: carForm.model,
            modelCode: carForm.modelCode || undefined,
            vehicleGrade: carForm.vehicleGrade || undefined,
            categoryId: carForm.categoryId || undefined,
            categoryMeaning: carForm.categoryMeaning || undefined,
            year: Number(carForm.year),
            mileageKm: Number(carForm.mileageKm),
            fuelType: carForm.fuelType,
            transmission: carForm.transmission,
            auctionGrade: carForm.auctionGrade,
            chassisCode: carForm.chassisCode,
            location: carForm.location,
            auctionDate: carForm.auctionDate || undefined,
            source: 'Japan Auction',
            sourceUrl: carForm.sourceUrl || undefined,
            images: images.length ? images : ['/blank-car-logo.svg'],
            features: carForm.features
              .split(',')
              .map((feature) => feature.trim())
              .filter(Boolean),
            cost: {
              auctionPriceJpy: Number(carForm.auctionPriceJpy),
              exchangeRateLkr: Number(carForm.exchangeRateLkr),
              yellowBookValueJpy: optionalNumber(carForm.yellowBookValueJpy),
              freightJpy: optionalNumber(carForm.freightJpy),
              insuranceJpy: optionalNumber(carForm.insuranceJpy),
              vehicleType: carForm.vehicleType,
              fuelType: carForm.fuelType,
              engineCapacity: optionalNumber(carForm.engineCapacity),
              manufactureYear: Number(carForm.year),
              depreciationRate: optionalNumber(carForm.depreciationRate),
              exciseRatePerUnitLkr: optionalNumber(carForm.exciseRatePerUnitLkr),
              exciseDutyLkr: optionalNumber(carForm.exciseDutyLkr),
              luxuryThresholdLkr: optionalNumber(carForm.luxuryThresholdLkr),
              luxuryRate: optionalNumber(carForm.luxuryRate),
              bankChargesLkr: optionalNumber(carForm.bankChargesLkr),
              clearingChargesLkr: optionalNumber(carForm.clearingChargesLkr),
              supplierCommissionLkr: optionalNumber(carForm.supplierCommissionLkr),
              importerCommissionLkr: optionalNumber(carForm.importerCommissionLkr),
              depositLkr: optionalNumber(carForm.depositLkr),
              localTransportLkr: optionalNumber(carForm.localTransportLkr),
            },
            status: carForm.status,
            published: carForm.published,
          }
        : {
            title: resolvedTitle,
            maker: carForm.maker.trim(),
            model: carForm.model.trim(),
            vehicleGrade: carForm.vehicleGrade.trim(),
            year: Number(carForm.year),
            mileageKm: Number(carForm.mileageKm),
            fuelType: carForm.fuelType.trim(),
            transmission: carForm.transmission.trim(),
            auctionGrade: '4',
            chassisCode: 'N/A',
            location: carForm.location.trim() || 'Sri Lanka',
            source: 'Local Stock',
            images,
            features: carForm.features
              .split(',')
              .map((feature) => feature.trim())
              .filter(Boolean),
            cost: {
              auctionPriceJpy: 0,
              exchangeRateLkr: 0,
              vehicleType: carForm.vehicleType || 'Car',
              fuelType: carForm.fuelType.trim(),
              engineCapacity: Number(carForm.engineCapacity),
              manufactureYear: Number(carForm.year),
              totalLkr: optionalNumber(carForm.totalLkr) ?? 0,
            },
            status: carForm.status,
            published: false,
          };
      const saved = editingCarId
        ? await updateCarAdvertisement(editingCarId, payload, session.accessToken)
        : await createCarAdvertisement(payload, session.accessToken);

      setCars((current) => [saved, ...current.filter((car) => car._id !== saved._id)]);
      setCarForm(initialCarForm);
      setEditingCarId(null);
      setMessage(
        editingCarId
          ? 'Advertisement updated.'
          : isAdmin && saved.published
            ? 'Vehicle advertisement published.'
            : 'Advertisement submitted for admin approval.',
      );
    } catch {
      setMessage('Could not save vehicle advertisement. Check required fields and API logs.');
    } finally {
      setSavingCar(false);
    }
  }

  async function reviewPublished(car: Car) {
    if (!session?.accessToken) return;
    setReviewingCar(true);
    setMessage('');
    try {
      const updated = await setCarPublished(car._id, !car.published, session.accessToken);
      setCars((current) => current.map((item) => (item._id === updated._id ? updated : item)));
      setPreviewCar(updated);
      setConfirmingTrash(false);
      setMessage(updated.published ? 'Advertisement approved and published.' : 'Advertisement moved back to pending.');
    } catch {
      setMessage('Could not update advertisement approval.');
    } finally {
      setReviewingCar(false);
    }
  }

  async function trashAdvertisement(car: Car) {
    if (!session?.accessToken) return;
    if (!confirmingTrash) {
      setConfirmingTrash(true);
      return;
    }

    setReviewingCar(true);
    setMessage('');
    try {
      await deleteCarAdvertisement(car._id, session.accessToken);
      setCars((current) => current.filter((item) => item._id !== car._id));
      setPreviewCar(null);
      setConfirmingTrash(false);
      setMessage('Advertisement deleted.');
    } catch {
      setMessage('Could not delete advertisement.');
    } finally {
      setReviewingCar(false);
    }
  }

  function openPreview(car: Car) {
    setPreviewCar(car);
    setConfirmingTrash(false);
  }

  function closePreview() {
    if (reviewingCar) return;
    setPreviewCar(null);
    setConfirmingTrash(false);
  }

  function beginEditing(car: Car) {
    setEditingCarId(car._id);
    setCarForm({
      title: car.title,
      maker: car.maker,
      model: car.model,
      modelCode: car.modelCode ?? '',
      vehicleGrade: car.vehicleGrade ?? '',
      categoryId: car.categoryId ?? '',
      categoryMeaning: car.categoryMeaning ?? '',
      year: String(car.year),
      mileageKm: String(car.mileageKm),
      fuelType: car.fuelType,
      transmission: car.transmission,
      auctionGrade: car.auctionGrade,
      chassisCode: car.chassisCode,
      location: car.location,
      auctionDate: car.auctionDate ?? '',
      sourceUrl: car.sourceUrl ?? '',
      image: car.images.join(', '),
      features: car.features.join(', '),
      auctionPriceJpy: String(car.cost.auctionPriceJpy),
      exchangeRateLkr: String(car.cost.exchangeRateLkr),
      yellowBookValueJpy: numberInput(car.cost.yellowBookValueJpy),
      freightJpy: numberInput(car.cost.freightJpy),
      insuranceJpy: numberInput(car.cost.insuranceJpy),
      vehicleType: car.cost.vehicleType ?? 'Car',
      engineCapacity: numberInput(car.cost.engineCapacity),
      depreciationRate: numberInput(car.cost.depreciationRate),
      exciseRatePerUnitLkr: '',
      exciseDutyLkr: '',
      luxuryThresholdLkr: '',
      luxuryRate: '',
      bankChargesLkr: numberInput(car.cost.bankChargesLkr),
      clearingChargesLkr: numberInput(car.cost.clearingChargesLkr),
      supplierCommissionLkr: numberInput(car.cost.supplierCommissionLkr),
      importerCommissionLkr: numberInput(car.cost.importerCommissionLkr),
      depositLkr: numberInput(car.cost.depositLkr),
      localTransportLkr: numberInput(car.cost.localTransportLkr),
      totalLkr: numberInput(car.cost.totalLkr),
      status: car.status,
      published: car.published ?? false,
    });
    setPreviewCar(null);
    setConfirmingTrash(false);
    setMessage(`Editing ${car.title}.`);
    window.requestAnimationFrame(() => carFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  function cancelEditing() {
    setEditingCarId(null);
    setCarForm(initialCarForm);
    setMessage('');
  }

  async function onImagesSelected(files: FileList | null) {
    if (!files?.length || !session?.accessToken) return;
    setUploadingImages(true);
    setMessage('');
    try {
      const uploaded = await uploadCarImages(Array.from(files), session.accessToken);
      setCarForm((current) => ({
        ...current,
        image: [
          ...current.image
            .split(',')
            .map((item) => item.trim())
            .filter((item) => Boolean(item) && (isAdmin || item !== '/blank-car-logo.svg')),
          ...uploaded,
        ].join(', '),
      }));
      setMessage(`Uploaded and optimized ${uploaded.length} image${uploaded.length === 1 ? '' : 's'}.`);
    } catch {
      setMessage('Could not upload images. Use JPG, PNG, or WebP files up to 15 MB each.');
    } finally {
      setUploadingImages(false);
    }
  }

  return (
    <main className="min-h-screen bg-canvas/75 text-foreground dark:bg-canvas/35">
      <Nav />
      <section className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-10 pt-12 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div>
            <p className="text-sm font-semibold text-signal">{isAdmin ? '管理 · Admin' : 'Local stock · Sri Lanka'}</p>
            <h1 className="mt-2 max-w-3xl text-5xl font-semibold tracking-normal text-foreground sm:text-6xl">
              {isAdmin ? 'Vehicle advertisements.' : 'Post your vehicle.'}
            </h1>
            <p className="mt-4 max-w-3xl text-xl font-semibold leading-8 text-muted">
              {isAdmin
                ? 'Create auction listings, review user submissions, and publish approved Genuine Automobiles listings to the public dashboard.'
                : 'Submit a Sri Lanka local stock advertisement (brand new, reconditioned, or used) for admin approval.'}
            </p>
          </div>
          {isAdmin ? <Link className={secondaryButtonClass} href="/admin/settings">Tax settings</Link> : null}
        </div>
      </section>

      <section
        className={`mx-auto mt-8 grid gap-6 px-4 pb-12 sm:px-6 lg:px-8 ${
          isAdmin ? 'max-w-7xl lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]' : 'max-w-5xl'
        }`}
      >
        {status !== 'authenticated' ? (
          <div className={`${panelClass} ${isAdmin ? 'lg:col-span-2' : ''}`}>
            <h2 className="text-2xl font-semibold text-foreground">{isAdmin ? 'Admin login required' : 'Login required'}</h2>
            <p className="mt-2 text-sm font-medium text-muted">Sign in before saving advertisements.</p>
          </div>
        ) : null}

        {isAdmin ? (
          <aside
            className="flex min-h-0 min-w-0 flex-col gap-6 self-start lg:overflow-hidden"
            style={desktopColumnHeight ? { height: `${desktopColumnHeight}px` } : undefined}
          >
          {isAdmin ? <form className={panelClass} onSubmit={onCategorySubmit}>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-panel bg-signal/12">
                <Tags className="text-signal" size={20} />
              </span>
              <h2 className="text-2xl font-semibold text-foreground">Model-code category</h2>
            </div>
            <div className="mt-4 grid gap-3">
              <label className={labelClass}>
                Code
                <input className={inputClass} value={categoryForm.code} onChange={(event) => setCategoryForm({ ...categoryForm, code: event.target.value })} />
              </label>
              <label className={labelClass}>
                Meaning
                <input className={inputClass} value={categoryForm.meaning} onChange={(event) => setCategoryForm({ ...categoryForm, meaning: event.target.value })} />
              </label>
              <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                <label className={labelClass}>
                  Maker
                  <input className={inputClass} value={categoryForm.maker ?? ''} onChange={(event) => setCategoryForm({ ...categoryForm, maker: event.target.value })} />
                </label>
                <label className={labelClass}>
                  Model
                  <input className={inputClass} value={categoryForm.model ?? ''} onChange={(event) => setCategoryForm({ ...categoryForm, model: event.target.value })} />
                </label>
              </div>
              <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                <label className={labelClass}>
                  Vehicle type
                  <input className={inputClass} value={categoryForm.vehicleType ?? ''} onChange={(event) => setCategoryForm({ ...categoryForm, vehicleType: event.target.value })} />
                </label>
                <label className={labelClass}>
                  Fuel
                  <input className={inputClass} value={categoryForm.fuelType ?? ''} onChange={(event) => setCategoryForm({ ...categoryForm, fuelType: event.target.value })} />
                </label>
              </div>
              <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                <label className={labelClass}>
                  Year from
                  <input className={inputClass} min="1980" type="number" value={categoryForm.yearFrom ?? ''} onChange={(event) => setCategoryForm({ ...categoryForm, yearFrom: optionalNumber(event.target.value) })} />
                </label>
                <label className={labelClass}>
                  Year to
                  <input className={inputClass} min="1980" type="number" value={categoryForm.yearTo ?? ''} onChange={(event) => setCategoryForm({ ...categoryForm, yearTo: optionalNumber(event.target.value) })} />
                </label>
              </div>
              <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                <label className={labelClass}>
                  Body type
                  <input className={inputClass} value={categoryForm.bodyType ?? ''} onChange={(event) => setCategoryForm({ ...categoryForm, bodyType: event.target.value })} />
                </label>
                <label className={labelClass}>
                  Drive
                  <input className={inputClass} value={categoryForm.driveType ?? ''} onChange={(event) => setCategoryForm({ ...categoryForm, driveType: event.target.value })} />
                </label>
              </div>
              <label className={labelClass}>
                Vehicle grades / trims
                <input
                  className={inputClass}
                  value={categoryForm.grades?.join(', ') ?? ''}
                  onChange={(event) =>
                    setCategoryForm({
                      ...categoryForm,
                      grades: event.target.value
                        .split(',')
                        .map((grade) => grade.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </label>
              <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                {categoryNumberFields.map(([field, label]) => (
                  <label className={labelClass} key={field}>
                    {label}
                    <input
                      className={inputClass}
                      min="0"
                      step="0.001"
                      type="number"
                      value={categoryForm[field] ?? ''}
                      onChange={(event) => setCategoryForm({ ...categoryForm, [field]: optionalNumber(event.target.value) })}
                    />
                  </label>
                ))}
              </div>
              <label className={labelClass}>
                Notes
                <textarea className={textareaClass} value={categoryForm.notes ?? ''} onChange={(event) => setCategoryForm({ ...categoryForm, notes: event.target.value })} />
              </label>
              <button className={primaryButtonClass} disabled={savingCategory || status !== 'authenticated'} type="submit">
                <Plus size={16} />
                {savingCategory ? 'Saving...' : 'Add category'}
              </button>
            </div>
          </form> : null}

          <div className={`${panelClass} flex min-h-0 flex-1 flex-col overflow-hidden lg:mt-8`}>
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-muted">Master data</p>
                <h2 className="mt-1 text-2xl font-semibold text-foreground">Saved categories</h2>
              </div>
              <span className="rounded-panel bg-field px-3 py-1 text-xs font-semibold text-muted">{categories.length}</span>
            </div>
            <div className="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain pr-2">
              {categories.map((category) => (
                <div className="min-h-[96px] rounded-panel bg-field p-4 ring-1 ring-line transition hover:bg-surface-raised" key={category._id}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-lg font-semibold text-foreground">{category.code}</p>
                    <p className="rounded-panel bg-surface px-3 py-1 text-xs font-semibold text-muted">{category.fuelType}</p>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-foreground">{category.meaning}</p>
                  <p className="mt-1 text-xs font-medium text-muted">
                    {category.maker} {category.model} / {category.engineCapacity ?? '-'}cc / {category.yearFrom ?? '-'}-{category.yearTo ?? 'now'}
                  </p>
                  {category.grades?.length ? <p className="mt-2 line-clamp-2 text-xs text-muted">{category.grades.join(', ')}</p> : null}
                </div>
              ))}
            </div>
          </div>
        </aside>
        ) : null}

        <div
          className="min-w-0 space-y-6 self-start"
          ref={rightColumnRef}
        >
          {status === 'authenticated' ? (
            <section className={`${panelClass} scroll-mt-24`} id="advertisement-queue">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-muted">{isAdmin ? 'Approval queue' : 'My advertisements'}</p>
                  <h2 className="text-3xl font-semibold text-foreground">
                    {isAdmin ? 'Advertisement requests' : 'Submitted advertisements'}
                  </h2>
                </div>
                <span className="rounded-panel bg-field px-3 py-2 text-xs font-semibold text-muted">
                  {cars.filter((car) => !car.published).length} pending
                </span>
              </div>
              <div className="mt-5 divide-y divide-line">
                {cars.map((car) => (
                  <div className="grid gap-3 py-4 md:grid-cols-[1fr_auto]" key={car._id}>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-foreground">{car.title}</p>
                        <span className={`rounded-panel px-2 py-1 text-xs font-semibold ${car.published ? 'bg-owl-green/15 text-owl-green' : 'bg-field text-muted'}`}>
                          {car.published ? 'Published' : 'Pending approval'}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted">
                        {car.year} {car.maker} {car.model} · {car.createdByName ?? 'Unknown publisher'}
                      </p>
                    </div>
                    {isAdmin ? (
                      <button
                        className={secondaryButtonClass}
                        onClick={() => openPreview(car)}
                        type="button"
                      >
                        <Eye size={16} />
                        Preview
                      </button>
                    ) : null}
                  </div>
                ))}
                {cars.length === 0 ? <p className="py-4 text-sm font-semibold text-muted">No advertisements yet.</p> : null}
              </div>
            </section>
          ) : null}

        <form
          className={`${panelClass} scroll-mt-24`}
          id="advertisement-editor"
          onSubmit={onCarSubmit}
          ref={carFormRef}
        >
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-panel bg-signal/12">
              <CarFront className="text-signal" size={22} />
            </span>
            <div>
              <p className="text-sm font-semibold text-muted">{isAdmin ? 'Auction listing' : 'Sri Lanka local stock'}</p>
              <h2 className="text-3xl font-semibold text-foreground">
                {editingCarId
                  ? 'Edit vehicle advertisement'
                  : isAdmin
                    ? 'Add vehicle advertisement'
                    : 'Add local vehicle advertisement'}
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-4">
            {isAdmin ? (
              <label className={labelClass}>
                Apply model-code category
                <select className={inputClass} value={carForm.categoryId} onChange={(event) => applyCategory(event.target.value)}>
                  <option value="">Select category</option>
                  {activeCategories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.code} - {category.meaning}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            <div className="grid gap-4 md:grid-cols-3">
              <label className={`${labelClass} ${isAdmin ? 'md:col-span-2' : 'md:col-span-3'}`}>
                {isAdmin ? 'Title' : 'Title (optional — auto-filled if blank)'}
                <input
                  className={inputClass}
                  placeholder={isAdmin ? undefined : 'e.g. 2022 Toyota Aqua G'}
                  required={isAdmin}
                  value={carForm.title}
                  onChange={(event) => setCarForm({ ...carForm, title: event.target.value })}
                />
              </label>
              {isAdmin ? (
                <label className={labelClass}>
                  Model code
                  <input className={inputClass} value={carForm.modelCode} onChange={(event) => setCarForm({ ...carForm, modelCode: event.target.value.toUpperCase() })} />
                </label>
              ) : null}
              <label className={labelClass}>
                Maker *
                <input className={inputClass} placeholder="e.g. Toyota" required value={carForm.maker} onChange={(event) => setCarForm({ ...carForm, maker: event.target.value })} />
              </label>
              <label className={labelClass}>
                Model *
                <input className={inputClass} placeholder="e.g. Aqua" required value={carForm.model} onChange={(event) => setCarForm({ ...carForm, model: event.target.value })} />
              </label>
              <label className={labelClass}>
                Trim / Grade {!isAdmin ? '*' : ''}
                <input className={inputClass} placeholder="e.g. G / Z / Hybrid FX" required={!isAdmin} value={carForm.vehicleGrade} onChange={(event) => setCarForm({ ...carForm, vehicleGrade: event.target.value })} />
              </label>
              <label className={labelClass}>
                Year *
                <input className={inputClass} min="1980" required type="number" value={carForm.year} onChange={(event) => setCarForm({ ...carForm, year: event.target.value })} />
              </label>
              <label className={labelClass}>
                Mileage km *
                <input className={inputClass} min="0" required type="number" value={carForm.mileageKm} onChange={(event) => setCarForm({ ...carForm, mileageKm: event.target.value })} />
              </label>
              <label className={labelClass}>
                Fuel type *
                <input className={inputClass} placeholder="e.g. Petrol, Hybrid, Diesel" required value={carForm.fuelType} onChange={(event) => setCarForm({ ...carForm, fuelType: event.target.value })} />
              </label>
              <label className={labelClass}>
                Transmission *
                <input className={inputClass} placeholder="e.g. Automatic, CVT, Manual" required value={carForm.transmission} onChange={(event) => setCarForm({ ...carForm, transmission: event.target.value })} />
              </label>
              {!isAdmin ? (
                <label className={labelClass}>
                  Engine capacity (CC) *
                  <input className={inputClass} min="1" placeholder="e.g. 1500" required type="number" value={carForm.engineCapacity} onChange={(event) => setCarForm({ ...carForm, engineCapacity: event.target.value })} />
                </label>
              ) : null}
              {!isAdmin ? (
                <label className={labelClass}>
                  Asking price (LKR, optional)
                  <input className={inputClass} min="0" placeholder="e.g. 11850000" type="number" value={carForm.totalLkr} onChange={(event) => setCarForm({ ...carForm, totalLkr: event.target.value })} />
                </label>
              ) : null}
              {!isAdmin ? (
                <label className={labelClass}>
                  Location (Sri Lanka)
                  <input
                    className={inputClass}
                    placeholder="e.g. Colombo, Sri Lanka"
                    value={carForm.location === 'USS Tokyo' ? 'Sri Lanka' : carForm.location}
                    onChange={(event) => setCarForm({ ...carForm, location: event.target.value })}
                  />
                </label>
              ) : null}
              {isAdmin ? (
                <>
                  <label className={labelClass}>
                    Auction condition grade
                    <select className={inputClass} required value={carForm.auctionGrade} onChange={(event) => setCarForm({ ...carForm, auctionGrade: event.target.value })}>
                      {AUCTION_GRADE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>{option.value} - {option.description}</option>
                      ))}
                    </select>
                  </label>
                  <label className={labelClass}>
                    Chassis code
                    <input className={inputClass} required value={carForm.chassisCode} onChange={(event) => setCarForm({ ...carForm, chassisCode: event.target.value.toUpperCase() })} />
                  </label>
                  <label className={labelClass}>
                    Auction location
                    <input className={inputClass} required value={carForm.location} onChange={(event) => setCarForm({ ...carForm, location: event.target.value })} />
                  </label>
                  <label className={labelClass}>
                    Auction date
                    <input className={inputClass} placeholder="YYYY-MM-DD" value={carForm.auctionDate} onChange={(event) => setCarForm({ ...carForm, auctionDate: event.target.value })} />
                  </label>
                </>
              ) : null}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className={`${labelClass} md:col-span-2`}>
                Browse vehicle images {!isAdmin ? '*' : ''}
                <span className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-panel border border-dashed border-line bg-field px-4 py-5 text-center hover:border-signal">
                  <ImagePlus className="text-signal" size={24} />
                  <span>{uploadingImages ? 'Optimizing and uploading...' : 'Select up to 12 images'}</span>
                  <span className="text-xs font-medium text-muted">Images are resized within 1280×720 and compressed toward 1 MB.</span>
                  <input
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    disabled={uploadingImages}
                    multiple
                    onChange={(event) => onImagesSelected(event.target.files)}
                    type="file"
                  />
                </span>
              </label>
              <label className={`${labelClass} md:col-span-2`}>
                Uploaded image URLs
                <textarea
                  className={textareaClass}
                  readOnly
                  value={!isAdmin && carForm.image === '/blank-car-logo.svg' ? '' : carForm.image}
                />
              </label>
              {isAdmin ? (
                <label className={labelClass}>
                  Auction URL
                  <input className={inputClass} value={carForm.sourceUrl} onChange={(event) => setCarForm({ ...carForm, sourceUrl: event.target.value })} />
                </label>
              ) : null}
              <label className={`${labelClass} md:col-span-2`}>
                Features
                <input
                  className={inputClass}
                  value={!isAdmin && carForm.features === initialCarForm.features ? 'Sri Lanka local stock, Ready for inspection' : carForm.features}
                  onChange={(event) => setCarForm({ ...carForm, features: event.target.value })}
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {isAdmin ? costNumberFields.map(([field, label]) => (
                <label className={labelClass} key={field}>
                  {label}
                  <input
                    className={inputClass}
                    min="0"
                    required={field === 'auctionPriceJpy' || field === 'exchangeRateLkr'}
                    step="0.001"
                    type="number"
                    value={carForm[field]}
                    onChange={(event) => setCarForm({ ...carForm, [field]: event.target.value })}
                  />
                </label>
              )) : null}
              {isAdmin ? (
                <label className={labelClass}>
                  Vehicle type
                  <input className={inputClass} value={carForm.vehicleType} onChange={(event) => setCarForm({ ...carForm, vehicleType: event.target.value })} />
                </label>
              ) : null}
              <label className={labelClass}>
                Status
                <select className={inputClass} value={carForm.status} onChange={(event) => setCarForm({ ...carForm, status: event.target.value as CarForm['status'] })}>
                  <option value="available">Available</option>
                  <option value="reserved">Reserved</option>
                  <option value="sold">Sold</option>
                </select>
              </label>
              {isAdmin ? (
                <label className="flex items-center gap-3 pt-8 text-sm font-semibold text-muted">
                  <input checked={carForm.published} className="h-5 w-5 accent-signal" type="checkbox" onChange={(event) => setCarForm({ ...carForm, published: event.target.checked })} />
                  Publish immediately
                </label>
              ) : (
                <p className="rounded-panel bg-field px-4 py-3 text-sm font-semibold text-muted md:col-span-3">
                  User advertisements are submitted for admin approval before publishing.
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <button className={`${primaryButtonClass} md:w-fit`} disabled={savingCar || status !== 'authenticated'} type="submit">
                <Save size={16} />
                {savingCar
                  ? 'Saving...'
                  : editingCarId
                    ? 'Update advertisement'
                    : isAdmin
                      ? 'Save vehicle'
                      : 'Submit for approval'}
              </button>
              {editingCarId ? (
                <button className={secondaryButtonClass} disabled={savingCar} onClick={cancelEditing} type="button">
                  <RotateCcw size={16} />
                  Cancel edit
                </button>
              ) : null}
            </div>
            {message ? <p className="rounded-panel bg-field px-4 py-3 text-sm font-semibold text-foreground">{message}</p> : null}
          </div>
        </form>
        </div>
      </section>
      {previewCar ? (
        <div
          aria-labelledby="advertisement-preview-title"
          aria-modal="true"
          className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePreview();
          }}
          role="dialog"
        >
          <section className="max-h-[calc(100vh-2rem)] w-full max-w-4xl overflow-y-auto rounded-panel bg-surface shadow-theme ring-1 ring-line">
            <div className="flex items-start justify-between gap-4 border-b border-line p-5 sm:p-6">
              <div className="min-w-0">
                <p className="text-xs font-black uppercase tracking-wide text-signal">Advertisement preview</p>
                <h2 className="mt-2 text-2xl font-black text-foreground" id="advertisement-preview-title">
                  {previewCar.title}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Submitted by {previewCar.createdByName ?? 'Unknown publisher'}
                </p>
              </div>
              <button
                aria-label="Close preview"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-panel bg-field text-muted hover:text-foreground"
                disabled={reviewingCar}
                onClick={closePreview}
                type="button"
              >
                <X size={19} />
              </button>
            </div>

            <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
              <div className="min-w-0">
                <div className="relative aspect-[16/10] overflow-hidden rounded-panel bg-field">
                  <CarPhoto car={previewCar} priority sizes="(min-width: 1024px) 50vw, 100vw" />
                </div>
                {previewCar.features.length ? (
                  <div className="mt-5">
                    <p className="text-xs font-black uppercase tracking-wide text-muted">Features</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {previewCar.features.map((feature) => (
                        <span className="rounded-panel bg-field px-3 py-2 text-xs font-bold text-sub" key={feature}>
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="min-w-0">
                <div className="grid grid-cols-2 gap-x-5 gap-y-4">
                  {[
                    ['Status', previewCar.published ? 'Published' : 'Pending approval'],
                    ['Year', previewCar.year],
                    ['Maker', previewCar.maker],
                    ['Model', previewCar.model],
                    ['Vehicle grade / trim', previewCar.vehicleGrade ?? 'Not provided'],
                    ['Mileage', `${previewCar.mileageKm.toLocaleString()} km`],
                    ['Fuel', previewCar.fuelType],
                    ['Transmission', previewCar.transmission],
                    ['Auction condition grade', previewCar.auctionGrade],
                    ['Chassis', previewCar.chassisCode],
                    ['Location', previewCar.location],
                    ['Auction date', displayDate(previewCar.auctionDate)],
                    ['Advertisement created', displayDate(previewCar.createdAt)],
                  ].map(([label, value]) => (
                    <div className="min-w-0 border-b border-line pb-3" key={label}>
                      <p className="text-xs font-bold uppercase text-muted">{label}</p>
                      <p className="mt-1 break-words text-sm font-black text-foreground">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-5 border-l-4 border-brass bg-jdm-panel p-4 text-white">
                  <p className="text-xs font-bold uppercase text-white/65">Estimated delivered cost</p>
                  <p className="mt-1 text-2xl font-black">{lkr(previewCar.cost.totalLkr)}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-line p-5 sm:flex-row sm:items-center sm:justify-end sm:p-6">
              <button
                className={secondaryButtonClass}
                disabled={reviewingCar}
                onClick={() => beginEditing(previewCar)}
                type="button"
              >
                <Pencil size={17} />
                Edit
              </button>
              <button
                className="inline-flex h-12 items-center justify-center gap-2 rounded-panel bg-red-600 px-5 text-sm font-black text-white hover:bg-red-700 disabled:opacity-50"
                disabled={reviewingCar}
                onClick={() => trashAdvertisement(previewCar)}
                type="button"
              >
                <Trash2 size={17} />
                {confirmingTrash ? 'Confirm trash' : 'Trash'}
              </button>
              <button
                className={previewCar.published ? secondaryButtonClass : primaryButtonClass}
                disabled={reviewingCar}
                onClick={() => reviewPublished(previewCar)}
                type="button"
              >
                <CheckCircle2 size={17} />
                {reviewingCar ? 'Saving...' : previewCar.published ? 'Unpublish' : 'Approve'}
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </main>
  );
}

function numberInput(value: number | undefined) {
  return value === undefined ? '' : String(value);
}

function displayDate(value: string | undefined) {
  if (!value) return 'Not provided';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat('en-LK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}
