// js/mathbank.js - Bộ 100 dạng câu hỏi Toán THPT NHẨM NHANH 100% CHUẨN LATEX (mỗi đề random 5 dạng, đổi số cho từng HS)
window.MathBank = (function () {
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      const t = a % b;
      a = b;
      b = t;
    }
    return a || 1;
  }
  function fmtFrac(num, den) {
    if (den < 0) { num = -num; den = -den; }
    const g = gcd(num, den);
    num /= g;
    den /= g;
    if (den === 1) return `${num}`;
    return `\\frac{${num}}{${den}}`;
  }
  function sgnNum(n) {
    if (n === 0) return '';
    return n > 0 ? ` + ${n}` : ` - ${Math.abs(n)}`;
  }

  // 100 DẠNG TOÁN THPT CHUẨN MỰC — TẤT CẢ CÔNG THỨC ĐỀU NẰM TRONG LATEX ($...$ & qTex) — NHẨM NHANH KHÔNG CẦN MÁY TÍNH!
  const TEMPLATES = [
    // ===== NHÓM 1 (1-10): PHƯƠNG TRÌNH & HÀM SỐ BẬC 1, BẬC 2 =====
    {
      id: 1, group: 'Hàm số & Phương trình', name: 'Nghiệm phương trình $ax = b$',
      gen() {
        const a = randInt(2, 5), x = randInt(1, 6);
        return { prompt: 'Tìm nghiệm $x$ của phương trình:', q: `${a}x = ${a * x}`, correct: `x = ${x}`, wrong: `x = ${x + 1}` };
      }
    },
    {
      id: 2, group: 'Hàm số & Phương trình', name: 'Nghiệm phương trình $ax + b = c$',
      gen() {
        const a = randInt(2, 4), x = randInt(1, 5), b = randInt(1, 5);
        return { prompt: 'Tìm nghiệm $x$ của phương trình:', q: `${a}x + ${b} = ${a * x + b}`, correct: `x = ${x}`, wrong: `x = ${x + 2}` };
      }
    },
    {
      id: 3, group: 'Hàm số & Phương trình', name: 'Tổng hai nghiệm Vi-ét của $x^2 - Sx + P = 0$',
      gen() {
        const x1 = randInt(1, 4), x2 = randInt(1, 4);
        const S = x1 + x2, P = x1 * x2;
        return { prompt: 'Tính tổng hai nghiệm $x_1 + x_2$ của phương trình:', q: `x^2 - ${S}x + ${P} = 0`, correct: `${S}`, wrong: `${-S}` };
      }
    },
    {
      id: 4, group: 'Hàm số & Phương trình', name: 'Tích hai nghiệm Vi-ét của $x^2 - Sx + P = 0$',
      gen() {
        const x1 = randInt(1, 4), x2 = randInt(1, 4);
        const S = x1 + x2, P = x1 * x2;
        return { prompt: 'Tính tích hai nghiệm $x_1 \\cdot x_2$ của phương trình:', q: `x^2 - ${S}x + ${P} = 0`, correct: `${P}`, wrong: `${S}` };
      }
    },
    {
      id: 5, group: 'Hàm số & Phương trình', name: 'Nghiệm dương của phương trình $x^2 = a^2$',
      gen() {
        const a = randInt(2, 9);
        return { prompt: 'Tìm nghiệm dương $x > 0$ của phương trình:', q: `x^2 = ${a * a}`, correct: `x = ${a}`, wrong: `x = ${a * 2}` };
      }
    },
    {
      id: 6, group: 'Hàm số & Phương trình', name: 'Hoành độ đỉnh Parabol $y = x^2 - 2hx + c$',
      gen() {
        const h = randInt(1, 5), c = randInt(1, 6);
        return { prompt: 'Tìm hoành độ đỉnh $x_I$ của Parabol:', q: `y = x^2 - ${2 * h}x + ${c}`, correct: `x_I = ${h}`, wrong: `x_I = ${-h}` };
      }
    },
    {
      id: 7, group: 'Hàm số & Phương trình', name: 'Tung độ giao điểm đồ thị với trục $Oy$',
      gen() {
        const a = randInt(1, 4), b = randInt(1, 5), c = randInt(-6, 9) || 3;
        return { prompt: 'Tung độ giao điểm với trục $Oy$ của đồ thị:', q: `y = ${a === 1 ? '' : a}x^2 + ${b}x${sgnNum(c)}`, correct: `y = ${c}`, wrong: `y = ${b}` };
      }
    },
    {
      id: 8, group: 'Hàm số & Phương trình', name: 'Giá trị $f(1)$ của hàm số bậc hai',
      gen() {
        const a = randInt(1, 4), b = randInt(1, 5), c = randInt(1, 5);
        return { prompt: 'Tính giá trị $f(1)$ của hàm số:', q: `f(x) = ${a === 1 ? '' : a}x^2 + ${b}x + ${c}`, correct: `${a + b + c}`, wrong: `${a + b}` };
      }
    },
    {
      id: 9, group: 'Hàm số & Phương trình', name: 'Giải phương trình căn $\\sqrt{x} = a$',
      gen() {
        const a = randInt(2, 8);
        return { prompt: 'Giải phương trình chứa căn:', q: `\\sqrt{x} = ${a}`, correct: `x = ${a * a}`, wrong: `x = ${2 * a}` };
      }
    },
    {
      id: 10, group: 'Hàm số & Phương trình', name: 'Hệ số góc đường thẳng $y = ax + b$',
      gen() {
        const a = randInt(-6, 8) || 3, b = randInt(1, 7);
        return { prompt: 'Tìm hệ số góc $k$ của đường thẳng:', q: `y = ${a}x + ${b}`, correct: `k = ${a}`, wrong: `k = ${b}` };
      }
    },

    // ===== NHÓM 2 (11-20): CẤP SỐ CỘNG & CẤP SỐ NHÂN =====
    {
      id: 11, group: 'Cấp số cộng & nhân', name: 'Số hạng $u_2$ của cấp số cộng',
      gen() {
        const u1 = randInt(1, 9), d = randInt(1, 6);
        return { prompt: `Cho cấp số cộng có $u_1 = ${u1}$ và công sai $d = ${d}$. Tính:`, q: `u_2`, correct: `${u1 + d}`, wrong: `${u1 + 2 * d}` };
      }
    },
    {
      id: 12, group: 'Cấp số cộng & nhân', name: 'Số hạng $u_3$ của cấp số cộng',
      gen() {
        const u1 = randInt(1, 6), d = randInt(2, 5);
        return { prompt: `Cho cấp số cộng có $u_1 = ${u1}$ và công sai $d = ${d}$. Tính:`, q: `u_3`, correct: `${u1 + 2 * d}`, wrong: `${u1 + 3 * d}` };
      }
    },
    {
      id: 13, group: 'Cấp số cộng & nhân', name: 'Công sai $d$ từ $u_1$ và $u_2$',
      gen() {
        const u1 = randInt(1, 7), d = randInt(2, 8);
        return { prompt: `Cho cấp số cộng có $u_1 = ${u1}$ và $u_2 = ${u1 + d}$. Tìm công sai:`, q: `d`, correct: `${d}`, wrong: `${u1 + d}` };
      }
    },
    {
      id: 14, group: 'Cấp số cộng & nhân', name: 'Tìm $x$ để ba số lập thành cấp số cộng',
      gen() {
        const a = randInt(1, 7), d = randInt(1, 5);
        return { prompt: 'Tìm $x$ để ba số sau lập thành cấp số cộng:', q: `${a};\\; x;\\; ${a + 2 * d}`, correct: `x = ${a + d}`, wrong: `x = ${a + 2 * d}` };
      }
    },
    {
      id: 15, group: 'Cấp số cộng & nhân', name: 'Tổng ba số hạng đầu $S_3$ của cấp số cộng',
      gen() {
        const u1 = randInt(1, 5), d = randInt(1, 4);
        const u2 = u1 + d;
        return { prompt: `Cho cấp số cộng có $u_1 = ${u1},\\; u_2 = ${u2},\\; u_3 = ${u2 + d}$. Tính tổng:`, q: `S_3 = u_1 + u_2 + u_3`, correct: `${3 * u2}`, wrong: `${2 * u2}` };
      }
    },
    {
      id: 16, group: 'Cấp số cộng & nhân', name: 'Số hạng $u_2$ của cấp số nhân',
      gen() {
        const u1 = randInt(2, 6), q = randInt(2, 5);
        return { prompt: `Cho cấp số nhân có $u_1 = ${u1}$ và công bội $q = ${q}$. Tính:`, q: `u_2`, correct: `${u1 * q}`, wrong: `${u1 + q}` };
      }
    },
    {
      id: 17, group: 'Cấp số cộng & nhân', name: 'Số hạng $u_3$ của cấp số nhân',
      gen() {
        const u1 = randInt(1, 4), q = pick([2, 3]);
        return { prompt: `Cho cấp số nhân có $u_1 = ${u1}$ và công bội $q = ${q}$. Tính:`, q: `u_3`, correct: `${u1 * q * q}`, wrong: `${u1 * q}` };
      }
    },
    {
      id: 18, group: 'Cấp số cộng & nhân', name: 'Công bội $q$ từ $u_1$ và $u_2$',
      gen() {
        const u1 = randInt(2, 5), q = randInt(2, 5);
        return { prompt: `Cho cấp số nhân có $u_1 = ${u1}$ và $u_2 = ${u1 * q}$. Tìm công bội:`, q: `q`, correct: `${q}`, wrong: `${u1 * q - u1}` };
      }
    },
    {
      id: 19, group: 'Cấp số cộng & nhân', name: 'Tìm $x > 0$ để ba số lập thành cấp số nhân',
      gen() {
        const a = randInt(1, 3), q = pick([2, 3]);
        return { prompt: 'Tìm $x > 0$ để ba số sau lập thành cấp số nhân:', q: `${a};\\; x;\\; ${a * q * q}`, correct: `x = ${a * q}`, wrong: `x = ${a * q + 1}` };
      }
    },
    {
      id: 20, group: 'Cấp số cộng & nhân', name: 'Tổng cấp số nhân lùi vô hạn ($q = \\frac{1}{2}$)',
      gen() {
        const u1 = randInt(1, 9);
        return { prompt: `Tính tổng cấp số nhân lùi vô hạn có $u_1 = ${u1},\\; q = \\frac{1}{2}$:`, q: `S = \\frac{${u1}}{1 - \\frac{1}{2}}`, correct: `${2 * u1}`, wrong: `${u1}` };
      }
    },

    // ===== NHÓM 3 (21-30): TỔ HỢP - CHỈNH HỢP - XÁC SUẤT =====
    {
      id: 21, group: 'Tổ hợp & Xác suất', name: 'Tính giai thừa $n!$ ($n = 3, 4, 5$)',
      gen() {
        const [n, val, wr] = pick([[3, 6, 9], [4, 24, 16], [5, 120, 60]]);
        return { prompt: 'Tính giá trị giai thừa:', q: `${n}!`, correct: `${val}`, wrong: `${wr}` };
      }
    },
    {
      id: 22, group: 'Tổ hợp & Xác suất', name: 'Tính tổ hợp $C_n^1$',
      gen() {
        const n = randInt(4, 15);
        return { prompt: 'Tính số tổ hợp chập $1$ của $n$ phần tử:', q: `C_{${n}}^1`, correct: `${n}`, wrong: `1` };
      }
    },
    {
      id: 23, group: 'Tổ hợp & Xác suất', name: 'Tính tổ hợp $C_n^2$ ($n = 4, 5, 6$)',
      gen() {
        const [n, ans, wr] = pick([[4, 6, 12], [5, 10, 20], [6, 15, 30]]);
        return { prompt: 'Tính số tổ hợp chập $2$:', q: `C_${n}^2`, correct: `${ans}`, wrong: `${wr}` };
      }
    },
    {
      id: 24, group: 'Tổ hợp & Xác suất', name: 'Tính tổ hợp $C_n^n$',
      gen() {
        const n = randInt(3, 12);
        return { prompt: 'Tính giá trị tổ hợp:', q: `C_{${n}}^{${n}}`, correct: `1`, wrong: `${n}` };
      }
    },
    {
      id: 25, group: 'Tổ hợp & Xác suất', name: 'Tính chỉnh hợp $A_n^2$ ($n = 3..6$)',
      gen() {
        const n = randInt(3, 6);
        return { prompt: 'Tính số chỉnh hợp chập $2$:', q: `A_${n}^2`, correct: `${n * (n - 1)}`, wrong: `${(n * (n - 1)) / 2}` };
      }
    },
    {
      id: 26, group: 'Tổ hợp & Xác suất', name: 'Quy tắc cộng chọn $1$ học sinh',
      gen() {
        const a = randInt(3, 9), b = randInt(3, 9);
        return { prompt: `Số cách chọn $1$ bạn từ tổ gồm $${a}$ nam và $${b}$ nữ:`, q: `${a} + ${b}`, correct: `${a + b}`, wrong: `${a * b}` };
      }
    },
    {
      id: 27, group: 'Tổ hợp & Xác suất', name: 'Quy tắc nhân chọn $1$ nam và $1$ nữ',
      gen() {
        const a = randInt(2, 5), b = randInt(2, 6);
        return { prompt: `Số cách chọn $1$ nam và $1$ nữ từ $${a}$ nam, $${b}$ nữ:`, q: `${a} \\times ${b}`, correct: `${a * b}`, wrong: `${a + b}` };
      }
    },
    {
      id: 28, group: 'Tổ hợp & Xác suất', name: 'Số số hạng khai triển $(a + b)^n$',
      gen() {
        const n = randInt(3, 12);
        return { prompt: 'Tìm số số hạng trong khai triển nhị thức:', q: `(a + b)^{${n}}`, correct: `${n + 1}`, wrong: `${n}` };
      }
    },
    {
      id: 29, group: 'Tổ hợp & Xác suất', name: 'Xác suất tung đồng xu hoặc xúc xắc cân đối',
      gen() {
        const item = pick([
          ['Tung $1$ đồng xu cân đối, tính xác suất mặt sấp:', 'P(S)', '\\frac{1}{2}', '\\frac{1}{4}'],
          ['Gieo $1$ con xúc xắc cân đối, tính xác suất mặt $6$ chấm:', 'P(A)', '\\frac{1}{6}', '\\frac{1}{3}'],
          ['Gieo $1$ con xúc xắc cân đối, tính xác suất mặt chẵn:', 'P(B)', '\\frac{1}{2}', '\\frac{1}{3}']
        ]);
        return { prompt: item[0], q: item[1], correct: item[2], wrong: item[3] };
      }
    },
    {
      id: 30, group: 'Tổ hợp & Xác suất', name: 'Xác suất biến cố đối $P(\\overline{A}) = 1 - P(A)$',
      gen() {
        const p = pick([2, 3, 4, 6, 7, 8]);
        return {
          prompt: `Biết $P(A) = 0,${p}$. Tính xác suất biến cố đối:`,
          q: `P(\\overline{A}) = 1 - 0,${p}`,
          correct: `0,${10 - p}`,
          wrong: `0,${p}`
        };
      }
    },

    // ===== NHÓM 4 (31-40): LƯỢNG GIÁC CƠ BẢN =====
    {
      id: 31, group: 'Lượng giác', name: 'Đổi góc từ độ sang radian',
      gen() {
        const item = pick([
          ['30^\\circ', '\\frac{\\pi}{6}', '\\frac{\\pi}{3}'],
          ['45^\\circ', '\\frac{\\pi}{4}', '\\frac{\\pi}{2}'],
          ['60^\\circ', '\\frac{\\pi}{3}', '\\frac{\\pi}{6}'],
          ['90^\\circ', '\\frac{\\pi}{2}', '\\pi'],
          ['180^\\circ', '\\pi', '2\\pi']
        ]);
        return { prompt: 'Đổi số đo góc sau sang đơn vị radian:', q: item[0], correct: item[1], wrong: item[2] };
      }
    },
    {
      id: 32, group: 'Lượng giác', name: 'Đổi góc từ radian sang độ',
      gen() {
        const item = pick([
          ['\\frac{\\pi}{6}', '30^\\circ', '60^\\circ'],
          ['\\frac{\\pi}{4}', '45^\\circ', '90^\\circ'],
          ['\\frac{\\pi}{3}', '60^\\circ', '30^\\circ'],
          ['\\frac{\\pi}{2}', '90^\\circ', '180^\\circ'],
          ['\\pi', '180^\\circ', '360^\\circ']
        ]);
        return { prompt: 'Đổi số đo góc sau sang đơn vị độ:', q: item[0], correct: item[1], wrong: item[2] };
      }
    },
    {
      id: 33, group: 'Lượng giác', name: 'Giá trị $\\sin$ các góc đặc biệt',
      gen() {
        const item = pick([
          ['\\sin 0^\\circ', '0', '1'],
          ['\\sin 30^\\circ', '\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}'],
          ['\\sin 90^\\circ', '1', '0'],
          ['\\sin 60^\\circ', '\\frac{\\sqrt{3}}{2}', '\\frac{1}{2}']
        ]);
        return { prompt: 'Tính giá trị lượng giác:', q: item[0], correct: item[1], wrong: item[2] };
      }
    },
    {
      id: 34, group: 'Lượng giác', name: 'Giá trị $\\cos$ các góc đặc biệt',
      gen() {
        const item = pick([
          ['\\cos 0^\\circ', '1', '0'],
          ['\\cos 60^\\circ', '\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}'],
          ['\\cos 90^\\circ', '0', '1'],
          ['\\cos 180^\\circ', '-1', '1']
        ]);
        return { prompt: 'Tính giá trị lượng giác:', q: item[0], correct: item[1], wrong: item[2] };
      }
    },
    {
      id: 35, group: 'Lượng giác', name: 'Giá trị $\\tan$ các góc đặc biệt',
      gen() {
        const item = pick([
          ['\\tan 0^\\circ', '0', '1'],
          ['\\tan 45^\\circ', '1', '0'],
          ['\\tan 60^\\circ', '\\sqrt{3}', '1']
        ]);
        return { prompt: 'Tính giá trị lượng giác:', q: item[0], correct: item[1], wrong: item[2] };
      }
    },
    {
      id: 36, group: 'Lượng giác', name: 'Rút gọn $k\\sin^2 x + k\\cos^2 x$',
      gen() {
        const k = randInt(2, 9);
        return { prompt: 'Rút gọn biểu thức lượng giác:', q: `${k}\\sin^2 x + ${k}\\cos^2 x`, correct: `${k}`, wrong: `1` };
      }
    },
    {
      id: 37, group: 'Lượng giác', name: 'Giá trị lớn nhất của $y = a\\sin x + b$',
      gen() {
        const a = randInt(1, 5), b = randInt(1, 6);
        return { prompt: 'Tìm giá trị lớn nhất của hàm số:', q: `y = ${a === 1 ? '' : a}\\sin x + ${b}`, correct: `${a + b}`, wrong: `${b - a}` };
      }
    },
    {
      id: 38, group: 'Lượng giác', name: 'Giá trị nhỏ nhất của $y = a\\cos x + b$',
      gen() {
        const a = randInt(1, 4), b = randInt(2, 7);
        return { prompt: 'Tìm giá trị nhỏ nhất của hàm số:', q: `y = ${a === 1 ? '' : a}\\cos x + ${b}`, correct: `${b - a}`, wrong: `${b + a}` };
      }
    },
    {
      id: 39, group: 'Lượng giác', name: 'Tính nhanh $a\\sin 30^\\circ$',
      gen() {
        const a = pick([2, 4, 6, 8, 10]);
        return { prompt: 'Tính giá trị biểu thức:', q: `${a}\\sin 30^\\circ`, correct: `${a / 2}`, wrong: `${a}` };
      }
    },
    {
      id: 40, group: 'Lượng giác', name: 'Chu kỳ tuần hoàn $T$ của hàm lượng giác',
      gen() {
        const item = pick([
          ['y = \\sin x', '2\\pi', '\\pi'],
          ['y = \\sin(2x)', '\\pi', '2\\pi'],
          ['y = \\cos(2x)', '\\pi', '4\\pi'],
          ['y = \\tan x', '\\pi', '2\\pi']
        ]);
        return { prompt: 'Tìm chu kỳ tuần hoàn $T$ của hàm số:', q: item[0], correct: item[1], wrong: item[2] };
      }
    },

    // ===== NHÓM 5 (41-50): MŨ & LOGARIT =====
    {
      id: 41, group: 'Mũ & Logarit', name: 'Tính lũy thừa $2^n$ ($n = 2..5$)',
      gen() {
        const n = randInt(2, 5);
        return { prompt: 'Tính giá trị lũy thừa:', q: `2^${n}`, correct: `${Math.pow(2, n)}`, wrong: `${2 * n}` };
      }
    },
    {
      id: 42, group: 'Mũ & Logarit', name: 'Tính biểu thức chứa $a^0$',
      gen() {
        const a = randInt(2, 9), k = randInt(1, 5);
        return { prompt: 'Tính giá trị biểu thức:', q: `${a}^0 + ${k}`, correct: `${1 + k}`, wrong: `${k}` };
      }
    },
    {
      id: 43, group: 'Mũ & Logarit', name: 'Logarit cơ bản $\\log_a b$',
      gen() {
        const [a, b, ans] = pick([[2, 4, 2], [2, 8, 3], [2, 16, 4], [3, 9, 2], [3, 27, 3], [5, 25, 2], [10, 100, 2]]);
        return { prompt: 'Tính giá trị logarit:', q: `\\log_{${a}} ${b}`, correct: `${ans}`, wrong: `${ans + 1}` };
      }
    },
    {
      id: 44, group: 'Mũ & Logarit', name: 'Logarit của $1$ ($\log_a 1 = 0$)',
      gen() {
        const a = pick([2, 3, 5, 7]);
        return { prompt: 'Tính giá trị logarit:', q: `\\log_${a} 1`, correct: `0`, wrong: `1` };
      }
    },
    {
      id: 45, group: 'Mũ & Logarit', name: 'Biểu thức $k\\log_a a$',
      gen() {
        const a = pick([2, 3, 5, 7]), k = randInt(2, 6);
        return { prompt: 'Tính giá trị biểu thức:', q: `${k}\\log_${a} ${a}`, correct: `${k}`, wrong: `${a}` };
      }
    },
    {
      id: 46, group: 'Mũ & Logarit', name: 'Rút gọn lũy thừa $a^{\\log_a b}$',
      gen() {
        const a = pick([2, 3, 5]), b = randInt(2, 9);
        return { prompt: 'Rút gọn biểu thức:', q: `${a}^{\\log_${a} ${b}}`, correct: `${b}`, wrong: `${a + b}` };
      }
    },
    {
      id: 47, group: 'Mũ & Logarit', name: 'Tính $\\ln(e^k)$',
      gen() {
        const k = randInt(2, 9);
        return { prompt: 'Tính giá trị logarit tự nhiên:', q: `\\ln(e^${k})`, correct: `${k}`, wrong: `1` };
      }
    },
    {
      id: 48, group: 'Mũ & Logarit', name: 'Phương trình mũ $a^x = a^k$',
      gen() {
        const [a, x] = pick([[2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [5, 2]]);
        return { prompt: 'Giải phương trình mũ:', q: `${a}^x = ${Math.pow(a, x)}`, correct: `x = ${x}`, wrong: `x = ${x + 1}` };
      }
    },
    {
      id: 49, group: 'Mũ & Logarit', name: 'Phương trình logarit $\\log_a x = k$',
      gen() {
        const [a, k] = pick([[2, 2], [2, 3], [3, 2], [5, 2]]);
        return { prompt: 'Giải phương trình logarit:', q: `\\log_${a} x = ${k}`, correct: `x = ${Math.pow(a, k)}`, wrong: `x = ${a * k}` };
      }
    },
    {
      id: 50, group: 'Mũ & Logarit', name: 'Tổng $\\log_2 b + \\log_2 c$',
      gen() {
        const [b, c, ans] = pick([[2, 4, 3], [2, 8, 4], [4, 4, 4], [1, 8, 3]]);
        return { prompt: 'Tính tổng hai logarit:', q: `\\log_2 ${b} + \\log_2 ${c}`, correct: `${ans}`, wrong: `${ans - 1}` };
      }
    },

    // ===== NHÓM 6 (51-60): GIỚI HẠN (KÝ HIỆU \lim ĐẦY ĐỦ CHUẨN LATEX!) =====
    {
      id: 51, group: 'Giới hạn', name: 'Giới hạn dãy $\\lim \\frac{c}{n}$',
      gen() {
        const c = randInt(2, 9);
        return { prompt: 'Tính giới hạn của dãy số:', q: `\\lim_{n \\to +\\infty} \\frac{${c}}{n}`, correct: `0`, wrong: `${c}` };
      }
    },
    {
      id: 52, group: 'Xác suất có điều kiện', name: 'Xác suất có điều kiện $P(A|B) = \\frac{P(A \\cap B)}{P(B)}$',
      gen() {
        const [ab, b, ans, wr] = pick([
          ['0,2', '0,5', '0,4', '0,1'],
          ['0,3', '0,5', '0,6', '0,15'],
          ['0,2', '0,4', '0,5', '0,8'],
          ['0,1', '0,2', '0,5', '0,2'],
          ['0,4', '0,8', '0,5', '0,32']
        ]);
        return {
          prompt: `Cho $P(A \\cap B) = ${ab}$ và $P(B) = ${b}$. Tính xác suất có điều kiện:`,
          q: `P(A|B) = \\frac{${ab}}{${b}}`,
          correct: ans,
          wrong: wr
        };
      }
    },
    {
      id: 53, group: 'Giới hạn', name: 'Giới hạn dãy $\\lim \\frac{an + 1}{bn + 2}$',
      gen() {
        const b = randInt(2, 4), k = randInt(2, 4), a = b * k;
        return { prompt: 'Tính giới hạn của dãy số:', q: `\\lim_{n \\to +\\infty} \\frac{${a}n + 1}{${b}n + 2}`, correct: `${k}`, wrong: `${a}` };
      }
    },
    {
      id: 54, group: 'Xác suất có điều kiện', name: 'Công thức nhân xác suất $P(A \\cap B) = P(B) \\cdot P(A|B)$',
      gen() {
        const [b, ab, ans, wr] = pick([
          ['0,5', '0,4', '0,2', '0,9'],
          ['0,5', '0,6', '0,3', '0,1'],
          ['0,4', '0,5', '0,2', '0,8'],
          ['0,2', '0,5', '0,1', '0,7'],
          ['0,5', '0,8', '0,4', '0,3']
        ]);
        return {
          prompt: `Cho $P(B) = ${b}$ và $P(A|B) = ${ab}$. Tính xác suất giao:`,
          q: `P(A \\cap B)`,
          correct: ans,
          wrong: wr
        };
      }
    },
    {
      id: 55, group: 'Giới hạn', name: 'Giới hạn đa thức $\\lim_{x \\to 0}(ax^2 + c)$',
      gen() {
        const a = randInt(2, 6), c = randInt(1, 9);
        return { prompt: 'Tính giới hạn của hàm số:', q: `\\lim_{x \\to 0} (${a}x^2 + ${c})`, correct: `${c}`, wrong: `0` };
      }
    },
    {
      id: 56, group: 'Giới hạn', name: 'Giới hạn $\\lim_{x \\to k}(ax + b)$',
      gen() {
        const a = randInt(2, 4), b = randInt(1, 5), k = randInt(1, 3);
        return { prompt: 'Tính giới hạn của hàm số:', q: `\\lim_{x \\to ${k}} (${a}x + ${b})`, correct: `${a * k + b}`, wrong: `${a + b}` };
      }
    },
    {
      id: 57, group: 'Giới hạn', name: 'Giới hạn dạng $\\frac{0}{0}$: $\\lim_{x \\to a} \\frac{x^2 - a^2}{x - a}$',
      gen() {
        const a = randInt(1, 5);
        return { prompt: 'Tính giới hạn của hàm số:', q: `\\lim_{x \\to ${a}} \\frac{x^2 - ${a * a}}{x - ${a}}`, correct: `${2 * a}`, wrong: `${a}` };
      }
    },
    {
      id: 58, group: 'Xác suất có điều kiện', name: 'Biến cố đối có điều kiện $P(\\overline{A}|B) = 1 - P(A|B)$',
      gen() {
        const p = pick([2, 3, 4, 6, 7, 8]);
        return {
          prompt: `Biết $P(A|B) = 0,${p}$. Tính xác suất có điều kiện:`,
          q: `P(\\overline{A}|B)`,
          correct: `0,${10 - p}`,
          wrong: `0,${p}`
        };
      }
    },
    {
      id: 59, group: 'Giới hạn', name: 'Giới hạn dãy $\\lim \\frac{a \\cdot 2^n + 1}{2^n}$',
      gen() {
        const a = randInt(2, 8);
        return { prompt: 'Tính giới hạn của dãy số:', q: `\\lim_{n \\to +\\infty} \\frac{${a} \\cdot 2^n + 1}{2^n}`, correct: `${a}`, wrong: `2` };
      }
    },
    {
      id: 60, group: 'Giới hạn', name: 'Giới hạn dãy $\\lim ((\\frac{1}{2})^n + k)$',
      gen() {
        const k = randInt(1, 7);
        return { prompt: 'Tính giới hạn của dãy số:', q: `\\lim_{n \\to +\\infty} ((\\frac{1}{2})^n + ${k})`, correct: `${k}`, wrong: `${k + 1}` };
      }
    },

    // ===== NHÓM 7 (61-70): ĐẠO HÀM & KHẢO SÁT HÀM SỐ =====
    {
      id: 61, group: 'Đạo hàm & Khảo sát', name: 'Đạo hàm hằng số $(C)^{\\prime}$',
      gen() {
        const c = randInt(2, 20);
        return { prompt: 'Tính đạo hàm của hằng số:', q: `(${c})^{\\prime}`, correct: `0`, wrong: `1` };
      }
    },
    {
      id: 62, group: 'Đạo hàm & Khảo sát', name: 'Đạo hàm hàm bậc nhất $(ax + b)^{\\prime}$',
      gen() {
        const a = randInt(2, 9), b = randInt(1, 8);
        return { prompt: 'Tính đạo hàm của hàm số:', q: `(${a}x + ${b})^{\\prime}`, correct: `${a}`, wrong: `${a + b}` };
      }
    },
    {
      id: 63, group: 'Đạo hàm & Khảo sát', name: 'Đạo hàm đơn thức $(x^n)^{\\prime}$',
      gen() {
        const n = randInt(2, 6);
        return { prompt: 'Tính đạo hàm của hàm số:', q: `(x^${n})^{\\prime}`, correct: `${n}x${n - 1 === 1 ? '' : '^' + (n - 1)}`, wrong: `${n}x^${n}` };
      }
    },
    {
      id: 64, group: 'Đạo hàm & Khảo sát', name: 'Đạo hàm $(ax^2)^{\\prime}$',
      gen() {
        const a = randInt(2, 5);
        return { prompt: 'Tính đạo hàm của hàm số:', q: `(${a}x^2)^{\\prime}`, correct: `${2 * a}x`, wrong: `${a}x` };
      }
    },
    {
      id: 65, group: 'Đạo hàm & Khảo sát', name: 'Đạo hàm $(ax^3)^{\\prime}$',
      gen() {
        const a = randInt(1, 4);
        return { prompt: 'Tính đạo hàm của hàm số:', q: `(${a === 1 ? '' : a}x^3)^{\\prime}`, correct: `${3 * a}x^2`, wrong: `${2 * a}x^2` };
      }
    },
    {
      id: 66, group: 'Đạo hàm & Khảo sát', name: 'Giá trị đạo hàm $f^{\\prime}(1)$',
      gen() {
        const a = randInt(1, 3), b = randInt(1, 5);
        return { prompt: 'Tính giá trị đạo hàm $f^{\\prime}(1)$ biết:', q: `f(x) = ${a === 1 ? '' : a}x^2 + ${b}x`, correct: `${2 * a + b}`, wrong: `${a + b}` };
      }
    },
    {
      id: 67, group: 'Đạo hàm & Khảo sát', name: 'Đạo hàm $(\\sin x)^{\\prime}$ và $(\\cos x)^{\\prime}$',
      gen() {
        const item = pick([
          ['(\\sin x)^{\\prime}', '\\cos x', '-\\cos x'],
          ['(\\cos x)^{\\prime}', '-\\sin x', '\\sin x']
        ]);
        return { prompt: 'Tính đạo hàm hàm lượng giác:', q: item[0], correct: item[1], wrong: item[2] };
      }
    },
    {
      id: 68, group: 'Đạo hàm & Khảo sát', name: 'Giá trị $y^{\\prime}(0)$ của hàm mũ $y = e^{kx}$',
      gen() {
        const k = randInt(2, 7);
        return { prompt: 'Tính đạo hàm tại $x = 0$ của hàm số:', q: `y = e^{${k}x}`, correct: `${k}`, wrong: `1` };
      }
    },
    {
      id: 69, group: 'Đạo hàm & Khảo sát', name: 'Tiệm cận đứng của đồ thị $y = \\frac{ax+1}{x-b}$',
      gen() {
        const a = randInt(2, 5), b = randInt(1, 6);
        return { prompt: 'Tìm đường tiệm cận đứng của đồ thị:', q: `y = \\frac{${a}x + 1}{x - ${b}}`, correct: `x = ${b}`, wrong: `x = ${a}` };
      }
    },
    {
      id: 70, group: 'Đạo hàm & Khảo sát', name: 'Tiệm cận ngang của đồ thị $y = \\frac{ax+1}{x-b}$',
      gen() {
        const a = randInt(2, 7), b = randInt(1, 5);
        return { prompt: 'Tìm đường tiệm cận ngang của đồ thị:', q: `y = \\frac{${a}x + 1}{x - ${b}}`, correct: `y = ${a}`, wrong: `y = ${b}` };
      }
    },

    // ===== NHÓM 8 (71-80): NGUYÊN HÀM & TÍCH PHÂN (ĐẦY ĐỦ GIẢ THIẾT CHUẨN SGK!) =====
    {
      id: 71, group: 'Nguyên hàm & Tích phân', name: 'Tích phân hằng số $\\int_0^b k\\,dx$',
      gen() {
        const b = randInt(2, 5), k = randInt(2, 5);
        return { prompt: 'Tính tích phân xác định:', q: `\\int_0^${b} ${k}\\,dx`, correct: `${b * k}`, wrong: `${b + k}` };
      }
    },
    {
      id: 72, group: 'Nguyên hàm & Tích phân', name: 'Tích phân $\\int_0^a 2x\\,dx$',
      gen() {
        const a = randInt(2, 5);
        return { prompt: 'Tính tích phân xác định:', q: `\\int_0^${a} 2x\\,dx`, correct: `${a * a}`, wrong: `${2 * a}` };
      }
    },
    {
      id: 73, group: 'Nguyên hàm & Tích phân', name: 'Tích phân $\\int_0^a 3x^2\\,dx$',
      gen() {
        const a = randInt(1, 3);
        return { prompt: 'Tính tích phân xác định:', q: `\\int_0^${a} 3x^2\\,dx`, correct: `${a * a * a}`, wrong: `${3 * a}` };
      }
    },
    {
      id: 74, group: 'Nguyên hàm & Tích phân', name: 'Tích phân hai cận trùng nhau $\\int_a^a f(x)\\,dx$',
      gen() {
        const a = randInt(1, 6);
        return { prompt: 'Tính tích phân xác định:', q: `\\int_${a}^${a} (x^2 + 3)\\,dx`, correct: `0`, wrong: `${a}` };
      }
    },
    {
      id: 75, group: 'Nguyên hàm & Tích phân', name: 'Tích phân $\\int_1^b 1\\,dx$',
      gen() {
        const b = randInt(3, 9);
        return { prompt: 'Tính tích phân xác định:', q: `\\int_1^${b} 1\\,dx`, correct: `${b - 1}`, wrong: `${b}` };
      }
    },
    {
      id: 76, group: 'Nguyên hàm & Tích phân', name: 'Tích phân $\\int_0^{\\frac{\\pi}{2}} a\\sin x\\,dx$',
      gen() {
        const a = randInt(2, 8);
        return { prompt: 'Tính tích phân lượng giác:', q: `\\int_0^{\\frac{\\pi}{2}} ${a}\\sin x\\,dx`, correct: `${a}`, wrong: `0` };
      }
    },
    {
      id: 77, group: 'Nguyên hàm & Tích phân', name: 'Tích phân $\\int_0^{\\frac{\\pi}{2}} a\\cos x\\,dx$',
      gen() {
        const a = randInt(2, 8);
        return { prompt: 'Tính tích phân lượng giác:', q: `\\int_0^{\\frac{\\pi}{2}} ${a}\\cos x\\,dx`, correct: `${a}`, wrong: `${-a}` };
      }
    },
    {
      id: 78, group: 'Nguyên hàm & Tích phân', name: 'Tính chất nhân hằng số vào tích phân',
      gen() {
        const k = randInt(2, 5), I = randInt(2, 6);
        return {
          prompt: `Cho $\\int_0^1 f(x)\\,dx = ${I}$. Tính tích phân:`,
          q: `\\int_0^1 ${k}f(x)\\,dx`,
          correct: `${k * I}`,
          wrong: `${k + I}`
        };
      }
    },
    {
      id: 79, group: 'Nguyên hàm & Tích phân', name: 'Tính chất tổng hai tích phân cùng cận',
      gen() {
        const a = randInt(2, 7), b = randInt(2, 7);
        return {
          prompt: `Cho $\\int_0^1 f(x)\\,dx = ${a}$ và $\\int_0^1 g(x)\\,dx = ${b}$. Tính:`,
          q: `\\int_0^1 [f(x) + g(x)]\\,dx`,
          correct: `${a + b}`,
          wrong: `${a * b}`
        };
      }
    },
    {
      id: 80, group: 'Nguyên hàm & Tích phân', name: 'Tính chất đảo cận tích phân',
      gen() {
        const I = randInt(2, 9);
        return {
          prompt: `Cho $\\int_0^2 f(x)\\,dx = ${I}$. Tính tích phân:`,
          q: `\\int_2^0 f(x)\\,dx`,
          correct: `${-I}`,
          wrong: `${I}`
        };
      }
    },

    // ===== NHÓM 9 (81-90): HÌNH HỌC PHẲNG OXY & VECTƠ =====
    {
      id: 81, group: 'Hình học Oxy & Vectơ', name: 'Tích vô hướng $\\vec{u} \\cdot \\vec{v}$ trong $Oxy$',
      gen() {
        const x1 = randInt(1, 3), y1 = randInt(1, 3), x2 = randInt(1, 3), y2 = randInt(1, 3);
        const dot = x1 * x2 + y1 * y2;
        return { prompt: 'Tính tích vô hướng $\\vec{u} \\cdot \\vec{v}$ của hai vectơ:', q: `\\vec{u}(${x1};${y1}),\\; \\vec{v}(${x2};${y2})`, correct: `${dot}`, wrong: `${dot + 2}` };
      }
    },
    {
      id: 82, group: 'Hình học Oxy & Vectơ', name: 'Độ dài vectơ $|\\vec{u}|$ (bộ $3$-$4$-$5$, $6$-$8$-$10$)',
      gen() {
        const [a, b, c] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [0, 5, 5], [7, 0, 7]]);
        return { prompt: 'Tính độ dài $|\\vec{u}|$ của vectơ:', q: `\\vec{u}(${a}; ${b})`, correct: `${c}`, wrong: `${a + b}` };
      }
    },
    {
      id: 83, group: 'Hình học Oxy & Vectơ', name: 'Hoành độ tổng hai vectơ $\\vec{u} + \\vec{v}$',
      gen() {
        const x1 = randInt(1, 6), x2 = randInt(1, 6);
        return { prompt: 'Tìm hoành độ của vectơ $\\vec{u} + \\vec{v}$ với:', q: `\\vec{u}(${x1}; 1),\\; \\vec{v}(${x2}; 2)`, correct: `${x1 + x2}`, wrong: `${x1 * x2}` };
      }
    },
    {
      id: 84, group: 'Hình học Oxy & Vectơ', name: 'Hoành độ trung điểm $M$ của đoạn $AB$',
      gen() {
        const m = randInt(2, 7), d = randInt(1, 3);
        return { prompt: 'Tìm hoành độ trung điểm $M$ của đoạn $AB$:', q: `A(${m - d}; 0),\\; B(${m + d}; 2)`, correct: `${m}`, wrong: `${2 * m}` };
      }
    },
    {
      id: 85, group: 'Hình học Oxy & Vectơ', name: 'Bán kính $R$ của đường tròn $(C)$',
      gen() {
        const R = randInt(2, 8);
        return { prompt: 'Tìm bán kính $R$ của đường tròn:', q: `(x - 1)^2 + (y + 2)^2 = ${R * R}`, correct: `R = ${R}`, wrong: `R = ${R * R}` };
      }
    },
    {
      id: 86, group: 'Hình học Oxy & Vectơ', name: 'Hoành độ tâm $I$ của đường tròn $(C)$',
      gen() {
        const a = randInt(1, 8), b = randInt(1, 6);
        return { prompt: 'Tìm hoành độ tâm $I$ của đường tròn:', q: `(x - ${a})^2 + (y - ${b})^2 = 9`, correct: `${a}`, wrong: `${-a}` };
      }
    },
    {
      id: 87, group: 'Hình học Oxy & Vectơ', name: 'Diện tích tam giác vuông cạnh góc vuông $a, b$',
      gen() {
        const a = pick([2, 4, 6]), b = randInt(2, 5);
        return { prompt: 'Tính diện tích tam giác vuông có hai cạnh góc vuông:', q: `a = ${a},\\; b = ${b}`, correct: `${(a * b) / 2}`, wrong: `${a * b}` };
      }
    },
    {
      id: 88, group: 'Hình học Oxy & Vectơ', name: 'Chu vi hình vuông cạnh $a$',
      gen() {
        const a = randInt(2, 9);
        return { prompt: 'Tính chu vi $P$ của hình vuông cạnh:', q: `a = ${a}`, correct: `${4 * a}`, wrong: `${a * a}` };
      }
    },
    {
      id: 89, group: 'Hình học Oxy & Vectơ', name: 'Diện tích hình tròn bán kính $R$',
      gen() {
        const R = randInt(2, 6);
        return { prompt: 'Tính diện tích $S$ của hình tròn bán kính:', q: `R = ${R}`, correct: `${R * R}\\pi`, wrong: `${2 * R}\\pi` };
      }
    },
    {
      id: 90, group: 'Hình học Oxy & Vectơ', name: 'Chu vi đường tròn bán kính $R$',
      gen() {
        const R = randInt(2, 7);
        return { prompt: 'Tính chu vi $C$ của đường tròn bán kính:', q: `R = ${R}`, correct: `${2 * R}\\pi`, wrong: `${R * R}\\pi` };
      }
    },

    // ===== NHÓM 10 (91-100): HÌNH HỌC KHÔNG GIAN, XÁC SUẤT CÓ ĐIỀU KIỆN & OXYZ =====
    {
      id: 91, group: 'Hình học không gian', name: 'Thể tích khối chóp $V = \\frac{1}{3}Bh$',
      gen() {
        const B = pick([3, 6, 9, 12]), h = randInt(2, 5);
        return { prompt: 'Tính thể tích $V$ của khối chóp có đáy $B$, cao $h$:', q: `B = ${B},\\; h = ${h}`, correct: `${(B * h) / 3}`, wrong: `${B * h}` };
      }
    },
    {
      id: 92, group: 'Hình học không gian', name: 'Thể tích khối lăng trụ $V = Bh$',
      gen() {
        const B = randInt(3, 8), h = randInt(2, 5);
        return { prompt: 'Tính thể tích $V$ của khối lăng trụ có đáy $B$, cao $h$:', q: `B = ${B},\\; h = ${h}`, correct: `${B * h}`, wrong: `${B + h}` };
      }
    },
    {
      id: 93, group: 'Hình học không gian', name: 'Thể tích khối lập phương cạnh $a$',
      gen() {
        const a = randInt(2, 4);
        return { prompt: 'Tính thể tích $V$ của khối lập phương cạnh:', q: `a = ${a}`, correct: `${a * a * a}`, wrong: `${a * a}` };
      }
    },
    {
      id: 94, group: 'Hình học không gian', name: 'Thể tích khối trụ $V = \\pi r^2 h$',
      gen() {
        const r = pick([2, 3]), h = randInt(2, 4);
        return { prompt: 'Tính thể tích $V$ của khối trụ có bán kính $r$, cao $h$:', q: `r = ${r},\\; h = ${h}`, correct: `${r * r * h}\\pi`, wrong: `${2 * r * h}\\pi` };
      }
    },
    {
      id: 95, group: 'Hình học không gian', name: 'Thể tích khối nón $V = \\frac{1}{3}\\pi r^2 h$',
      gen() {
        const r = pick([2, 3]), h = pick([3, 6]);
        return { prompt: 'Tính thể tích $V$ của khối nón có bán kính $r$, cao $h$:', q: `r = ${r},\\; h = ${h}`, correct: `${(r * r * h) / 3}\\pi`, wrong: `${r * r * h}\\pi` };
      }
    },
    {
      id: 96, group: 'Hình học không gian', name: 'Diện tích mặt cầu $S = 4\\pi R^2$',
      gen() {
        const R = randInt(1, 3);
        return { prompt: 'Tính diện tích $S$ của mặt cầu bán kính:', q: `R = ${R}`, correct: `${4 * R * R}\\pi`, wrong: `${2 * R * R}\\pi` };
      }
    },
    {
      id: 97, group: 'Xác suất có điều kiện', name: 'Xác suất có điều kiện với hai biến cố độc lập',
      gen() {
        const p = pick([2, 3, 4, 6, 7]);
        const q = pick([3, 5, 8]);
        return {
          prompt: `Cho $A, B$ độc lập với $P(A) = 0,${p}$ và $P(B) = 0,${q}$. Tính:`,
          q: `P(A|B)`,
          correct: `0,${p}`,
          wrong: `0,${q === p ? 10 - p : q}`
        };
      }
    },
    {
      id: 98, group: 'Xác suất có điều kiện', name: 'Xác suất có điều kiện qua số phần tử $\\frac{n(A \\cap B)}{n(B)}$',
      gen() {
        const b = pick([4, 5, 6, 8, 10]), ab = randInt(1, b - 1);
        return {
          prompt: `Biết $n(B) = ${b}$ và $n(A \\cap B) = ${ab}$. Tính xác suất có điều kiện:`,
          q: `P(A|B)`,
          correct: fmtFrac(ab, b),
          wrong: fmtFrac(b - ab, b) === fmtFrac(ab, b) ? fmtFrac(1, b) : fmtFrac(b - ab, b)
        };
      }
    },
    {
      id: 99, group: 'Xác suất có điều kiện', name: 'Công thức xác suất toàn phần ($P(B) = 0,5$)',
      gen() {
        const [p1, p2, ans, wr] = pick([
          ['0,2', '0,6', '0,4', '0,8'],
          ['0,4', '0,8', '0,6', '0,2'],
          ['0,2', '0,8', '0,5', '0,6'],
          ['0,4', '0,6', '0,5', '0,2']
        ]);
        return {
          prompt: `Cho $P(B)=0,5$, $P(A|B)=${p1}$, $P(A|\\overline{B})=${p2}$. Tính:`,
          q: `P(A)`,
          correct: ans,
          wrong: wr
        };
      }
    },
    {
      id: 100, group: 'Hình học Oxyz', name: 'Bán kính $R$ của mặt cầu $(S)$ trong $Oxyz$',
      gen() {
        const R = randInt(2, 7);
        return { prompt: 'Tìm bán kính $R$ của mặt cầu $(S)$:', q: `(x - 1)^2 + y^2 + (z + 2)^2 = ${R * R}`, correct: `R = ${R}`, wrong: `R = ${R * R}` };
      }
    },

    // ===== NHÓM 11 (101-115): HÌNH HỌC OXYZ & XÁC SUẤT CÓ ĐIỀU KIỆN MỞ RỘNG =====
    {
      id: 101, group: 'Hình học Oxyz', name: 'Hoành độ tâm $I$ của mặt cầu $(S)$ trong $Oxyz$',
      gen() {
        const a = randInt(1, 7), b = randInt(1, 5), c = randInt(1, 5);
        return { prompt: 'Tìm hoành độ tâm $I$ của mặt cầu $(S)$:', q: `(x - ${a})^2 + (y - ${b})^2 + (z - ${c})^2 = 9`, correct: `${a}`, wrong: `${-a}` };
      }
    },
    {
      id: 102, group: 'Hình học Oxyz', name: 'Tung độ tâm $I$ của mặt cầu $(S)$ trong $Oxyz$',
      gen() {
        const a = randInt(1, 5), b = randInt(1, 7), c = randInt(1, 5);
        return { prompt: 'Tìm tung độ tâm $I$ của mặt cầu $(S)$:', q: `(x - ${a})^2 + (y + ${b})^2 + (z - ${c})^2 = 16`, correct: `${-b}`, wrong: `${b}` };
      }
    },
    {
      id: 103, group: 'Hình học Oxyz', name: 'Cao độ tâm $I$ của mặt cầu $(S)$ trong $Oxyz$',
      gen() {
        const a = randInt(1, 5), b = randInt(1, 5), c = randInt(1, 7);
        return { prompt: 'Tìm cao độ tâm $I$ của mặt cầu $(S)$:', q: `(x + ${a})^2 + (y - ${b})^2 + (z - ${c})^2 = 25`, correct: `${c}`, wrong: `${-c}` };
      }
    },
    {
      id: 104, group: 'Hình học Oxyz', name: 'Hoành độ trung điểm $M$ của $AB$ trong $Oxyz$',
      gen() {
        const m = randInt(2, 6), d = randInt(1, 3);
        return { prompt: 'Trong $Oxyz$, tìm hoành độ trung điểm $M$ của $AB$:', q: `A(${m - d}; 1; 2),\\; B(${m + d}; 3; 4)`, correct: `${m}`, wrong: `${2 * m}` };
      }
    },
    {
      id: 105, group: 'Hình học Oxyz', name: 'Cao độ trọng tâm $G$ của $\\Delta ABC$ trong $Oxyz$',
      gen() {
        const g = randInt(1, 4), z1 = g - 1, z2 = g, z3 = g + 1;
        return { prompt: 'Tìm cao độ trọng tâm $G$ của tam giác biết:', q: `z_A = ${z1},\\; z_B = ${z2},\\; z_C = ${z3}`, correct: `${g}`, wrong: `${3 * g}` };
      }
    },
    {
      id: 106, group: 'Hình học Oxyz', name: 'Độ dài vectơ $|\\vec{u}|$ trong $Oxyz$',
      gen() {
        const [a, b, c, ans] = pick([[1, 2, 2, 3], [2, 1, 2, 3], [0, 3, 4, 5], [3, 0, 4, 5], [2, 3, 6, 7]]);
        return { prompt: 'Trong $Oxyz$, tính độ dài $|\\vec{u}|$ của vectơ:', q: `\\vec{u}(${a}; ${b}; ${c})`, correct: `${ans}`, wrong: `${a + b + c}` };
      }
    },
    {
      id: 107, group: 'Hình học Oxyz', name: 'Tích vô hướng $\\vec{a} \\cdot \\vec{b}$ trong $Oxyz$',
      gen() {
        const a1 = randInt(1, 2), a2 = randInt(1, 2), a3 = randInt(0, 2);
        const b1 = randInt(1, 3), b2 = randInt(1, 2), b3 = randInt(1, 2);
        const dot = a1 * b1 + a2 * b2 + a3 * b3;
        return { prompt: 'Trong $Oxyz$, tính tích vô hướng $\\vec{a} \\cdot \\vec{b}$:', q: `\\vec{a}(${a1};${a2};${a3}),\\; \\vec{b}(${b1};${b2};${b3})`, correct: `${dot}`, wrong: `${dot + 2}` };
      }
    },
    {
      id: 108, group: 'Hình học Oxyz', name: 'Hoành độ vectơ $\\overrightarrow{AB}$ trong $Oxyz$',
      gen() {
        const xA = randInt(1, 5), xB = randInt(2, 9);
        return { prompt: 'Trong $Oxyz$, tìm hoành độ của vectơ $\\overrightarrow{AB}$:', q: `A(${xA}; 1; 0),\\; B(${xB}; 2; 1)`, correct: `${xB - xA}`, wrong: `${xA - xB === xB - xA ? xB + xA : xA - xB}` };
      }
    },
    {
      id: 109, group: 'Hình học Oxyz', name: 'Hình chiếu của điểm $M$ lên mặt phẳng $(Oxy)$',
      gen() {
        const a = randInt(1, 6), b = randInt(1, 6), c = randInt(2, 8);
        return { prompt: 'Tìm cao độ $z$ của hình chiếu $M$ lên mặt phẳng $(Oxy)$:', q: `M(${a}; ${b}; ${c})`, correct: `z = 0`, wrong: `z = ${c}` };
      }
    },
    {
      id: 110, group: 'Hình học Oxyz', name: 'Hoành độ vectơ pháp tuyến của mặt phẳng $(P)$',
      gen() {
        const a = randInt(2, 7), b = randInt(1, 5), c = randInt(1, 5);
        return { prompt: 'Tìm hoành độ vectơ pháp tuyến $\\vec{n}$ của $(P)$:', q: `${a}x + ${b}y + ${c}z - 1 = 0`, correct: `${a}`, wrong: `${b}` };
      }
    },
    {
      id: 111, group: 'Hình học Oxyz', name: 'Cao độ vectơ chỉ phương của đường thẳng $d$',
      gen() {
        const u1 = randInt(1, 4), u2 = randInt(1, 4), u3 = randInt(2, 7);
        return { prompt: 'Tìm cao độ vectơ chỉ phương $\\vec{u}$ của đường thẳng:', q: `\\frac{x-1}{${u1}} = \\frac{y+2}{${u2}} = \\frac{z-3}{${u3}}`, correct: `${u3}`, wrong: `${u1}` };
      }
    },
    {
      id: 112, group: 'Hình học Oxyz', name: 'Khoảng cách từ điểm $M$ đến mặt phẳng $(Oxy)$',
      gen() {
        const a = randInt(1, 5), b = randInt(1, 5), c = randInt(2, 8);
        return { prompt: 'Tính khoảng cách từ điểm $M$ đến mặt phẳng $(Oxy)$:', q: `M(${a}; ${b}; -${c})`, correct: `${c}`, wrong: `${-c}` };
      }
    },
    {
      id: 113, group: 'Hình học Oxyz', name: 'Khoảng cách từ điểm $M$ đến mặt phẳng $(Oyz)$',
      gen() {
        const a = randInt(2, 8), b = randInt(1, 5), c = randInt(1, 5);
        return { prompt: 'Tính khoảng cách từ điểm $M$ đến mặt phẳng $(Oyz)$:', q: `M(-${a}; ${b}; ${c})`, correct: `${a}`, wrong: `${b}` };
      }
    },
    {
      id: 114, group: 'Xác suất có điều kiện', name: 'Tìm $P(B)$ từ $P(A \\cap B)$ và $P(A|B)$',
      gen() {
        const [ab, p, ans, wr] = pick([
          ['0,2', '0,5', '0,4', '0,1'],
          ['0,3', '0,5', '0,6', '0,15'],
          ['0,1', '0,2', '0,5', '0,2'],
          ['0,4', '0,5', '0,8', '0,2']
        ]);
        return {
          prompt: `Cho $P(A \\cap B) = ${ab}$ và $P(A|B) = ${p}$. Tính xác suất:`,
          q: `P(B)`,
          correct: ans,
          wrong: wr
        };
      }
    },
    {
      id: 115, group: 'Xác suất có điều kiện', name: 'Công thức Bayes $P(B|A) = \\frac{P(B) \\cdot P(A|B)}{P(A)}$',
      gen() {
        const [pb, pab, pa, ans, wr] = pick([
          ['0,5', '0,4', '0,5', '0,4', '0,2'],
          ['0,5', '0,6', '0,5', '0,6', '0,3'],
          ['0,4', '0,5', '0,4', '0,5', '0,2'],
          ['0,2', '0,5', '0,2', '0,5', '0,1'],
          ['0,5', '0,8', '0,5', '0,8', '0,4']
        ]);
        return {
          prompt: `Cho $P(B)=${pb}$, $P(A|B)=${pab}$, $P(A)=${pa}$. Tính:`,
          q: `P(B|A)`,
          correct: ans,
          wrong: wr
        };
      }
    }
  ];

  function pickExamTemplates(count = 5) {
    const ids = TEMPLATES.map((t) => t.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    return ids.slice(0, count);
  }

  function generateFromTemplate(templateId) {
    const tpl = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];
    const item = tpl.gen();
    return {
      templateId: tpl.id,
      templateName: tpl.name,
      group: tpl.group,
      prompt: item.prompt,
      q: item.q,
      correct: item.correct,
      wrong: item.wrong
    };
  }

  function generateStudentExamQuestion(templateIds, studentIdx) {
    const list = Array.isArray(templateIds) && templateIds.length ? templateIds : pickExamTemplates(5);
    const qSlot = studentIdx % list.length;
    const generated = generateFromTemplate(list[qSlot]);
    return {
      ...generated,
      questionIndex: qSlot + 1,
      totalQuestions: list.length
    };
  }

  return {
    TEMPLATES,
    pickExamTemplates,
    generateFromTemplate,
    generateStudentExamQuestion
  };
})();
