// Hook lấy thông tin con đang được chọn (phụ huynh có thể có nhiều con)
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { childrenOfParent } from '../../services/selectors';

export function useChild() {
  const { user } = useAuth();
  const { db } = useData();
  const { childId } = useOutletContext() || {};
  const children = childrenOfParent(db, user.refId);
  // Chỉ cho phép xem con được liên kết với tài khoản phụ huynh
  return children.find((c) => c.id === childId) || children[0] || null;
}
