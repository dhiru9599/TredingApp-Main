import { getModelForClass, modelOptions, prop } from '@typegoose/typegoose';
import { BaseModel } from '@src/base';

export enum PromoCodeType {
  FIRST_DEPOSIT = 'FIRST_DEPOSIT',
  ADDITIONAL_DEPOSIT = 'ADDITIONAL_DEPOSIT',
  REFERRAL = 'REFERRAL',
  SPECIAL = 'SPECIAL',
}

export enum PromoCodeStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  EXPIRED = 'EXPIRED',
}

@modelOptions({
  schemaOptions: {
    timestamps: true,
    collection: 'promo_codes',
  },
})
export class IPromoCode extends BaseModel {
  @prop({ required: true, unique: true, uppercase: true, type: String })
  code!: string;

  @prop({ enum: PromoCodeType, required: true, type: String })
  type!: PromoCodeType;

  @prop({ required: true, type: Number, min: 0, max: 100 })
  bonusPercentage!: number; // e.g., 50 for 50% bonus

  @prop({ required: true, type: Number, min: 0 })
  minDeposit!: number;

  @prop({ type: Number, min: 0 })
  maxDeposit?: number;

  @prop({ type: Number, min: 0 })
  maxBonusAmount?: number; // Cap on bonus amount

  @prop({ type: Number, default: 1, min: 1 })
  usageLimit!: number; // How many times each user can use this code

  @prop({ type: Number, default: 0 })
  totalUsageLimit?: number; // Total times this code can be used across all users

  @prop({ type: Number, default: 0 })
  totalUsageCount!: number; // How many times it's been used

  @prop({ type: Number, default: 1, min: 1 })
  wageringMultiplier!: number; // e.g., 3 means user must trade 3x bonus amount

  @prop({ enum: PromoCodeStatus, default: PromoCodeStatus.ACTIVE, type: String })
  status!: PromoCodeStatus;

  @prop({ type: Date })
  validFrom?: Date;

  @prop({ type: Date })
  validUntil?: Date;

  @prop({ type: String })
  description?: string;

  @prop({ type: Boolean, default: false })
  isFirstDepositOnly!: boolean;
}

export const PromoCodeModel = getModelForClass(IPromoCode);
