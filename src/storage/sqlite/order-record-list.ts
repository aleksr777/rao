import { getDatabase } from './database';
import { isOrderForm } from '../../components/orders/order-workspace-validation';
import type { OrderForm } from '../../components/orders/order-workspace-model';

export type OrderRecord = {
  id: number;
  recipientId: number;
  form: OrderForm;
  updatedAt: number;
};

export const listOrderRecords = async (recipientId: number): Promise<OrderRecord[]> => {
  const db = await getDatabase();
  const rows = db.exec({
    sql: `SELECT id, recipient_id AS recipientId, values_json AS valuesJson, updated_at AS updatedAt
      FROM order_records WHERE recipient_id = $id ORDER BY date DESC, id DESC`,
    bind: { $id: recipientId },
    rowMode: 'object',
    returnValue: 'resultRows',
  }) as Array<{ id: number; recipientId: number; valuesJson: string; updatedAt: number }>;

  return rows.map(({ valuesJson, ...row }) => {
    const { form } = JSON.parse(valuesJson) as { form: unknown };
    if (!isOrderForm(form)) throw new Error('Не удалось прочитать сохранённые назначения.');
    return { ...row, form };
  });
};
