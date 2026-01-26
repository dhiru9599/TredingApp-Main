import { getModelForClass, modelOptions, prop } from '@typegoose/typegoose';
import { BaseModel } from '@src/base';

@modelOptions({
  schemaOptions: {
    timestamps: true,
    collection: 'promo_usages',
  },
})
export class IPromoUsage extends BaseModel {
  @prop({ required: true, type: String })
  userId!: string;

  @prop({ required: true, type: String })
  promoCodeId!: string;

  @prop({ required: true, type: String })
  code!: string;

  @prop({ required: true, type: Number })
  depositAmount!: number;

  @prop({ required: true, type: Number })
  bonusAmount!: number;

  @prop({ required: true, type: Number })
  wageringRequired!: number;

  @prop({ type: Number, default: 0 })
  wageringCompleted!: number;

  @prop({ type: Boolean, default: false })
  isWageringComplete!: boolean;

  @prop({ type: Date })
  completedAt?: Date;
}

export const PromoUsageModel = getModelForClass(IPromoUsage);
