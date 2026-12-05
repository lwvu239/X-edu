// ===== CONTEXT DỮ LIỆU =====
// Giữ toàn bộ "cơ sở dữ liệu" trong React state, mọi vai trò dùng chung 1 nguồn
// => thao tác của vai trò này (VD: GV công bố điểm) hiển thị ngay cho vai trò khác.
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loadDB, saveDB, resetDB } from '../services/storage';
import * as auth from '../services/authService';
import * as training from '../services/trainingService';
import * as schedule from '../services/scheduleService';
import * as learning from '../services/learningService';
import * as feedback from '../services/feedbackService';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [db, setDb] = useState(loadDB);

  // Tự động lưu mỗi khi dữ liệu thay đổi
  useEffect(() => saveDB(db), [db]);

  // Bọc các hàm service (db, ...args) => db mới thành action gọi được từ giao diện
  const actions = useMemo(() => {
    const wrap = (fn) => (...args) => setDb((prev) => fn(prev, ...args));
    return {
      changePassword: wrap(auth.changePassword),
      // Gói học & đăng ký
      addPackage: wrap(training.addPackage),
      updatePackage: wrap(training.updatePackage),
      deletePackage: wrap(training.deletePackage),
      createRegistration: wrap(training.createRegistration),
      updateRegistrationStatus: wrap(training.updateRegistrationStatus),
      assignRegistrationToClass: wrap(training.assignRegistrationToClass),
      // Lớp & học viên
      createClass: wrap(training.createClass),
      updateClass: wrap(training.updateClass),
      deleteClass: wrap(training.deleteClass),
      addStudentToClass: wrap(training.addStudentToClass),
      removeStudentFromClass: wrap(training.removeStudentFromClass),
      updateStudent: wrap(training.updateStudent),
      // Thời khóa biểu
      addSession: wrap(schedule.addSession),
      updateSession: wrap(schedule.updateSession),
      deleteSession: wrap(schedule.deleteSession),
      // Học tập
      addMaterial: wrap(learning.addMaterial),
      deleteMaterial: wrap(learning.deleteMaterial),
      addAssignment: wrap(learning.addAssignment),
      deleteAssignment: wrap(learning.deleteAssignment),
      submitAssignment: wrap(learning.submitAssignment),
      submitTest: wrap(learning.submitTest),
      gradeSubmission: wrap(learning.gradeSubmission),
      publishScores: wrap(learning.publishScores),
      saveAttendance: wrap(learning.saveAttendance),
      // Phản hồi
      createFeedback: wrap(feedback.createFeedback),
      updateFeedback: wrap(feedback.updateFeedback),
      // Khôi phục dữ liệu mẫu ban đầu
      resetData: () => setDb(resetDB()),
    };
  }, []);

  const value = useMemo(() => ({ db, actions }), [db, actions]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
