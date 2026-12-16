import { isOrderWorkspace } from '../components/orders/order-workspace-validation';
import { forgetOrderRecipient } from '../components/orders/order-workspace-recipient';
import type { OrderWorkspace } from '../components/orders/order-workspace-model';
import { readSessionState } from '../components/workspace-session/use-session-state';

const key = 'rao:ui:orders:workspace';

export const readCachedOrderWorkspace = () =>
  readSessionState<OrderWorkspace | null>(key, null, isOrderWorkspace);

export const cacheOrderWorkspace = (state: OrderWorkspace) =>
  window.sessionStorage.setItem(key, JSON.stringify(state));

export const forgetCachedOrderRecipient = (id: number) => {
  try {
    const workspace = readCachedOrderWorkspace();
    if (workspace) cacheOrderWorkspace(forgetOrderRecipient(workspace, id));
  } catch (error) {
    console.error('Не удалось удалить назначения пациента из сессии:', error);
  }
};
