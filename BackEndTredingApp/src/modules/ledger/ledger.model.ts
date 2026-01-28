import { getModelForClass, modelOptions, prop, index } from '@typegoose/typegoose';
import { BaseModel } from '@src/base';
import { TransactionType } from '../transaction/transaction.model';

export enum WalletType {
  DEPOSIT = 'deposit',
  WINNING = 'winning',
  BONUS = 'bonus',
  SUPER_BONUS = 'superBonus',
}

export enum AccountType {
  DEMO = 'DEMO',
  REAL = 'REAL',
}

/**
 * Ledger Entry - Immutable financial record
 * Single source of truth for all balance calculations
 */
@modelOptions({
  schemaOptions: {
    timestamps: true,
    collection: 'ledger',
  },
})
@index({ userId: 1, walletType: 1, accountType: 1, createdAt: -1 })
@index({ referenceId: 1 })
@index({ userId: 1, accountType: 1, createdAt: -1 })
export class ILedgerEntry extends BaseModel {
  @prop({ required: true, type: String })
  userId!: string;

  @prop({ enum: WalletType, required: true, type: String })
  walletType!: WalletType;

  @prop({ enum: AccountType, required: true, type: String })
  accountType!: AccountType;

  @prop({ enum: TransactionType, required: true, type: String })
  transactionType!: TransactionType;

  /**
   * Amount: positive = credit, negative = debit
   * This follows double-entry bookkeeping principles
   */
  @prop({ required: true, type: Number })
  amount!: number;

  /**
   * Balance snapshot after this entry
   * Cached for performance - avoids summing all entries
   */
  @prop({ required: true, type: Number })
  balanceAfter!: number;

  /**
   * Reference to related entity (trade, transaction, promo, etc.)
   */
  @prop({ type: String })
  referenceId?: string;

  /**
   * Flexible metadata storage
   */
  @prop({ type: Object })
  metadata?: {
    description?: string;
    promoCode?: string;
    tradeAmount?: number;
    wageringContribution?: number;
    [key: string]: any;
  };

  /**
   * For audit trail - who initiated this entry
   */
  @prop({ type: String })
  initiatedBy?: string; // userId or 'SYSTEM' or 'ADMIN'

  /**
   * Immutability flag - once created, cannot be modified
   */
  @prop({ type: Boolean, default: true })
  isImmutable!: boolean;
}

export const LedgerModel = getModelForClass(ILedgerEntry);
