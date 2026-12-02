export type LedgerStatus = 'cleared' | 'in_debt' | 'credit';

export interface LedgerSummary {
  totalDispatched: number;
  totalPaid: number;
  outstandingBalance: number;
  status: LedgerStatus;
}

export function computeLedgerSummary(totalDispatched: number, totalPaid: number): LedgerSummary {
  const dispatched = Number(totalDispatched) || 0;
  const paid = Number(totalPaid) || 0;
  const outstandingBalance = dispatched - paid;

  let status: LedgerStatus = 'cleared';
  if (outstandingBalance > 0) {
    status = 'in_debt';
  } else if (outstandingBalance < 0) {
    status = 'credit';
  }

  return {
    totalDispatched: dispatched,
    totalPaid: paid,
    outstandingBalance,
    status,
  };
}
