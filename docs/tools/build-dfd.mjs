// Sinh DFD của X-EduManage theo 2 bộ ký hiệu Yourdon–Coad và Gane–Sarson.
// Dùng: node build.mjs <thư mục docs>
import { instance } from '@viz-js/viz';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const DOCS = process.argv[2];
const IMG = path.join(DOCS, 'images');
fs.mkdirSync(IMG, { recursive: true });

/* ---------------- Tác nhân, kho ---------------- */
const E = {
  KH: 'Khách', QL: 'Quản lý\nđào tạo', GV: 'Giáo viên', HV: 'Học viên', PH: 'Phụ huynh',
};
const D = {
  D1: 'Tài khoản', D2: 'Gói học', D3: 'Đơn đăng ký', D4: 'Hồ sơ người dùng', D5: 'Lớp học',
  D6: 'Lịch học', D7: 'Điểm danh', D8: 'Học liệu', D9: 'Bài tập / bài test', D10: 'Bài nộp', D11: 'Phản hồi',
};
const ent = (...ks) => Object.fromEntries(ks.map((k) => [k, { type: 'entity', name: E[k] }]));
const sto = (...ks) => Object.fromEntries(ks.map((k) => [k, { type: 'store', num: k, name: D[k] }]));
const proc = (k, num, name) => ({ [k]: { type: 'process', num, name } });

/* ---------------- Sơ đồ ----------------
   Cạnh: [từ, đến, nhãn, 'both'?]. Bộ sinh tự xoay cạnh để tác nhân nằm bên trái,
   kho nằm bên phải tiến trình (tác nhân có right:true thì nằm bên phải). */
const diagrams = [
  {
    id: 'muc-0', title: 'DFD mức 0 (sơ đồ ngữ cảnh)',
    nodes: {
      KH: { type: 'entity', name: E.KH }, QL: { type: 'entity', name: E.QL },
      GV: { type: 'entity', name: E.GV, right: true }, HV: { type: 'entity', name: E.HV, right: true },
      PH: { type: 'entity', name: E.PH, right: true },
      ...proc('P0', '0', 'Hệ thống\nquản lý đào tạo\nX-EduManage'),
    },
    edges: [
      ['KH', 'P0', 'F1. Đăng ký gói học'],
      ['P0', 'KH', 'F2. Gói học,\nlịch khai giảng'],
      ['QL', 'P0', 'F3. Dữ liệu\nquản lý đào tạo'],
      ['P0', 'QL', 'F4. Đơn mới, cảnh báo,\nbáo cáo'],
      ['GV', 'P0', 'F5. Dữ liệu giảng dạy'],
      ['P0', 'GV', 'F6. Lịch dạy, bài nộp,\nthống kê'],
      ['HV', 'P0', 'F7. Đăng ký, bài làm,\nphản hồi'],
      ['P0', 'HV', 'F8. Lịch học, điểm,\nkết quả'],
      ['PH', 'P0', 'F9. Đăng ký hộ,\nxin nghỉ, góp ý'],
      ['P0', 'PH', 'F10. Lịch học,\nđiểm của con'],
    ],
  },
  {
    id: 'muc-1-phan-1', title: 'DFD mức 1 – Phần 1: Tài khoản và tuyển sinh (1.0, 2.0)',
    nodes: {
      ...ent('QL', 'GV', 'HV', 'PH', 'KH'),
      ...proc('P1', '1.0', 'Đăng nhập và\nđổi mật khẩu'),
      ...proc('P2', '2.0', 'Quản lý\ntuyển sinh'),
      ...sto('D1', 'D4', 'D2', 'D3', 'D5'),
    },
    edges: [
      ['QL', 'P1', 'Email, mật khẩu'], ['GV', 'P1', 'Email, mật khẩu'],
      ['HV', 'P1', 'Email, mật khẩu'], ['PH', 'P1', 'Email, mật khẩu'],
      ['P1', 'QL', 'Phiên đăng nhập,\nvai trò'], ['P1', 'GV', 'Phiên đăng nhập,\nvai trò'],
      ['P1', 'HV', 'Phiên đăng nhập,\nvai trò'], ['P1', 'PH', 'Phiên đăng nhập,\nvai trò'],
      ['D4', 'P1', 'Hồ sơ theo MaHoSo'],
      ['P1', 'D1', 'Đọc tài khoản,\nghi mật khẩu mới', 'both'],
      ['KH', 'P2', 'Thông tin đăng ký'], ['HV', 'P2', 'Thông tin đăng ký'], ['PH', 'P2', 'Thông tin đăng ký'],
      ['QL', 'P2', 'Gói học, duyệt / hủy đơn,\nchọn lớp'],
      ['P2', 'KH', 'Gói học,\nlịch khai giảng'],
      ['P2', 'HV', 'Trạng thái,\nlịch sử đơn'], ['P2', 'PH', 'Trạng thái,\nlịch sử đơn'],
      ['P2', 'QL', 'Danh sách\nđơn đăng ký'],
      ['P2', 'D2', 'Gói học', 'both'], ['P2', 'D3', 'Đơn đăng ký', 'both'],
      ['P2', 'D5', 'Lớp, xếp HV vào lớp', 'both'],
      ['P2', 'D4', 'Hồ sơ HV mới,\nliên kết PH'], ['P2', 'D1', 'Tài khoản HV mới'],
    ],
  },
  {
    id: 'muc-1-phan-2', title: 'DFD mức 1 – Phần 2: Lớp, thời khóa biểu, điểm danh (3.0, 4.0, 6.0)',
    nodes: {
      ...ent('QL', 'GV'),
      ...proc('P3', '3.0', 'Quản lý lớp\nvà học viên'),
      ...proc('P4', '4.0', 'Quản lý\nthời khóa biểu'),
      ...proc('P6', '6.0', 'Điểm danh'),
      ...sto('D2', 'D4', 'D5', 'D6', 'D7'),
    },
    edges: [
      ['QL', 'P3', 'Thông tin lớp, phân công GV,\nthêm / bớt HV, trạng thái HV'],
      ['P3', 'QL', 'Danh sách lớp,\nhồ sơ HV'],
      ['D2', 'P3', 'Gói học'],
      ['P3', 'D5', 'Lớp, danh sách HV', 'both'], ['P3', 'D4', 'Hồ sơ HV, GV', 'both'],
      ['P3', 'D6', 'Xóa ca của\nlớp bị xóa'],
      ['QL', 'P4', 'Ca học, ca học bù'],
      ['P4', 'QL', 'Thời khóa biểu,\ncảnh báo trùng'],
      ['D5', 'P4', 'Lớp, GV của lớp'], ['P4', 'D6', 'Ca học', 'both'],
      ['GV', 'P6', 'Trạng thái, ghi chú\ntừng HV'],
      ['P6', 'GV', 'Bảng điểm danh\ncủa buổi'],
      ['D6', 'P6', 'Buổi học'], ['D5', 'P6', 'Danh sách HV\ncủa lớp'],
      ['P6', 'D7', 'Phiếu điểm danh', 'both'],
    ],
  },
  {
    id: 'muc-1-phan-3', title: 'DFD mức 1 – Phần 3: Học liệu, bài tập và tra cứu (5.0, 7.0, 8.0)',
    nodes: {
      ...ent('GV', 'HV', 'PH'),
      ...proc('P5', '5.0', 'Đăng học liệu\nvà giao bài'),
      ...proc('P7', '7.0', 'Nộp bài, chấm\nvà công bố điểm'),
      ...proc('P8', '8.0', 'Tra cứu lịch và\nkết quả học tập'),
      ...sto('D8', 'D9', 'D5', 'D10', 'D4', 'D6', 'D7'),
    },
    edges: [
      ['GV', 'P5', 'Học liệu, link online,\nbài tập, bài test, câu hỏi'],
      ['P5', 'GV', 'Học liệu,\nbài đã giao'],
      ['P5', 'D8', 'Học liệu', 'both'], ['P5', 'D9', 'Bài tập, câu hỏi', 'both'],
      ['P5', 'D5', 'Link online của lớp'], ['P5', 'D10', 'Xóa bài nộp\ncủa bài bị xóa'],
      ['HV', 'P7', 'Tệp bài làm,\nbài trắc nghiệm'],
      ['GV', 'P7', 'Điểm, nhận xét,\nlệnh công bố'],
      ['P7', 'HV', 'Đề bài,\nđiểm tự chấm'], ['P7', 'GV', 'Bài nộp,\ntrạng thái nộp'],
      ['D9', 'P7', 'Đề bài, đáp án đúng'], ['P7', 'D10', 'Bài nộp, điểm', 'both'],
      ['GV', 'P8', 'Yêu cầu xem lịch'], ['HV', 'P8', 'Yêu cầu xem\nlịch, kết quả'],
      ['PH', 'P8', 'Yêu cầu xem\nlịch, kết quả'],
      ['P8', 'GV', 'Lịch dạy'],
      ['P8', 'HV', 'Lịch học, học liệu, chuyên cần,\nđiểm đã công bố'],
      ['P8', 'PH', 'Lịch học, chuyên cần,\nđiểm đã công bố của con'],
      ['D4', 'P8', 'Liên kết PH – con'], ['D5', 'P8', 'Lớp, HV của lớp'],
      ['D6', 'P8', 'Ca học'], ['D7', 'P8', 'Điểm danh'], ['D8', 'P8', 'Học liệu'],
      ['D10', 'P8', 'Bài nộp đã công bố'],
    ],
  },
  {
    id: 'muc-1-phan-4', title: 'DFD mức 1 – Phần 4: Phản hồi và báo cáo (9.0, 10.0)',
    nodes: {
      ...ent('GV', 'HV', 'PH', 'QL'),
      ...proc('P9', '9.0', 'Gửi và xử lý\nphản hồi'),
      ...proc('P10', '10.0', 'Thống kê và\nxuất báo cáo'),
      ...sto('D11', 'D3', 'D4', 'D5', 'D6', 'D7', 'D10'),
    },
    edges: [
      ['GV', 'P9', 'Nội dung phản hồi'], ['HV', 'P9', 'Nội dung phản hồi'], ['PH', 'P9', 'Nội dung phản hồi'],
      ['QL', 'P9', 'Trạng thái,\nnội dung trả lời'],
      ['P9', 'GV', 'Kết quả xử lý'], ['P9', 'HV', 'Kết quả xử lý'], ['P9', 'PH', 'Kết quả xử lý'],
      ['P9', 'QL', 'Phản hồi cần xử lý'],
      ['P9', 'D11', 'Phản hồi', 'both'],
      ['QL', 'P10', 'Yêu cầu Dashboard,\nxuất báo cáo'], ['GV', 'P10', 'Yêu cầu\nthống kê lớp'],
      ['P10', 'QL', 'Dashboard, file CSV'], ['P10', 'GV', 'Thống kê lớp,\nfile CSV'],
      ['D3', 'P10', 'Đơn đăng ký'], ['D4', 'P10', 'Hồ sơ'], ['D5', 'P10', 'Lớp'],
      ['D6', 'P10', 'Ca học'], ['D7', 'P10', 'Điểm danh'], ['D10', 'P10', 'Điểm'],
      ['D11', 'P10', 'Phản hồi'],
    ],
  },
  {
    id: 'muc-2-tuyen-sinh', title: 'DFD mức 2 của tiến trình 2.0 “Quản lý tuyển sinh”',
    nodes: {
      ...ent('KH', 'HV', 'PH', 'QL'),
      ...proc('P21', '2.1', 'Quản lý\ngói học'),
      ...proc('P22', '2.2', 'Xem gói và\ngửi đăng ký'),
      ...proc('P23', '2.3', 'Xác nhận /\nhủy đơn'),
      ...proc('P24', '2.4', 'Xếp lớp và\ntạo tài khoản'),
      ...sto('D2', 'D3', 'D5', 'D1', 'D4'),
    },
    edges: [
      ['QL', 'P21', 'Thêm, sửa,\nxóa gói học'], ['P21', 'QL', 'Danh sách gói học'],
      ['P21', 'D2', 'Gói học', 'both'], ['D5', 'P21', 'Lớp đang dùng gói\n(chặn xóa)'],
      ['KH', 'P22', 'Họ tên, ngày sinh, SĐT, email,\nca mong muốn, SĐT PH'],
      ['HV', 'P22', 'Đăng ký thêm gói'], ['PH', 'P22', 'Đăng ký hộ cho con'],
      ['P22', 'KH', 'Gói học,\nlịch khai giảng'],
      ['P22', 'HV', 'Trạng thái,\nlịch sử đơn'], ['P22', 'PH', 'Trạng thái,\nlịch sử đơn'],
      ['D2', 'P22', 'Gói học,\nlịch khai giảng'],
      ['P22', 'D3', 'Đơn mới “Mới đăng ký”;\nlịch sử đơn', 'both'],
      ['QL', 'P23', 'Xác nhận đã đóng phí /\nhủy đơn'], ['P23', 'QL', 'Danh sách đơn\ntheo trạng thái'],
      ['P23', 'D3', 'Trạng thái đơn', 'both'],
      ['QL', 'P24', 'Chọn lớp cho đơn'], ['P24', 'QL', 'Kết quả xếp lớp'],
      ['P24', 'D3', 'Đọc đơn “Đã xác nhận”;\nghi “Đã xếp lớp”, mã lớp, mã HV', 'both'],
      ['P24', 'D1', 'Tìm tài khoản cùng email;\nghi tài khoản HV mới', 'both'],
      ['P24', 'D4', 'Tìm PH cùng SĐT; ghi hồ sơ HV,\nliên kết PH, “Đang học”', 'both'],
      ['P24', 'D5', 'Thêm HV vào lớp', 'both'],
    ],
  },
  {
    id: 'muc-2-nop-bai', title: 'DFD mức 2 của tiến trình 7.0 “Nộp bài, chấm và công bố điểm”',
    nodes: {
      ...ent('HV', 'GV'),
      ...proc('P71', '7.1', 'Nộp bài tập'),
      ...proc('P72', '7.2', 'Làm bài test\nvà tự chấm'),
      ...proc('P73', '7.3', 'Chấm điểm\nvà nhận xét'),
      ...proc('P74', '7.4', 'Công bố điểm'),
      ...sto('D9', 'D5', 'D10'),
    },
    edges: [
      ['HV', 'P71', 'Tệp bài làm, lời nhắn'], ['P71', 'HV', 'Đề bài,\ntrạng thái nộp'],
      ['D9', 'P71', 'Đề bài, hạn nộp'],
      ['P71', 'D10', 'Bài nộp mới / ghi đè\n(Diem = null, DaCongBo = false)'],
      ['HV', 'P72', 'Phương án đã chọn'],
      ['P72', 'HV', 'Câu hỏi, đồng hồ;\nsố câu đúng, điểm'],
      ['D5', 'P72', 'Lớp của học viên'], ['D9', 'P72', 'Câu hỏi, đáp án,\nthời gian làm bài'],
      ['P72', 'D10', 'Bài làm, điểm tự động,\nDaCongBo = true'],
      ['GV', 'P73', 'Điểm, nhận xét'], ['P73', 'GV', 'Bài nộp, tệp,\nđiểm tự chấm'],
      ['P73', 'D10', 'Đọc bài nộp; ghi Diem,\nNhanXet, NgayCham', 'both'],
      ['GV', 'P74', 'Lệnh công bố'], ['P74', 'GV', 'Số bài đã công bố'],
      ['P74', 'D10', 'DaCongBo = true'],
    ],
  },
];

/* ---------------- Ký hiệu ---------------- */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const lines = (s) => esc(s).split('\n').join('<BR/>');

const NOTATIONS = {
  yourdon: {
    label: 'Yourdon–Coad',
    process: (n) => `shape=circle, margin=0.04, label="${n.num}\\n${n.name.replace(/\n/g, '\\n')}"`,
    store: (n) => `shape=plain, label=<<TABLE BORDER="0" CELLBORDER="1" CELLSPACING="0" CELLPADDING="7"><TR><TD SIDES="TB">${n.num}  ${lines(n.name)}</TD></TR></TABLE>>`,
    entity: (n) => `shape=box, margin="0.2,0.1", label="${n.name.replace(/\n/g, '\\n')}"`,
  },
  gane: {
    label: 'Gane–Sarson',
    process: (n) => `shape=plain, label=<<TABLE BORDER="1" STYLE="rounded" CELLBORDER="0" CELLSPACING="0" CELLPADDING="5"><TR><TD>${n.num}</TD></TR><HR/><TR><TD CELLPADDING="8">${lines(n.name)}</TD></TR></TABLE>>`,
    store: (n) => `shape=plain, label=<<TABLE BORDER="0" CELLBORDER="1" CELLSPACING="0" CELLPADDING="7"><TR><TD SIDES="LTBR">${n.num}</TD><TD SIDES="TB" ALIGN="LEFT">${lines(n.name)}  </TD></TR></TABLE>>`,
    entity: (n) => `shape=box, margin="0.2,0.1", label="${n.name.replace(/\n/g, '\\n')}"`,
  },
};

function toDot(d, nt) {
  const out = [
    'digraph G {',
    '  rankdir=LR; nodesep=0.35; ranksep=1.1; pad=0.3; bgcolor="white";',
    '  node [fontname="Arial", fontsize=13, color="#222222", fontcolor="#111111"];',
    '  edge [fontname="Arial", fontsize=11, color="#333333", fontcolor="#1d3f8f", arrowsize=0.8];',
  ];
  const procs = Object.keys(d.nodes).filter((k) => d.nodes[k].type === 'process');
  const split = procs.length > 1;
  // Mỗi tiến trình một khối; thực thể và kho được vẽ lặp lại trong từng khối
  const groups = split ? procs.map((p) => ({ p, edges: d.edges.filter((e) => e.includes(p)) })) : [{ p: '', edges: d.edges }];
  const nid = (p, k) => (split && d.nodes[k].type !== 'process' ? `${p}_${k}` : k);
  [...groups].reverse().forEach(({ p, edges }, gi) => {
    if (split) out.push(`  subgraph cluster_${gi} { color="#d0d7e2"; style="dashed"; margin=14;`);
    const used = [...new Set(edges.flat().filter((k) => d.nodes[k]))];
    for (const k of used) out.push(`  ${nid(p, k)} [${nt[d.nodes[k].type](d.nodes[k])}];`);
    for (const [a, b, label, both] of edges) {
      const A = d.nodes[a], B = d.nodes[b];
      const leftFirst = A.type === 'entity' ? !A.right : B.type === 'entity' ? !!B.right : B.type === 'store';
      const [x, y] = leftFirst ? [nid(p, a), nid(p, b)] : [nid(p, b), nid(p, a)];
      const dir = both ? 'both' : leftFirst ? 'forward' : 'back';
      out.push(`  ${x} -> ${y} [label="${label.replace(/\n/g, '\\n')}", dir=${dir}];`);
    }
    if (split) out.push('  }');
  });
  if (split) for (let i = 1; i < procs.length; i++) out.push(`  ${procs[i - 1]} -> ${procs[i]} [style=invis, weight=0, constraint=false];`);
  out.push('}');
  return out.join('\n');
}
function _unused(d) { const out = [];
  for (const [a, b, label, both] of d.edges) {
    const A = d.nodes[a], B = d.nodes[b];
    // Xác định đầu "trái" (tác nhân bên trái) và đầu "phải" (kho, tác nhân bên phải)
    const leftFirst = A.type === 'entity' ? !A.right : B.type === 'entity' ? !!B.right : B.type === 'store';
    const [x, y] = leftFirst ? [a, b] : [b, a];
    const dir = both ? 'both' : leftFirst ? 'forward' : 'back';
    out.push(`  ${x} -> ${y} [label="${label.replace(/\n/g, '\\n')}", dir=${dir}];`);
  }
  out.push('}');
  return out.join('\n');
}

/* ---------------- Render ---------------- */
const viz = await instance();
const rendered = {};
for (const [nk, nt] of Object.entries(NOTATIONS)) {
  for (const d of diagrams) {
    const svg = viz.renderString(toDot(d, nt), { format: 'svg', engine: 'dot' });
    rendered[`${nk}/${d.id}`] = svg;
    const file = path.join(IMG, `dfd-${nk === 'gane' ? 'gane-sarson' : 'yourdon'}-${d.id}.png`);
    await sharp(Buffer.from(svg), { density: 150 }).flatten({ background: '#ffffff' }).png().toFile(file);
    console.log('ok', path.basename(file));
  }
}

/* ---------------- HTML ---------------- */
const legendRows = [
  ['1. Quy trình (Process)', 'Hình tròn / bầu dục', 'Hình chữ nhật bo góc, có phần tiêu đề (số hiệu)', 'Biến đổi dữ liệu đầu vào thành dữ liệu đầu ra'],
  ['2. Luồng dữ liệu (Data Flow)', 'Mũi tên', 'Mũi tên', 'Chỉ hướng dữ liệu di chuyển'],
  ['3. Kho dữ liệu (Data Store)', 'Hai đường song song', 'Hình chữ nhật hở cạnh, có ô mã kho', 'Nơi lưu trữ dữ liệu'],
  ['4. Thực thể bên ngoài (External Entity)', 'Hình chữ nhật', 'Hình chữ nhật', 'Đối tượng bên ngoài gửi / nhận dữ liệu'],
];
const legendSvg = (nk) => {
  const nt = NOTATIONS[nk];
  const dot = `digraph L { rankdir=LR; pad=0.1; nodesep=0.5; node [fontname="Arial", fontsize=12];
    edge [fontname="Arial", fontsize=11, arrowsize=0.8];
    e [${nt.entity({ name: 'Thực thể\nbên ngoài' })}];
    p [${nt.process({ num: '1.0', name: 'Quy trình' })}];
    s [${nt.store({ num: 'D1', name: 'Kho dữ liệu' })}];
    e -> p [label="Luồng dữ liệu"]; p -> s [label="Luồng dữ liệu"]; }`;
  return viz.renderString(dot, { format: 'svg', engine: 'dot' });
};
const strip = (svg) => svg.replace(/<\?xml[^>]*>\s*/, '').replace(/<!DOCTYPE[^>]*>\s*/, '');

const notes = {
  'muc-0': `<p>Tiến trình 0 là toàn bộ hệ thống. Năm thực thể bên ngoài lấy từ vai trò trong <code>src/data/constants.js</code> và trang chủ công khai.</p>
  <table><tr><th>Mã</th><th>Chiều</th><th>Dữ liệu</th></tr>
  <tr><td>F1</td><td>Khách → 0</td><td>Thông tin đăng ký gói học</td></tr>
  <tr><td>F2</td><td>0 → Khách</td><td>Danh sách gói học, lịch khai giảng</td></tr>
  <tr><td>F3</td><td>Quản lý đào tạo → 0</td><td>Đăng nhập, đổi mật khẩu; thông tin gói học; duyệt, hủy đơn, xếp lớp; thông tin lớp, phân công GV; ca học, ca học bù; trạng thái học viên; trả lời phản hồi</td></tr>
  <tr><td>F4</td><td>0 → Quản lý đào tạo</td><td>Đơn đăng ký mới; cảnh báo trùng lịch; phản hồi từ GV, HV, PH; số liệu Dashboard; file báo cáo CSV</td></tr>
  <tr><td>F5</td><td>Giáo viên → 0</td><td>Đăng nhập, đổi mật khẩu; học liệu, link học online; bài tập, bài test, câu hỏi; điểm danh; điểm, nhận xét, lệnh công bố; phản hồi, đề xuất</td></tr>
  <tr><td>F6</td><td>0 → Giáo viên</td><td>Lịch giảng dạy; danh sách lớp, học viên; bài nộp, điểm tự chấm; thống kê lớp, file CSV; kết quả xử lý phản hồi</td></tr>
  <tr><td>F7</td><td>Học viên → 0</td><td>Đăng nhập, đổi mật khẩu; đăng ký gói học; tệp bài làm; bài làm trắc nghiệm; phản hồi, góp ý</td></tr>
  <tr><td>F8</td><td>0 → Học viên</td><td>Lịch học, phòng, link online; học liệu, đề bài; điểm danh; điểm, nhận xét đã công bố; trạng thái đơn đăng ký; kết quả xử lý phản hồi</td></tr>
  <tr><td>F9</td><td>Phụ huynh → 0</td><td>Đăng nhập, đổi mật khẩu; đăng ký hộ cho con; xin nghỉ, đề xuất chuyển ca, góp ý</td></tr>
  <tr><td>F10</td><td>0 → Phụ huynh</td><td>Lịch học, chuyên cần của con; tiến độ nộp bài; điểm, nhận xét đã công bố; lịch sử đăng ký; kết quả xử lý phản hồi</td></tr></table>`,
  'muc-1-phan-1': `<p>Mức 1 phân rã tiến trình 0 thành 10 tiến trình, chia làm 4 phần theo nhóm chức năng. Mũi tên hai đầu gộp luồng đọc và ghi giữa tiến trình và kho. Để sơ đồ dễ đọc, mỗi tiến trình nằm trong một khung nét đứt; thực thể và kho dùng ở nhiều tiến trình được vẽ lặp lại trong từng khung.</p>`,
  'muc-2-tuyen-sinh': `<p>Tiến trình 2.4 (<code>assignRegistrationToClass</code>): nếu đơn chưa gắn học viên thì tìm tài khoản cùng email, không có thì tạo hồ sơ và tài khoản mới (mật khẩu <code>123456</code>); liên kết phụ huynh nếu trùng SĐT; thêm học viên vào lớp, đặt trạng thái “Đang học”; đặt đơn là “Đã xếp lớp”.</p>`,
  'muc-2-nop-bai': `<p><b>Bài tập</b>: học viên nộp tệp (7.1), giáo viên chấm tay (7.3) rồi công bố (7.4). <b>Bài test</b> trắc nghiệm: hệ thống tự chấm thang 10 và công bố luôn khi nộp (7.2). Học viên, phụ huynh xem điểm qua tiến trình 8.0, chỉ đọc bài có <code>DaCongBo = true</code>.</p>`,
};

const storeTable = Object.entries(D).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');
const procTable = [
  ['1.0', 'Đăng nhập và đổi mật khẩu'], ['2.0', 'Quản lý tuyển sinh'], ['3.0', 'Quản lý lớp và học viên'],
  ['4.0', 'Quản lý thời khóa biểu'], ['5.0', 'Đăng học liệu và giao bài'], ['6.0', 'Điểm danh'],
  ['7.0', 'Nộp bài, chấm và công bố điểm'], ['8.0', 'Tra cứu lịch và kết quả học tập'],
  ['9.0', 'Gửi và xử lý phản hồi'], ['10.0', 'Thống kê và xuất báo cáo'],
].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');

const section = (nk) => `
<section class="nt nt-${nk}">
  <h2>Bảng ký hiệu ${NOTATIONS[nk].label}</h2>
  <div class="fig legend">${strip(legendSvg(nk))}</div>
  ${diagrams.map((d) => `
  <h2>${d.title}</h2>
  ${notes[d.id] || ''}
  <div class="fig">${strip(rendered[`${nk}/${d.id}`])}</div>
  <p class="img">Ảnh: <a href="images/dfd-${nk === 'gane' ? 'gane-sarson' : 'yourdon'}-${d.id}.png">images/dfd-${nk === 'gane' ? 'gane-sarson' : 'yourdon'}-${d.id}.png</a></p>`).join('')}
</section>`;

const html = `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><title>Sơ đồ DFD - X-EduManage</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body{font-family:Arial,system-ui,sans-serif;max-width:1280px;margin:0 auto;padding:24px 32px;color:#1f2933;line-height:1.55}
h1{font-size:26px;margin-bottom:4px}h2{border-bottom:1px solid #e5e7eb;padding-bottom:6px;margin-top:40px;font-size:20px}
table{border-collapse:collapse;margin:12px 0}th,td{border:1px solid #d1d5db;padding:6px 10px;text-align:left;vertical-align:top}th{background:#f3f4f6}
code{background:#f3f4f6;padding:1px 4px;border-radius:4px;font-size:90%}
.fig{border:1px solid #e5e7eb;border-radius:8px;padding:12px;overflow:auto;margin:12px 0;background:#fff}
.fig svg{display:block;margin:0 auto;max-width:100%;height:auto}
.legend svg{max-width:640px}
.tabs{position:sticky;top:0;background:#fff;padding:10px 0;border-bottom:1px solid #e5e7eb;z-index:2;display:flex;gap:8px}
.tabs button{font:inherit;padding:6px 14px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer}
.tabs button.on{background:#1d4ed8;color:#fff;border-color:#1d4ed8}
.nt{display:none}body[data-nt="yourdon"] .nt-yourdon,body[data-nt="gane"] .nt-gane{display:block}
.img{font-size:13px;color:#64748b;margin-top:-4px}
.cols{display:flex;gap:32px;flex-wrap:wrap}
@media print{.tabs{display:none}.nt{display:block!important;page-break-before:always}}
</style></head>
<body data-nt="yourdon">
<h1>Sơ đồ luồng dữ liệu (DFD) của X-EduManage</h1>
<p>Vẽ theo code nhánh <code>main</code>. Mỗi sơ đồ có hai bản theo hai bộ ký hiệu: <b>Yourdon–Coad</b> và <b>Gane–Sarson</b>. Chọn bộ ký hiệu ở thanh bên dưới.</p>
<table>
<tr><th>Thành phần DFD</th><th>Yourdon–Coad</th><th>Gane–Sarson</th><th>Ý nghĩa</th></tr>
${legendRows.map((r) => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('\n')}
</table>
<div class="cols">
<div><b>Thực thể bên ngoài:</b> Khách, Quản lý đào tạo (QL), Giáo viên (GV), Học viên (HV), Phụ huynh (PH).
<table><tr><th>Số</th><th>Tiến trình mức 1</th></tr>${procTable}</table></div>
<div><b>Kho dữ liệu:</b><table><tr><th>Mã</th><th>Kho</th></tr>${storeTable}</table></div>
</div>
<p>Quy tắc: mọi luồng đều đi qua ít nhất một tiến trình, không nối thẳng thực thể với kho; thực thể ở mức 0 và mức 1 giống nhau (cân bằng mức).</p>
<div class="tabs"><button data-k="yourdon" class="on">Ký hiệu Yourdon–Coad</button><button data-k="gane">Ký hiệu Gane–Sarson</button></div>
${section('yourdon')}
${section('gane')}
<script>
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{
  document.body.dataset.nt=b.dataset.k;
  document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));
});
</script>
</body></html>`;
fs.writeFileSync(path.join(DOCS, 'so-do-dfd.html'), html);
console.log('ok so-do-dfd.html');
