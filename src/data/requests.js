// ===== DỮ LIỆU MẪU: ĐĂNG KÝ GÓI HỌC & PHẢN HỒI =====

// status: Mới đăng ký → Đã xác nhận (đã đóng học phí) → Đã xếp lớp
export const registrations = [
  { id: 'R01', name: 'Nguyễn Hải Đăng', dob: '2010-09-02', phone: '0977 300 401', email: 'haidang.nguyen@gmail.com', packageId: 'P1', preferredShift: 'Tối 2-4-6 (18:00 - 19:30)', parentPhone: '0977 300 400', note: 'Con mất gốc ngữ pháp', status: 'Mới đăng ký', source: 'Website', studentId: null, classId: null, createdAt: '2026-12-03T10:15' },
  { id: 'R02', name: 'Trần Thùy Dương', dob: '1998-04-18', phone: '0977 300 402', email: 'thuyduong.tran@gmail.com', packageId: 'P3', preferredShift: 'Tối 3-5 (19:30 - 21:00, Online)', parentPhone: '', note: 'Đi làm, muốn học online', status: 'Mới đăng ký', source: 'Website', studentId: null, classId: null, createdAt: '2026-12-04T08:30' },
  { id: 'R03', name: 'Hoàng Anh Tuấn', dob: '2007-12-05', phone: '0977 300 403', email: 'anhtuan.hoang@gmail.com', packageId: 'P2', preferredShift: 'Tối 3-5-7 (18:00 - 20:00)', parentPhone: '0977 300 404', note: 'Mục tiêu 6.5 trước tháng 6/2027', status: 'Đã xác nhận', source: 'Website', studentId: null, classId: null, createdAt: '2026-12-01T14:00' },
  { id: 'R04', name: 'Phan Đức Anh', dob: '2011-09-11', phone: '0961 111 215', email: 'hv.ducanh@xedu.vn', packageId: 'P1', preferredShift: 'Sáng T7-CN (08:00 - 09:30)', parentPhone: '0903 222 309', note: '', status: 'Đã xếp lớp', source: 'Phụ huynh', studentId: 'S15', classId: 'C4', createdAt: '2026-11-01T09:00' },
];

export const feedbacks = [
  { id: 'F01', userId: 'U-PH01', senderName: 'Nguyễn Thị Hoa', role: 'parent', studentId: 'S11', type: 'Xin nghỉ phép', title: 'Xin cho cháu Minh Khôi nghỉ buổi 10/12', content: 'Gia đình có việc về quê, xin cho cháu nghỉ buổi học tối thứ 5 ngày 10/12/2026.', status: 'Mới', response: '', createdAt: '2026-12-03T19:20' },
  { id: 'F02', userId: 'U-S07', senderName: 'Hoàng Thị Mai', role: 'student', studentId: 'S07', type: 'Hỗ trợ học tập', title: 'Xin thêm tài liệu Writing Task 2', content: 'Em muốn xin thêm bài mẫu band 7.0 cho dạng Opinion essay ạ.', status: 'Đang xử lý', response: 'Trung tâm đã chuyển yêu cầu tới thầy Hùng.', createdAt: '2026-12-02T21:05' },
  { id: 'F03', userId: 'U-T2', senderName: 'Trần Văn Hùng', role: 'teacher', studentId: null, type: 'Đề xuất đổi lịch / phòng', title: 'Máy chiếu phòng P301 bị mờ', content: 'Đề nghị kiểm tra máy chiếu phòng P301 trước buổi thứ 3 tuần sau.', status: 'Đã xử lý', response: 'Đã thay bóng đèn máy chiếu ngày 02/12.', createdAt: '2026-11-30T20:10' },
  { id: 'F04', userId: 'U-PH05', senderName: 'Đỗ Mạnh Cường', role: 'parent', studentId: 'S05', type: 'Đề xuất chuyển ca', title: 'Đề xuất chuyển sang ca cuối tuần', content: 'Cháu Trang học thêm môn khác buổi tối, gia đình mong chuyển sang lớp sáng T7-CN.', status: 'Mới', response: '', createdAt: '2026-12-04T07:45' },
  { id: 'F05', userId: 'U-S14', senderName: 'Mai Phương Thảo', role: 'student', studentId: 'S14', type: 'Góp ý chất lượng giảng dạy', title: 'Lớp online rất hiệu quả', content: 'Cô Hà dạy rất dễ hiểu, em mong có thêm buổi luyện phát âm.', status: 'Đã xử lý', response: 'Cảm ơn bạn! Trung tâm sẽ bổ sung 2 buổi phát âm miễn phí.', createdAt: '2026-11-28T22:00' },
];
