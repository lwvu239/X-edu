// ===== DỊCH VỤ PHẢN HỒI / HỖ TRỢ =====
import { genId } from '../utils/helpers';
import { nowISO } from '../utils/date';

export const createFeedback = (db, data) => ({
  ...db,
  feedbacks: [{ ...data, id: genId('F'), status: 'Mới', response: '', createdAt: nowISO() }, ...db.feedbacks],
});

export const updateFeedback = (db, id, data) => ({
  ...db,
  feedbacks: db.feedbacks.map((f) => (f.id === id ? { ...f, ...data } : f)),
});
