import { BaseModel, NameModel } from '@src/base';
import { prop, getModelForClass, modelOptions } from '@typegoose/typegoose';
import { AccessScope, UserRole, UserStatus, AccountType } from './userEnum';

@modelOptions({
  schemaOptions: {
    timestamps: true,
    collection: 'users',
  },
})
export class IUser extends BaseModel {
  @prop({ _id: false, type: () => NameModel })
  name?: NameModel;

  @prop({ required: true, unique: true, lowercase: true, type: String })
  email!: string;

  @prop({ required: true, minlength: 6, type: String })
  password!: string;

  @prop({ enum: UserRole, default: UserRole.TRADER, type: String })
  role?: UserRole;

  @prop({ enum: AccessScope, default: AccessScope.PLATFORM, type: String })
  accessScope!: AccessScope;

  @prop({ enum: UserStatus, default: UserStatus.ACTIVE, type: String })
  status!: UserStatus;

  @prop({ type: String })
  refreshTokenHash?: string;

  // Multi-Wallet System
  // 1. Deposit Wallet - 100% tradeable, NOT withdrawable
  @prop({ type: Number, default: 0 })
  depositBalance!: number;

  // 2. Winning Wallet - 100% tradeable AND withdrawable
  @prop({ type: Number, default: 0 })
  winningBalance!: number;

  // 3. Bonus Wallet - Requires wagering, converts to deposit after wagering complete
  @prop({ type: Number, default: 0 })
  bonusBalance!: number;

  // 4. Super Bonus Wallet - Auto 5% contribution on trades
  @prop({ type: Number, default: 0 })
  superBonusBalance!: number;

  // Demo Account Balances (separate from real)
  @prop({ type: Number, default: 10000 })
  demoDepositBalance!: number;

  @prop({ type: Number, default: 0 })
  demoWinningBalance!: number;

  @prop({ type: Number, default: 0 })
  demoBonusBalance!: number;

  @prop({ type: Number, default: 0 })
  demoSuperBonusBalance!: number;

  @prop({ enum: AccountType, default: AccountType.DEMO, type: String })
  accountType!: AccountType;

  // Wagering System
  @prop({ type: Number, default: 0 })
  wageringRequired!: number; // Total wagering required to unlock bonus

  @prop({ type: Number, default: 0 })
  wageringCompleted!: number; // Amount of wagering completed

  @prop({ type: Number, default: 0 })
  pendingBonusConversion!: number; // Bonus amount pending conversion to deposit

  // Trading statistics
  @prop({ type: Number, default: 0 })
  totalProfit!: number;

  @prop({ type: Number, default: 0 })
  totalLoss!: number;

  @prop({ type: Number, default: 0 })
  totalTrades!: number;

  @prop({ type: Number, default: 0 })
  winRate!: number;

  @prop({ type: Number, default: 0 })
  totalDeposited!: number;

  @prop({ type: Number, default: 0 })
  totalWithdrawn!: number;

  // KYC & Compliance
  @prop({ type: Boolean, default: false })
  kycVerified!: boolean;

  @prop({ type: String, enum: ['PENDING', 'APPROVED', 'REJECTED', 'NOT_SUBMITTED'], default: 'NOT_SUBMITTED' })
  kycStatus?: string;

  @prop({ type: Date })
  kycVerifiedAt?: Date;

  @prop({ type: String })
  kycRejectionReason?: string;

  // Account Security
  @prop({ type: Boolean, default: false })
  isSuspended!: boolean;

  @prop({ type: String })
  suspensionReason?: string;

  @prop({ type: Date })
  suspendedAt?: Date;

  // Withdrawal Limits
  @prop({ type: Number, default: 10000 })
  dailyWithdrawalLimit!: number;

  @prop({ type: Number, default: 50000 })
  monthlyWithdrawalLimit!: number;

  @prop({ type: Number, default: 10 })
  minWithdrawalAmount!: number;
}

export const UserModel = getModelForClass(IUser);
export { UserRole, AccessScope, UserStatus, AccountType } from './userEnum';

