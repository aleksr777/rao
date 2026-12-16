import { listOrderRecords } from './order-record-list';
import type { DatabaseRequest } from './database-types';
import { loadOrderWorkspace, saveOrderRecord, saveOrderWorkspace } from './order-record-store';

export const dispatchOrderRequest = (request: DatabaseRequest) => {
  switch (request.action) {
    case 'orders:list-records':
      return listOrderRecords((request.payload as { recipientId: number }).recipientId);
    case 'orders:load':
      return loadOrderWorkspace();
    case 'orders:save-workspace':
      return saveOrderWorkspace(request.payload as Parameters<typeof saveOrderWorkspace>[0]);
    case 'orders:save-record':
      return saveOrderRecord(request.payload as Parameters<typeof saveOrderRecord>[0]);
    default:
      throw new Error('Неизвестная операция с назначениями.');
  }
};
