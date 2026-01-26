import { getModelForClass, modelOptions, prop } from '@typegoose/typegoose';
import { BaseModel } from '@src/base';

export enum TransactionType {
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
  TRADE_WIN_DEPOSIT = 'TRADE_WIN_DEPOSIT',
  TRADE_WIN_WINNING = 'TRADE_WIN_WINNING',
  TRADE_WIN_BONUS = 'TRADE_WIN_BONUS',
  TRADE_WIN_SUPER_BONUS = 'TRADE_WIN_SUPER_BONUS',
  TRADE_LOSS_DEPOSIT = 'TRADE_LOSS_DEPOSIT',
  TRADE_LOSS_WINNING = 'TRADE_LOSS_WINNING',
  TRADE_LOSS_BONUS = 'TRADE_LOSS_BONUS',
  TRADE_LOSS_SUPER_BONUS = 'TRADE_LOSS_SUPER_BONUS',
  BONUS_CREDITED = 'BONUS_CREDITED',
  BONUS_TO_DEPOSIT = 'BONUS_TO_DEPOSIT',
  SUPER_BONUS_CREDITED = 'SUPER_BONUS_CREDITED',
  WAGERING_PROGRESS = 'WAGERING_PROGRESS',
  ADMIN_ADJUSTMENT = 'ADMIN_ADJUSTMENT',
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

export enum AccountType {
  DEMO = 'DEMO',
  REAL = 'REAL',
}

@modelOptions({
  schemaOptions: {
    timestamps: true,
    collection: 'transactions',
  },
})
export class ITransaction extends BaseModel {
  @prop({ required: true, type: String })
  userId!: string;

  @prop({ enum: TransactionType, required: true, type: String })
  type!: TransactionType;

  @prop({ required: true, type: Number })
  amount!: number;

  @prop({ enum: AccountType, required: true, type: String })
  accountType!: AccountType;

  @prop({ enum: TransactionStatus, default: TransactionStatus.PENDING, type: String })
  status!: TransactionStatus;

  @prop({ type: String })
  description?: string;

  @prop({ type: String })
  referenceId?: string; // For linking to trades or external payment references

  @prop({ type: String })
  walletType?: string; // 'deposit', 'winning', 'bonus', 'superBonus'

  @prop({ type: String })
  promoCodeId?: string; // Link to promo code if applicable

  @prop({ type: Number })
  wageringContribution?: number; // Amount contributed to wagering

  @prop({ type: Number })
  balanceBefore?: number;

  @prop({ type: Number })
  balanceAfter?: number;
}

export const TransactionModel = getModelForClass(ITransaction);
