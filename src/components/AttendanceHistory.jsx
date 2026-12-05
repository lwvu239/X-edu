// ===== LỊCH SỬ ĐIỂM DANH CỦA 1 HỌC VIÊN =====
import { useData } from '../context/DataContext';
import { Badge, EmptyState } from './ui';
import { ATTENDANCE_STATUS } from '../data/constants';
import { byId } from '../services/selectors';
import { fmtDate, weekdayLabel } from '../utils/date';

export default function AttendanceHistory({ records }) {
  const { db } = useData();
  const count = (st) => records.filter((r) => r.status === st).length;

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="font-semibold text-slate-900">Lịch sử điểm danh</h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(ATTENDANCE_STATUS).map(([k, v]) => (
            <Badge key={k} color={v.color}>{v.label}: {count(k)}</Badge>
          ))}
        </div>
      </div>
      {records.length === 0 ? (
        <EmptyState title="Chưa có buổi điểm danh nào" />
      ) : (
        <div className="table-wrap max-h-96 overflow-y-auto">
          <table className="table">
            <thead className="sticky top-0">
              <tr><th>Ngày</th><th>Lớp</th><th>Trạng thái</th><th>Ghi chú</th></tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.sessionId}>
                  <td className="whitespace-nowrap">{weekdayLabel(r.date)}, {fmtDate(r.date)}</td>
                  <td>{byId(db.classes, r.classId)?.code}</td>
                  <td><Badge color={ATTENDANCE_STATUS[r.status].color}>{ATTENDANCE_STATUS[r.status].label}</Badge></td>
                  <td className="text-slate-500">{r.note || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
