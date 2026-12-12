export type CostBreakdown = {
  auctionPriceJpy: number;
  exchangeRateLkr: number;
  exchangeRateDate?: string;
  exchangeRateSource?: string;
  exchangeRateProvider?: string;
  websiteValueRecordId?: string;
  websiteValueNo?: number;
  websiteValueJpy?: number;
  websiteValueVehicleModel?: string;
  websiteValueGrade?: string;
  websiteValueDrivetrain?: '2WD' | '4WD';
  websiteValueSourceUrl?: string;
  websiteValueTaxIncluded?: boolean;
  websiteValueTaxRate?: number;
  websiteValueDepreciationRate?: number;
  websiteValueEffectiveFrom?: string;
  websiteValueNetJpy?: number;
  websiteValueAssessedFobJpy?: number;
  websiteValueCifJpy?: number;
  websiteValueCifLkr?: number;
  yellowBookValueJpy?: number;
  depreciationRate?: number;
  freightJpy?: number;
  yellowBookFreightJpy?: number;
  insuranceJpy?: number;
  invoiceCifJpy?: number;
  referenceCifJpy?: number;
  referenceCifLkr?: number;
  referenceTotalLkr?: number;
  referenceExchangeRateLkr?: number;
  referenceModel?: string;
  referenceSource?: string;
  calculationBasis?: string;
  auctionPriceLkr: number;
  invoiceCifLkr?: number;
  yellowBookCifLkr?: number;
  taxableCifLkr?: number;
  taxableCifSource?: string;
  shippingLkr: number;
  insuranceLkr: number;
  cidRate?: number;
  cidSurchargeRate?: number;
  cidBaseLkr?: number;
  cidSurchargeLkr?: number;
  exciseRatePerUnitLkr?: number;
  exciseUnit?: 'cc' | 'kW';
  exciseDutyLkr?: number;
  luxuryThresholdLkr?: number;
  luxuryRate?: number;
  luxuryTaxLkr?: number;
  vehicleEntitlementLevyLkr?: number;
  comExmSealLkr?: number;
  ssclRate?: number;
  ssclLkr?: number;
  importDutyLkr: number;
  vatLkr: number;
  vatRate?: number;
  vehicleType?: string;
  fuelType?: string;
  engineCapacity?: number;
  motorPowerKw?: number;
  manufactureYear?: number;
  bankChargesLkr?: number;
  clearingChargesLkr?: number;
  supplierCommissionLkr?: number;
  importerCommissionLkr?: number;
  depositLkr?: number;
  totalOtherCostsLkr?: number;
  taxPolicyName?: string;
  taxPolicyEffectiveFrom?: string;
  portHandlingLkr: number;
  localTransportLkr: number;
  serviceFeeLkr: number;
  totalLkr: number;
};

export type Car = {
  _id: string;
  title: string;
  maker: string;
  model: string;
  modelCode?: string;
  vehicleGrade?: string;
  categoryId?: string;
  categoryMeaning?: string;
  year: number;
  mileageKm: number;
  fuelType: string;
  transmission: string;
  auctionGrade: string;
  chassisCode: string;
  location: string;
  auctionDate?: string;
  source: string;
  sourceUrl?: string;
  images: string[];
  features: string[];
  cost: CostBreakdown;
  status: 'available' | 'reserved' | 'sold';
  published?: boolean;
  createdBy?: string;
  createdByName?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type CarSummary = Pick<
  Car,
  | '_id'
  | 'title'
  | 'maker'
  | 'model'
  | 'vehicleGrade'
  | 'year'
  | 'mileageKm'
  | 'fuelType'
  | 'transmission'
  | 'auctionGrade'
  | 'location'
  | 'auctionDate'
  | 'source'
  | 'images'
  | 'status'
  | 'createdBy'
  | 'createdAt'
> & {
  cost: Pick<CostBreakdown, 'auctionPriceJpy' | 'totalLkr'>;
};

export type CustomerHandover = {
  _id: string;
  imageUrl: string;
  cardImageUrl?: string;
  origin?: 'bundled' | 'uploaded';
  portrait?: boolean;
  sourceKey?: string;
  createdAt: string;
  updatedAt?: string;
};
