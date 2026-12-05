// ===== DỮ LIỆU MẪU: HỌC LIỆU, BÀI TẬP / BÀI TEST, BÀI NỘP =====

export const materials = [
  { id: 'M1', classId: 'C1', title: 'Slide Unit 1 - Introduction to IELTS', type: 'Slide', url: 'Unit1_Intro_IELTS.pptx', createdAt: '2026-11-02T20:00' },
  { id: 'M2', classId: 'C1', title: 'Tài liệu Writing Task 1 - Line graph', type: 'PDF', url: 'Writing_Task1_LineGraph.pdf', createdAt: '2026-11-27T20:00' },
  { id: 'M3', classId: 'C1', title: 'Link học online dự phòng (Google Meet)', type: 'Link', url: 'https://meet.google.com/xed-ifou-001', createdAt: '2026-11-02T20:05' },
  { id: 'M4', classId: 'C2', title: 'Bộ đề Cambridge 18 - Test 1', type: 'PDF', url: 'Cambridge18_Test1.pdf', createdAt: '2026-11-10T21:00' },
  { id: 'M5', classId: 'C2', title: 'Slide Task 2 - Opinion essay structure', type: 'Slide', url: 'Task2_Opinion.pptx', createdAt: '2026-11-24T21:00' },
  { id: 'M6', classId: 'C3', title: 'Phòng học Zoom cố định', type: 'Link', url: 'https://zoom.us/j/8812345678', createdAt: '2026-11-10T19:00' },
  { id: 'M7', classId: 'C3', title: 'Mẫu câu giao tiếp tại nhà hàng', type: 'PDF', url: 'Restaurant_Phrases.pdf', createdAt: '2026-11-26T21:00' },
  { id: 'M8', classId: 'C4', title: 'Slide Vocabulary - Family & Hobbies', type: 'Slide', url: 'Vocab_Family_Hobbies.pptx', createdAt: '2026-11-22T10:00' },
];

// Câu hỏi trắc nghiệm: answer = chỉ số đáp án đúng (0..3)
const miniTestQuestions = [
  { q: 'She ___ to school every day.', options: ['go', 'goes', 'going', 'gone'], answer: 1 },
  { q: 'I have lived here ___ 2015.', options: ['for', 'since', 'from', 'in'], answer: 1 },
  { q: 'Choose the synonym of "rapid".', options: ['slow', 'quick', 'steady', 'weak'], answer: 1 },
  { q: 'If it rains tomorrow, we ___ at home.', options: ['stay', 'stayed', 'will stay', 'would stay'], answer: 2 },
  { q: 'The number of students ___ increased sharply.', options: ['have', 'has', 'are', 'were'], answer: 1 },
  { q: '"Fluctuate" nghĩa là gì?', options: ['Tăng đều', 'Giảm mạnh', 'Dao động', 'Giữ nguyên'], answer: 2 },
  { q: 'He is interested ___ learning English.', options: ['on', 'at', 'in', 'with'], answer: 2 },
  { q: 'This is the ___ book I have ever read.', options: ['good', 'better', 'best', 'well'], answer: 2 },
  { q: 'By the time we arrived, the film ___.', options: ['started', 'has started', 'had started', 'starts'], answer: 2 },
  { q: 'Choose the correct word: "a ___ of information"', options: ['piece', 'slice', 'bar', 'loaf'], answer: 0 },
];

const vocabQuizQuestions = [
  { q: '"Grandparents" là gì?', options: ['Ông bà', 'Cô chú', 'Anh chị', 'Họ hàng'], answer: 0 },
  { q: 'My hobby is ___ photos.', options: ['take', 'taking', 'took', 'taken'], answer: 1 },
  { q: '"Sibling" nghĩa là?', options: ['Bố mẹ', 'Anh chị em ruột', 'Bạn thân', 'Hàng xóm'], answer: 1 },
  { q: 'She enjoys ___ the piano.', options: ['play', 'playing', 'to playing', 'played'], answer: 1 },
  { q: 'Từ trái nghĩa của "boring" là?', options: ['dull', 'tired', 'interesting', 'lazy'], answer: 2 },
];

// type: 'Bài tập' (tự luận/kỹ năng, GV chấm tay) | 'Bài test' (trắc nghiệm tự chấm, có thời gian)
export const assignments = [
  { id: 'A01', classId: 'C1', type: 'Bài tập', title: 'Reading Unit 1 - True/False/Not Given', description: 'Làm bài đọc trang 12-15, nộp file ảnh hoặc PDF đáp án.', deadline: '2026-11-20T23:59', duration: null, questions: [], createdAt: '2026-11-16T20:00' },
  { id: 'A02', classId: 'C1', type: 'Bài tập', title: 'Listening Practice - Section 1 & 2', description: 'Nghe audio và điền đáp án vào file Word đính kèm.', deadline: '2026-11-25T23:59', duration: null, questions: [], createdAt: '2026-11-20T20:00' },
  { id: 'A03', classId: 'C1', type: 'Bài tập', title: 'Writing Task 1 - Mô tả biểu đồ đường', description: 'Viết tối thiểu 150 từ mô tả biểu đồ trong slide trang 8.', deadline: '2026-12-02T23:59', duration: null, questions: [], createdAt: '2026-11-27T20:00' },
  { id: 'A04', classId: 'C1', type: 'Bài test', title: 'Mini test Unit 1-3 (Trắc nghiệm)', description: '10 câu trắc nghiệm ngữ pháp & từ vựng, hệ thống tự chấm.', deadline: '2026-12-10T23:59', duration: 15, questions: miniTestQuestions, createdAt: '2026-12-02T20:00' },
  { id: 'A05', classId: 'C1', type: 'Bài tập', title: 'Speaking Part 1 - Hometown (ghi âm)', description: 'Ghi âm câu trả lời 4 câu hỏi Part 1 về chủ đề Hometown (2-3 phút).', deadline: '2026-12-08T23:59', duration: null, questions: [], createdAt: '2026-12-02T20:10' },
  { id: 'A06', classId: 'C2', type: 'Bài tập', title: 'Writing Task 2 - Opinion essay', description: 'Some people think university education should be free. To what extent do you agree?', deadline: '2026-12-01T23:59', duration: null, questions: [], createdAt: '2026-11-24T21:00' },
  { id: 'A07', classId: 'C3', type: 'Bài tập', title: 'Giới thiệu bản thân (ghi âm)', description: 'Ghi âm đoạn giới thiệu bản thân 1 phút.', deadline: '2026-11-24T23:59', duration: null, questions: [], createdAt: '2026-11-17T21:00' },
  { id: 'A08', classId: 'C3', type: 'Bài tập', title: 'Role-play: Gọi món tại nhà hàng (ghi âm Speaking)', description: 'Ghi âm hội thoại gọi món theo mẫu câu trong tài liệu.', deadline: '2026-12-06T23:59', duration: null, questions: [], createdAt: '2026-11-26T21:00' },
  { id: 'A09', classId: 'C4', type: 'Bài test', title: 'Vocabulary Quiz - Family & Hobbies', description: '5 câu trắc nghiệm từ vựng, làm trong 10 phút.', deadline: '2026-12-13T23:59', duration: 10, questions: vocabQuizQuestions, createdAt: '2026-11-29T10:00' },
];

// Bài nộp: score = null nghĩa là chưa chấm; published = đã công bố cho học viên/phụ huynh
const sub = (id, assignmentId, studentId, submittedAt, file, score = null, comment = '', published = false) => ({
  id, assignmentId, studentId, submittedAt,
  files: file ? [{ name: file, type: file.split('.').pop().toUpperCase() }] : [],
  note: '', answers: null, autoScore: null, score, comment, published,
  gradedAt: score !== null ? '2026-12-03T21:00' : null,
});

export const submissions = [
  // A01 - Reading (đã chấm, đã công bố)
  sub('SB01', 'A01', 'S01', '2026-11-19T21:10', 'MinhAnh_Reading1.pdf', 6.0, 'Nắm được dạng bài, cần đọc kỹ từ khóa phủ định.', true),
  sub('SB02', 'A01', 'S02', '2026-11-20T22:30', 'GiaBao_Reading1.jpg', 7.0, 'Làm tốt, chú ý quản lý thời gian.', true),
  sub('SB03', 'A01', 'S03', '2026-11-20T20:00', 'KhanhLinh_Reading1.pdf', 7.5, 'Rất tốt!', true),
  sub('SB04', 'A01', 'S04', '2026-11-21T08:15', 'HoangNam_Reading1.pdf', 5.0, 'Nộp trễ hạn, cần ôn lại dạng Not Given.', true),
  sub('SB05', 'A01', 'S05', '2026-11-18T19:45', 'ThuTrang_Reading1.pdf', 6.5, 'Khá, tiếp tục phát huy.', true),
  // A02 - Listening (đã chấm, đã công bố)
  sub('SB06', 'A02', 'S01', '2026-11-24T20:20', 'MinhAnh_Listening.docx', 7.0, 'Tiến bộ rõ ở Section 2.', true),
  sub('SB07', 'A02', 'S02', '2026-11-25T21:00', 'GiaBao_Listening.docx', 7.5, 'Tốt.', true),
  sub('SB08', 'A02', 'S03', '2026-11-25T19:00', 'KhanhLinh_Listening.docx', 8.0, 'Xuất sắc, nghe số liệu chính xác.', true),
  sub('SB09', 'A02', 'S05', '2026-11-25T23:10', 'ThuTrang_Listening.docx', 6.0, 'Cần luyện chính tả tên riêng.', true),
  // A03 - Writing Task 1 (một phần đã chấm, còn bài chưa chấm)
  sub('SB10', 'A03', 'S01', '2026-12-01T22:05', 'MinhAnh_WritingT1.docx', 6.5, 'Bố cục rõ ràng, cần đa dạng từ vựng mô tả xu hướng.', true),
  sub('SB11', 'A03', 'S02', '2026-12-02T20:40', 'GiaBao_WritingT1.docx', 7.0, 'Overview tốt, chú ý thì của động từ.', true),
  sub('SB12', 'A03', 'S03', '2026-12-02T21:15', 'KhanhLinh_WritingT1.pdf'),
  sub('SB13', 'A03', 'S04', '2026-12-03T09:30', 'HoangNam_WritingT1.docx'),
  // A06 - Writing Task 2 lớp Intensive
  sub('SB14', 'A06', 'S06', '2026-11-30T22:00', 'DucHuy_Task2.docx'),
  sub('SB15', 'A06', 'S07', '2026-12-01T21:30', 'ThiMai_Task2.docx'),
  sub('SB16', 'A06', 'S08', '2026-12-01T23:20', 'QuangMinh_Task2.pdf'),
  sub('SB17', 'A06', 'S09', '2026-11-29T20:00', 'NgocHan_Task2.docx', 6.0, 'Lập luận hợp lý, cần thêm ví dụ cụ thể.', true),
  // A07 - Giới thiệu bản thân (lớp giao tiếp)
  sub('SB18', 'A07', 'S11', '2026-11-23T20:00', 'MinhKhoi_Intro.mp3', 8.0, 'Phát âm rõ ràng, tự tin. Rất tốt!', true),
  sub('SB19', 'A07', 'S12', '2026-11-24T21:00', 'BaoNgoc_Intro.m4a', 7.5, 'Tốt, chú ý ngữ điệu câu hỏi.', true),
  sub('SB20', 'A07', 'S13', '2026-11-25T07:30', 'GiaHuy_Intro.mp3', 6.5, 'Nộp trễ. Cần nói chậm và rõ hơn.', true),
  sub('SB21', 'A07', 'S14', '2026-11-22T19:00', 'PhuongThao_Intro.mp3', 8.5, 'Xuất sắc.', true),
  // A08 - Role-play
  sub('SB22', 'A08', 'S12', '2026-12-03T20:30', 'BaoNgoc_Roleplay.m4a'),
];

// Bài test trắc nghiệm đã làm (Gia Bảo làm Mini test - tự chấm)
submissions.push({
  id: 'SB23', assignmentId: 'A04', studentId: 'S02', submittedAt: '2026-12-03T21:40', files: [], note: '',
  answers: { 0: 1, 1: 1, 2: 1, 3: 2, 4: 0, 5: 2, 6: 2, 7: 2, 8: 1, 9: 0 },
  autoScore: 8, score: 8, comment: '', published: true, gradedAt: '2026-12-03T21:40',
});
