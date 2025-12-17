import { modelOptions, prop } from '@typegoose/typegoose';

/** ========== EMBEDDED MODELS ========== */

@modelOptions({ schemaOptions: { _id: false } })
export class NameModel {
  @prop({ required: true, trim: true, type: () => String })
  first!: string;

  @prop({ trim: true, type: () => String })
  middle?: string;

  @prop({ required: true, trim: true, type: () => String })
  last!: string;
}

@modelOptions({ schemaOptions: { _id: false } })
export class IGeoLocation {
  @prop({ required: true, type: () => Number })
  lat!: number;

  @prop({ required: true, type: () => Number })
  lng!: number;
}

@modelOptions({ schemaOptions: { _id: false } })
export class Address {
  @prop({ type: () => String, trim: true })
  addressLine1?: string;

  @prop({ type: () => String, trim: true })
  addressLine2?: string;

  @prop({ type: () => String, trim: true })
  city?: string;

  @prop({ type: () => String, trim: true })
  state?: string;

  @prop({ type: () => String, trim: true })
  country?: string;

  @prop({ type: () => String, trim: true })
  postalCode?: string;

  @prop({ type: () => IGeoLocation })
  geoLocation?: IGeoLocation;
}

@modelOptions({ schemaOptions: { _id: false } })
export class SocialMedia {
  @prop({ type: () => String })
  facebook?: string;

  @prop({ type: () => String })
  twitter?: string;

  @prop({ type: () => String })
  linkedin?: string;

  @prop({ type: () => String })
  instagram?: string;

  @prop({ type: () => String })
  youtube?: string;
}

@modelOptions({ schemaOptions: { _id: false } })
export class ContactInfo {
  @prop({ type: () => [String], required: true })
  phone!: string[];

  @prop({ type: () => [String], required: true })
  email!: string[];

  @prop({ type: () => String })
  website?: string;

  @prop({ type: () => String })
  emergencyContact?: string;
}

/** ========== ENUMS ========== */

export enum SubscriptionPlan {
  FREE = 'FREE',
  BASIC = 'BASIC',
  STANDARD = 'STANDARD',
  PREMIUM = 'PREMIUM',
  ENTERPRISE = 'ENTERPRISE',
}

export enum PaymentCycle {
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  YEARLY = 'YEARLY',
  BIANNUAL = 'BIANNUAL',
}
