import { Application } from 'express';
import { UserRouter } from './user/user.router';
import WalletRouter from './wallet/wallet.router';
import TransactionRouter from './transaction/transaction.router';
import PromoRouter from './promo/promo.router';
import LedgerRouter from './ledger/ledger.router';

export default function initializeModules(app: Application): void {
  app.use('/api/users', UserRouter);
  app.use('/api/wallet', WalletRouter);
  app.use('/api/transactions', TransactionRouter);
  app.use('/api/promo-codes', PromoRouter);
  app.use('/api/ledger', LedgerRouter);
}
