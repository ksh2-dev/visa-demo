// 架空の申請ページ（タイの手順の形）。作成：当方（Claude）2026-12-03。
// 並び・色・欄・ボタンの文言・窓の出方は、本物の画面の記録（調査_タイ画面_2026-11-26/real-js/p8b の画面の絵と DOM）に合わせた。
// ロゴ・サイト名・組織名・住所は Mosaic（色の四角を並べた絵。乱数の種で毎回同じ絵）に置き換えた。本物の画像からは作っていない。
// 欄は MUI の部品で作る（拡張の page-driver.js は MUI の Autocomplete・Select を前提に操作する）。
//   placeholder で探す欄 → Autocomplete（input）／ div[@role='combobox'] で探す欄 → Select
// 画面はページの中の状態で切り替える（URL を変えない。アーティファクトの枠の中でも同じに動くため）。
// 受け取った値は window.__mockState に置く。サーバーは無い。
'use strict';
(function () {
  const h = React.createElement;
  const M = MaterialUI;
  const { useState, useEffect, useRef } = React;
  const theme = M.createTheme({ palette: { primary: { main: '#1e96f0' } }, typography: { fontFamily: '"Segoe UI","Helvetica Neue",Meiryo,sans-serif' } });

  const state = { page: 'signin', values: {}, files: {}, fileUrls: {}, log: [] }; // fileUrls：選んだファイルの中身（目のボタンのプレビュー用。2026-12-08）
  window.__mockState = state;
  const record = (k, v) => { state.values[k] = v; state.log.push(new Date().toISOString() + ' ' + k + '=' + v); };

  // ===== モザイク風の絵（読めない文字・ロゴの代わり）=====
  function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  // kind: 'logo'（丸）／ 'text'（文字の行に見える帯）
  function Mosaic(p) {
    const ref = useRef(null);
    useEffect(() => {
      const cv = ref.current; const g = cv.getContext('2d'); const r = rnd(p.seed || 1);
      const cell = p.cell || 5; g.clearRect(0, 0, p.w, p.h);
      for (let y = 0; y < p.h; y += cell) for (let x = 0; x < p.w; x += cell) {
        if (p.kind === 'logo') { const cx = p.w / 2, cy = p.h / 2, rr = Math.min(cx, cy); if ((x + cell / 2 - cx) ** 2 + (y + cell / 2 - cy) ** 2 > rr * rr) continue; }
        if (p.kind === 'text') { const line = Math.floor(y / (cell * 4)); const end = p.w * (p.lens ? p.lens[line % p.lens.length] : 1); if (x > end || (y % (cell * 4)) >= cell * 3) continue; if (r() < 0.12) continue; }
        g.fillStyle = p.palette[Math.floor(r() * p.palette.length)]; g.fillRect(x, y, cell, cell);
      }
    }, []);
    return h('canvas', { ref, width: p.w, height: p.h, style: Object.assign({ display: 'block', flex: 'none', width: p.w, height: p.h, imageRendering: 'pixelated' }, p.style || {}), 'aria-hidden': 'true' });
  }
  const LOGO = ['#e3f2fd', '#90caf9', '#bbdefb', '#ffffff', '#64b5f6', '#c5cae9'];
  const WHITE = ['#ffffff', '#e3f2fd', '#bbdefb', '#f5f5f5'];
  const GOLD = ['#ffd54f', '#ffe082', '#ffca28', '#fff176'];
  const GREY = ['#e0e0e0', '#bdbdbd', '#f5f5f5', '#9e9e9e'];

  // ===== 見出し（帯）・横の印・下の帯 =====
  const ic = {
    home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
    doc: 'M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z',
    mega: 'M18 11v2h4v-2h-4zm-2 6.61c.96.71 2.21 1.65 3.2 2.39.4-.53.8-1.07 1.2-1.6-.99-.74-2.24-1.68-3.2-2.4-.4.54-.8 1.08-1.2 1.61zM20.4 5.6c-.4-.53-.8-1.07-1.2-1.6-.99.74-2.24 1.68-3.2 2.4.4.53.8 1.07 1.2 1.6.96-.72 2.21-1.65 3.2-2.4zM4 9c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v4h2v-4h1l5 3V6L8 9H4z',
    globe: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.9-4.33-3.56zm2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2z',
    bell: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z',
    cal: 'M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z',
    eye: 'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z',
  };
  const svg = (d, style) => h('svg', { viewBox: '0 0 24 24', style: Object.assign({ width: 18, height: 18, fill: 'currentColor' }, style || {}) }, h('path', { d }));
  function Header(p) {
    const signed = p.signed;
    return h('div', { className: 'hdr' },
      h('div', { className: 'brand' }, h(Mosaic, { kind: 'logo', w: 40, h: 40, cell: 4, seed: 7, palette: LOGO }),
        h('div', null, h('div', { style: { display: 'flex', gap: 6, marginBottom: 6 } }, h(Mosaic, { kind: 'text', w: 112, h: 15, cell: 5, seed: 11, palette: WHITE, lens: [1] }), h(Mosaic, { kind: 'text', w: 172, h: 15, cell: 5, seed: 12, palette: GOLD, lens: [1] })),
          h(Mosaic, { kind: 'text', w: 300, h: 11, cell: 4, seed: 13, palette: WHITE, lens: [1] }))),
      h('div', { className: 'nav' },
        signed && h('div', { className: 'it' }, svg(ic.home), 'E-Visa Dashboard'),
        h('div', { className: 'it' }, svg(ic.globe), 'Language ⌄'),
        h('div', { className: 'it' }, 'User Manual ⌄'),
        signed && h('div', { className: 'it' }, svg(ic.bell)),
        h('div', { className: 'it', style: { color: '#ffb300' } }, svg(ic.mega)),
        signed ? h('div', { className: 'it' }, h('div', { className: 'chip' }, h('div', { className: 'av' }, 'MU'), 'MOCK USER…'))
          : h('div', { className: 'it' }, 'Sign In'),
        !signed && h('div', { className: 'it' }, h('div', { className: 'chip' }, 'Create Account'))));
  }
  function Side(p) {
    return h('div', { className: 'side' }, ['home', 'doc', 'mega'].map((k) => h('div', { key: k, className: p.on === k ? 'on' : '' }, svg(ic[k], k === 'mega' && p.on !== k ? { fill: '#ffa000' } : null))));
  }
  function Footer() {
    return h('div', { className: 'ftr' },
      h('div', { style: { display: 'flex', gap: 20 } }, h(Mosaic, { kind: 'logo', w: 88, h: 88, cell: 5, seed: 21, palette: ['#1565c0', '#42a5f5', '#bbdefb', '#e3f2fd', '#0d47a1'] }),
        h('div', null, h(Mosaic, { kind: 'text', w: 280, h: 18, cell: 6, seed: 22, palette: WHITE, lens: [1] }), h('div', { style: { height: 14 } }),
          h(Mosaic, { kind: 'text', w: 330, h: 44, cell: 5, seed: 23, palette: GREY, lens: [1, 0.55] }))),
      h('div', null, h('h3', null, 'MENU'), ['Home', 'How to Apply Online', 'FAQ', 'Visa Category'].map((t) => h('a', { key: t, href: '#', onClick: (e) => e.preventDefault() }, t))),
      h('div', null, h('h3', null, 'ORGANIZATION'), h(Mosaic, { kind: 'text', w: 270, h: 140, cell: 5, seed: 24, palette: GREY, lens: [0.95, 0.7, 0.45, 0.9, 0.85, 0.75, 0.5] })));
  }
  function Toasts() {
    const [list, setList] = useState([]);
    useEffect(() => { window.__toast = (color, text) => setList((l) => l.concat([{ color, text, k: Math.random() }])); }, []);
    return h('div', { className: 'toasts' }, list.map((t) => h('div', { key: t.k, className: 'toast', style: { background: t.color } }, t.text)));
  }
  const toast = (c, t) => window.__toast && window.__toast(c, t);

  // ===== 欄の部品 =====
  function AC(p) { // Autocomplete。placeholder で探される
    return h(M.Autocomplete, {
      options: p.options, value: p.value || null, size: 'medium', fullWidth: true, disabled: !!p.disabled,
      onChange: (e, v) => p.onChange(v || ''),
      renderInput: (params) => h(M.TextField, Object.assign({}, params, { label: p.label, required: p.req !== false, placeholder: p.ph, InputLabelProps: Object.assign({}, params.InputLabelProps, { shrink: true }) })),
    });
  }
  function SEL(p) { // Select。表示の div が role=combobox
    return h(M.FormControl, { fullWidth: true, required: p.req !== false },
      h(M.InputLabel, { shrink: true }, p.label),
      h(M.Select, { value: p.value || '', displayEmpty: true, notched: true, label: p.label, onChange: (e) => p.onChange(e.target.value) },
        [h(M.MenuItem, { key: '', value: '', disabled: true }, h('span', { style: { color: '#999' } }, p.ph || 'Select'))].concat(p.options.map((o) => h(M.MenuItem, { key: o, value: o }, o)))));
  }
  function TXT(p) {
    const ip = Object.assign({}, p.inputProps || {});
    if (p.id) ip.id = p.id;
    if (p.name) ip.name = p.name;
    return h(M.TextField, { fullWidth: true, label: p.label, required: !!p.req, value: p.value || '', placeholder: p.ph || '', type: p.type || 'text', inputProps: ip, InputLabelProps: { shrink: true }, InputProps: p.InputProps, onChange: (e) => p.onChange(e.target.value) });
  }
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // 日付：数字 8 桁（DDMMYYYY）を打つと「01 Apr 2022」の形に整える（本物と同じく、打った数字に書式が付く）
  function DATE(p) {
    return TXT({ label: p.label, req: true, name: p.name, value: p.value, ph: 'DD MMM YYYY', InputProps: { endAdornment: svg(ic.cal, { fill: '#555', width: 22, height: 22 }) }, onChange: (v) => {
      const d = v.replace(/\D/g, '');
      if (d.length === 8 && +d.slice(2, 4) >= 1 && +d.slice(2, 4) <= 12) p.onChange(d.slice(0, 2) + ' ' + MON[+d.slice(2, 4) - 1] + ' ' + d.slice(4));
      else p.onChange(d);
    } });
  }
  // 電話：国番号を付けて区切る（本物：9012345678 → +81 90 1234 5678、21234567 → +66 21-234-567）
  function PHONE(p) {
    const fmt = (v) => {
      const d = v.replace(/\D/g, '').replace(new RegExp('^' + p.cc), '');
      if (!d) return '';
      if (p.cc === '81') return ('+81 ' + d.slice(0, 2) + ' ' + d.slice(2, 6) + ' ' + d.slice(6)).trim();
      return ('+66 ' + d.slice(0, 2) + (d.length > 2 ? '-' + d.slice(2, 5) : '') + (d.length > 5 ? '-' + d.slice(5) : '')).trim();
    };
    return TXT({ label: p.label, req: p.req, type: 'tel', ph: p.ph, value: p.value, onChange: (v) => p.onChange(fmt(v)) });
  }
  function Radios(p) {
    return h('div', { className: 'q' }, h('span', null, p.q, p.req !== false && h('span', { style: { color: '#d32f2f' } }, '*')),
      p.options.map((o) => h('label', { key: o }, h('input', { type: 'radio', name: p.name, checked: p.value === o, onChange: () => p.onChange(o) }), o)));
  }
  const Btn = (text, onClick, kind) => {
    const sx = { minWidth: 120, height: 44, textTransform: 'none', fontWeight: 600, fontSize: 15, boxShadow: 'none' };
    if (kind === 'back') return h(M.Button, { variant: 'outlined', onClick, sx }, text);
    if (kind === 'save') return h(M.Button, { variant: 'contained', onClick, sx: Object.assign({}, sx, { background: '#fdd835', color: '#222', '&:hover': { background: '#fbc02d' } }) }, text);
    return h(M.Button, { variant: 'contained', onClick, sx }, text);
  };
  function useForm(page, init) {
    // 2026-12-07 ［Edit］などで画面へ戻ったとき、その画面で入れた値を欄に戻す（依頼者「edit を押したら中身が空」）。
    //   画面ごとに覚える（全体の値から戻すと、サインインの email がステップ 2 の email に先に入り、拡張の入力と重なって 2 重になった）
    const forms = state.forms || (state.forms = {});
    const [f, setF] = useState(() => Object.assign({}, init || {}, forms[page] || {}));
    useEffect(() => { if (!forms[page]) for (const [k, v] of Object.entries(init || {})) record(k, v); forms[page] = Object.assign({}, init || {}, forms[page] || {}); }, []);
    const bind = (k) => ({ value: f[k], onChange: (v) => { record(k, v); forms[page] = Object.assign({}, forms[page], { [k]: v }); setF((o) => Object.assign({}, o, { [k]: v })); } });
    return [f, bind, setF];
  }
  const Card = (title, ...kids) => h('div', { className: 'card' }, title && h('div', { className: 'ch' }, title), h('div', { className: 'cb' }, ...kids));
  const saved = () => toast('#43a047', 'Saved successfully. ／ 保存しました（モック）');

  // ===== 選択肢（固定の値）=====
  const countries = ['China', 'France', 'Germany', 'India', 'Japan', 'Korea, Republic of', 'Singapore', 'Thailand', 'United Kingdom', 'United States'];
  const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(String(i)); return r; };
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const purposesByVisa = { 'Tourist Visa': ['Tourism', 'Visiting friends or relatives'], 'Non-Immigrant Visa': ['Business visit', 'Conference', 'Employment'], 'Transit Visa': ['Transit'] };
  const citiesByState = { Hokkaido: ['Sapporo-shi', 'Hakodate-shi'], Osaka: ['Osaka-shi', 'Sakai-shi'], Tokyo: ['Chiyoda-ku', 'Chuo-ku', 'Minato-ku', 'Shinjuku-ku'] };
  const portsByType = {
    AIR: ['Chiang Mai International Airport - CNX', 'Don Mueang International Airport - DMK', 'Hat Yai International Airport - HDY', 'Krabi International Airport - KBV', 'Phuket International Airport - HKT', 'Samui Airport - USM', 'Suvarnabhumi International Airport - BKK', 'U-Tapao International Airport - UTP'],
    LAND: ['Aranyaprathet', 'Nong Khai', 'Sadao'], SEA: ['Bangkok Port', 'Laem Chabang', 'Phuket Deep Sea Port'],
  };
  const districts = { Bangkok: ['Khet Bang Rak', 'Khet Pathum Wan', 'Khet Watthana'], 'Chiang Mai': ['Mueang Chiang Mai'], Phuket: ['Mueang Phuket'] };
  const subdistricts = { 'Khet Pathum Wan': ['Lumphini', 'Pathum Wan', 'Rong Mueang', 'Wang Mai'], 'Khet Bang Rak': ['Si Lom', 'Suriyawong'], 'Khet Watthana': ['Khlong Toei Nuea'], 'Mueang Chiang Mai': ['Si Phum'], 'Mueang Phuket': ['Talat Yai'] };
  const postals = { Lumphini: ['10330'], 'Pathum Wan': ['10330'], 'Rong Mueang': ['10330'], 'Wang Mai': ['10330'], 'Si Lom': ['10500'], Suriyawong: ['10500'], 'Khlong Toei Nuea': ['10110'], 'Si Phum': ['50200'], 'Talat Yai': ['83000'] };

  // ===== 画面：サインイン =====
  function captchaImage() {
    const cv = document.createElement('canvas'); cv.width = 150; cv.height = 48;
    const g = cv.getContext('2d');
    g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, 150, 48);
    for (let i = 0; i < 6; i++) { g.strokeStyle = '#bbb'; g.beginPath(); g.moveTo(Math.random() * 150, Math.random() * 48); g.lineTo(Math.random() * 150, Math.random() * 48); g.stroke(); }
    // 2026-12-07 画像の文字は固定の ABCDE。申請一覧の疑似 API（api.js）の画像認証の答えと同じにした（依頼者「どうせ同じ番号なら同じ値に」）。線の位置だけ毎回変わる
    const s = 'ABCDE';
    g.font = 'bold 28px monospace'; g.fillStyle = '#333'; g.fillText(s, 22, 34);
    return cv.toDataURL('image/png');
  }
  function SignIn(p) {
    const [f, bind] = useForm('signin');
    const [left, setLeft] = useState(5);
    const [open, setOpen] = useState(true);
    const [img, setImg] = useState(captchaImage);
    const [err, setErr] = useState('');
    useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]);
    return h('div', { className: 'inner', style: { display: 'flex', justifyContent: 'center', paddingTop: 50 } },
      h(M.Dialog, { open, PaperProps: { style: { borderRadius: 10, maxWidth: 520 } } },
        h('div', { style: { background: 'linear-gradient(90deg,#fb8c00,#ffa726)', color: '#fff', padding: '18px 24px', fontWeight: 600, fontSize: 17 } }, '⚠  Important Notice'),
        h(M.DialogContent, { style: { fontSize: 17, lineHeight: 1.75, paddingTop: 18 } }, h('b', { style: { color: '#e53935' } }, 'Attention : '),
          'Applicants can apply online only while they are outside the country of destination. After approval, a confirmation e-mail is sent to the applicant. ／ 申請は渡航先の国の外にいる間だけ。承認されると確認のメールが届く（モックの文）。'),
        h('div', { style: { padding: '0 14px 12px' } }, h(M.Button, { fullWidth: true, variant: 'contained', disabled: left > 0, onClick: () => setOpen(false), sx: { background: '#f39c12', textTransform: 'none', fontWeight: 600, '&:hover': { background: '#e08e0b' } } }, left > 0 ? 'Acknowledge (' + left + 's)' : 'Acknowledge'))),
      h('div', { className: 'card', style: { width: 480 } },
        h('div', { className: 'ch', style: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 } }, h(Mosaic, { kind: 'logo', w: 28, h: 28, cell: 4, seed: 31, palette: LOGO }), h(Mosaic, { kind: 'text', w: 170, h: 12, cell: 4, seed: 32, palette: WHITE, lens: [1] })),
        h('div', { className: 'cb', style: { display: 'flex', flexDirection: 'column', gap: 20, padding: '26px 28px' } },
          TXT(Object.assign({ id: 'email', label: 'E-mail', req: true, type: 'email', ph: 'Enter your e-mail' }, bind('email'))),
          TXT(Object.assign({ id: 'password', label: 'Password', req: true, type: 'password', ph: 'Enter your password' }, bind('password'))),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } }, h('img', { src: img, alt: 'captcha', style: { border: '1px solid #ddd', borderRadius: 4 } }),
            h(M.IconButton, { 'aria-label': 'refresh captcha', onClick: () => setImg(captchaImage()) }, '↻'),
            h('div', { style: { flex: 1 } }, TXT(Object.assign({ id: 'recaptcha', label: 'Captcha', req: true, ph: 'Enter the text' }, bind('recaptcha'))))),
          h('a', { href: '#', onClick: (e) => e.preventDefault(), style: { alignSelf: 'flex-end', color: '#1e96f0', fontSize: 13 } }, 'Forgot password?'),
          err && h('div', { style: { color: '#d32f2f', fontSize: 13 } }, err),
          h(M.Button, { variant: 'contained', fullWidth: true, sx: { height: 44, textTransform: 'none', fontWeight: 600 }, onClick: () => {
            if (!f.email || !f.password || !f.recaptcha) { setErr('Please enter your e-mail, password and captcha. ／ E-mail・Password・Captcha を入れてください'); return; }
            p.go('dashboard');
          } }, 'Sign In'),
          h(M.Divider, null, 'OR'),
          h(M.Button, { variant: 'outlined', fullWidth: true, sx: { height: 46, textTransform: 'none', fontWeight: 600 } }, 'Create Account'))));
  }

  // ===== 画面：ダッシュボード =====
  function Dashboard(p) {
    const title = (t) => h('div', { style: { fontSize: 19, fontWeight: 600, borderBottom: '3px solid #1e96f0', display: 'inline-block', paddingBottom: 6 } }, t);
    return h('div', { className: 'inner' },
      h('div', { style: { display: 'flex', alignItems: 'center', margin: '18px 0 26px' } }, title('My Dashboard'), h('div', { style: { flex: 1 } }),
        h('a', { href: '/apply-application', onClick: (e) => { e.preventDefault(); p.go('step1'); }, style: { background: '#1e96f0', color: '#fff', padding: '14px 18px', borderRadius: 4, textDecoration: 'none', fontWeight: 600 } }, '＋ Apply for a new visa')),
      h('div', { className: 'card', style: { padding: 24, textAlign: 'center' } }, 'Number of applications created', h('div', { style: { fontWeight: 600, fontSize: 16 } }, '0/ Applications')),
      h('div', { style: { margin: '34px 0 18px' } }, title('Recent Incomplete Visa Applications')),
      h('div', { style: { border: '1px solid #888', borderRadius: 4, padding: 10, textAlign: 'center', color: '#666', fontSize: 13, marginBottom: 20 } }, 'Incomplete applications over 14 days will be automatically removed from the system.'),
      h('div', { className: 'card' }, h('table', { className: 'lst' }, h('thead', null, h('tr', null, ['Reference No.', 'Visa Type', 'Full name', 'Date of birth', 'Nationality', 'Travel Doc No.', 'Action'].map((t) => h('th', { key: t }, t)))),
        h('tbody', null, h('tr', null, h('td', { colSpan: 7, style: { textAlign: 'center', color: '#aaa', padding: 40 } }, 'No data'))))));
  }

  // ===== 申請の画面の枠（見出し・4 つの段）=====
  const steps = ['Check Your Eligibility', 'Applicant Information', 'Travel Information', 'Supporting Documents'];
  function Frame(p, ...kids) {
    return h('div', { className: 'inner' },
      h('div', { className: 'crumb' }, h('span', null, '‹'), 'Apply for a new visa'),
      h('div', { className: 'stepper' }, steps.map((s, i) => h('div', { key: s, className: 'st ' + (i + 1 < p.n ? 'done' : i + 1 === p.n ? 'on' : '') }, h('div', { className: 'c' }, i + 1 < p.n ? '✓' : String(i + 1)), s))),
      ...kids);
  }

  // ===== 画面：ステップ 1（前の欄を選ぶと次の欄が出る）=====
  function Step1(p) {
    const [f, bind] = useForm('step1');
    const [dlg, setDlg] = useState(null); // 'accept' → 'ack'
    const [loc, setLoc] = useState(state.values.currentLocation || '');
    const locBind = { value: loc, onChange: (v) => { if (!v) { setLoc(''); return; } state.values.__pendingLocation = v; setDlg('accept'); } };
    return Frame({ n: 1 },
      h(M.Dialog, { open: dlg === 'accept', PaperProps: { style: { borderRadius: 10, maxWidth: 560 } } },
        h(M.DialogTitle, { style: { color: '#d32f2f', fontWeight: 700 } }, 'ATTENTION'),
        h(M.DialogContent, null, 'You can only apply if you are currently not in the destination country. Please confirm your current location. ／ 渡航先の国にいる間は申請できません。現在地を確かめてください（モックの文）。'),
        h(M.DialogActions, null, Btn('Cancel', () => { setDlg(null); setLoc(''); }, 'back'), Btn('Accept', () => setDlg('ack')))),
      h(M.Dialog, { open: dlg === 'ack', maxWidth: 'md', PaperProps: { style: { borderRadius: 8 } } },
        h(M.DialogContent, null, h('div', { style: { color: '#d32f2f', fontWeight: 700, fontSize: 18 } }, '** REMINDER:'),
          h('div', { style: { fontWeight: 600, fontSize: 19, margin: '6px 0' } }, 'Applicants with current location in ' + (state.values.__pendingLocation || '')),
          h('div', { style: { fontSize: 13 } }, 'Please select our corresponding office:', h('br'), '------------------------------------------------------------', h('br'),
            'Royal Thai Embassy, Tokyo (Tokyo, Hokkaido, Tohoku, Kanto, Chubu prefectures)', h('br'),
            'Royal Thai Consulate-General, Osaka (Kansai and Shikoku prefectures)', h('br'),
            'Royal Thai Consulate-General, Fukuoka (Kyushu, Okinawa and Chugoku prefectures)')),
        h(M.DialogActions, null, Btn('Acknowledge', () => { setDlg(null); const v = state.values.__pendingLocation; record('currentLocation', v); setLoc(v); }))),
      Card('Check Your Eligibility',
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 22 } },
          h('div', null, AC(Object.assign({ label: 'Country/Territory of Passport/TD', ph: 'Select your country/territory of Passport/TD', options: countries }, bind('passportCountry'))),
            h('p', { className: 'note' }, 'If the applicant is traveling with a United Nations Laissez-Passer, please select United Nations.')),
          f.passportCountry && AC(Object.assign({ label: 'Current Location', ph: 'Select your current location', options: countries }, locBind)),
          loc && h('div', null, AC(Object.assign({ label: 'Apply at', ph: 'Select your Apply at', options: ['Royal Thai Embassy, Tokyo', 'Royal Thai Consulate-General, Osaka', 'Royal Thai Consulate-General, Fukuoka'] }, bind('applyAt'))),
            h('p', { className: 'note', style: { color: '#d32f2f' } }, 'Where there is no office in your area, please find the one with applicable jurisdiction.')))),
      Card('Purpose of Visit',
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 22 } },
          AC(Object.assign({ label: 'Travel document type', ph: 'Select your travel document type', options: ['Ordinary Passport / Travel Document', 'Diplomatic Passport', 'Official Passport'] }, bind('travelDocumentType'))),
          f.travelDocumentType && AC(Object.assign({ label: 'Visa Type', ph: 'Select Visa Type', options: Object.keys(purposesByVisa) }, bind('visaType'))),
          f.visaType && h('div', null, AC(Object.assign({ label: 'Purpose of Visit', ph: 'Select your purpose of visit', options: purposesByVisa[f.visaType] || [] }, bind('purpose'))),
            h('p', { className: 'note', style: { color: '#d32f2f' } }, 'Applicant must travel within the valid period specified in the e-Visa')),
          f.purpose && h('div', null, AC(Object.assign({ label: 'Number of Entries', ph: 'Select Number of Entries', options: ['Single', 'Multiple'] }, bind('entries'))),
            h('p', { className: 'note' }, 'The difference in fee will not be refunded, if the officer grants a single entry visa instead of the multiple entries visa.')))),
      h('div', { className: 'btns' }, Btn('Back', () => p.go('dashboard'), 'back'), h('div', { className: 'sp' }), Btn('Next', () => { state.business = f.purpose === 'Business visit'; p.go('step2'); })));
  }

  // ===== 画面：ステップ 2（申請者の情報）=====
  function Step2(p) {
    const [f, bind] = useForm('step2', { addressCountry: 'Japan', holdOtherNationality: 'No', isAddressSame: 'Yes' });
    const [, setTick] = useState(0);
    const upload = (k, title, text) => h('div', null, h('div', { style: { fontWeight: 600, marginBottom: 6 } }, title), h('p', { className: 'note', style: { marginBottom: 10 } }, text),
      h('div', { className: 'upl', style: { position: 'relative' } }, h('div', { style: { color: '#1e96f0', fontWeight: 600 } }, 'browse'), h('div', { className: 'note' }, state.files[k] ? '✓ ' + state.files[k] : '(.JPG, .JPEG Limit Size is 3 MB)'),
        // 本物と同じく、ファイルの欄は枠の上に透明で重ねる（押すと選ぶ窓が開く）
        h('input', { type: 'file', accept: '.jpg,.jpeg', style: { position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }, onChange: (e) => {
          const x = e.target.files[0]; state.files[k] = x ? x.name : ''; if (state.fileUrls[k]) URL.revokeObjectURL(state.fileUrls[k]); state.fileUrls[k] = x ? URL.createObjectURL(x) : null; setTick((t) => t + 1); record(k, x ? x.name + '（' + x.size + ' バイト）' : '');
          if (x && k === 'passportBioPage') toast('#ff9800', 'Biodata Page of travel document — We are unable to retrieve data from the MRZ. Please enter your travel document\'s biographic information manually.');
          if (x && k === 'photo') toast('#43a047', '✓ The photograph quality meets the ICAO standard');
        } })));
    const st = bind('state');
    const stateBind = { value: f.state, onChange: (v) => { st.onChange(v); bind('city').onChange(''); } };
    return Frame({ n: 2 },
      Card(null, h('div', { className: 'grid' },
        upload('passportBioPage', 'Upload Biodata Page of Passport', 'Please upload the biodata page of your travel document. After the upload, your biographic information will be read automatically.'),
        upload('photo', 'Upload Photograph', 'Please upload appropriate photograph taken within six month.'))),
      Card('Personal Information', h('p', { className: 'note', style: { marginTop: -6, marginBottom: 16 } }, 'Please provide all responses in English. Required fields are indicated by an asterisk.'),
        h('div', { className: 'grid' },
          AC(Object.assign({ label: 'Title', ph: 'Select your title', options: ['Mr', 'Mrs'] }, bind('title'))),
          AC(Object.assign({ label: 'Sex', ph: 'Select your sex', options: ['Male', 'Female', 'Others'] }, bind('sex'))),
          TXT(Object.assign({ id: 'firstName', name: 'firstName', label: 'First name', req: true, ph: 'Enter your first name' }, bind('firstName'))),
          TXT(Object.assign({ id: 'middleName', name: 'middleName', label: 'Middle name (If applicable)', ph: 'Enter your middle name' }, bind('middleName'))),
          TXT(Object.assign({ id: 'lastName', name: 'lastName', label: 'Family name', req: true, ph: 'Enter your family name' }, bind('lastName'))),
          PHONE(Object.assign({ label: 'Contact No.', req: true, cc: '81', ph: 'Enter your contact no.' }, bind('contactNo'))),
          TXT(Object.assign({ id: 'email', name: 'email', label: 'E-mail', req: true, ph: 'Enter your e-mail' }, bind('email'))),
          h('div'),
          state.business && TXT(Object.assign({ id: 'travelPurposeNameOfCompany', label: 'Name of Company/Organization in Thailand', req: true, ph: 'Enter name of company/organization' }, bind('travelPurposeNameOfCompany'))),
          state.business && TXT(Object.assign({ id: 'travelPurposeAddress', label: 'Address', req: true, ph: 'Enter address' }, bind('travelPurposeAddress'))),
          AC(Object.assign({ label: 'Nationality', ph: 'Select your nationality', options: countries }, bind('nationality'))),
          AC(Object.assign({ label: 'Nationality at birth', ph: 'Select your nationality at birth', options: countries }, bind('nationalityAtBirth'))),
          AC(Object.assign({ label: 'Place of birth', ph: 'Select your place of birth', options: countries }, bind('placeOfBirth'))),
          TXT(Object.assign({ id: 'cityOfBirth', name: 'cityOfBirth', label: 'City of birth', req: true, ph: 'Enter your city of birth' }, bind('cityOfBirth'))),
          h('div', { className: 'full grid3' },
            SEL(Object.assign({ label: 'Date of Birth (Year)', ph: 'Year', options: range(1920, 2026).reverse() }, bind('birthYear'))),
            SEL(Object.assign({ label: 'Month', req: false, ph: 'Month', options: months }, bind('birthMonth'))),
            SEL(Object.assign({ label: 'Day', req: false, ph: 'Day', options: range(1, 31) }, bind('birthDay')))),
          AC(Object.assign({ label: 'Marital status', ph: 'Select your marital status', options: ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'] }, bind('maritalStatus'))))),
      Card('Travel Document', h('div', { className: 'grid' },
        AC(Object.assign({ label: 'Type of Travel Document', ph: 'Select your type of travel document', options: ['PASSPORT', 'TRAVEL DOCUMENT'] }, bind('travelDocumentKind'))),
        TXT(Object.assign({ id: 'travelDocumentNo', name: 'travelDocumentNo', label: 'Travel Document No.', req: true, ph: 'Enter your travel document no.' }, bind('travelDocumentNo'))),
        TXT(Object.assign({ id: 'travelDocumentIssuedPlace', name: 'travelDocumentIssuedPlace', label: 'Place of issue', req: true, ph: 'Enter your place of issue' }, bind('travelDocumentIssuedPlace'))),
        h('div'),
        DATE(Object.assign({ label: 'Date of issue', name: 'travelDocumentIssuedDate' }, bind('travelDocumentIssuedDate'))),
        DATE(Object.assign({ label: 'Date of expiry', name: 'travelDocumentExpiryDate' }, bind('travelDocumentExpiryDate'))),
        h('div', { className: 'full' }, Radios(Object.assign({ q: 'Do you hold any other nationality than the one indicated ?', name: 'holdOtherNationality', options: ['Yes', 'No'] }, bind('holdOtherNationality')))))),
      Card('Address Information', h('div', { className: 'grid' },
        h('div', { className: 'full' }, TXT(Object.assign({ id: 'currentAddress', name: 'currentAddress', label: 'Home address', req: true, ph: 'Enter your home address' }, bind('currentAddress')))),
        AC(Object.assign({ label: 'Country / Territory', ph: 'Select your country', options: countries }, bind('addressCountry'))), h('div'),
        AC(Object.assign({ label: 'States / City', ph: 'Select your States / City', options: Object.keys(citiesByState) }, stateBind)),
        AC(Object.assign({ label: 'City', ph: 'Select your city', options: citiesByState[f.state] || [], disabled: !f.state }, bind('city'))),
        h('div', { className: 'full' }, Radios(Object.assign({ q: 'Is your permanent address same as your current address?', name: 'isAddressSame', options: ['Yes', 'No'] }, bind('isAddressSame')))))),
      Card('Employment Detail', h('div', { className: 'grid' },
        AC(Object.assign({ label: 'Occupation', ph: 'Select your occupation', options: ['Employee', 'Self-employed', 'Student', 'Retired'] }, bind('occupation'))),
        TXT(Object.assign({ id: 'instituteName', name: 'instituteName', label: 'Company/Institute', req: true, ph: 'Enter your company/institute' }, bind('instituteName'))),
        AC(Object.assign({ label: 'Annual Income', ph: 'Select your annual income', options: ['0 - 20,000 US$', '20,001 - 40,000 US$', '40,001 - 60,000 US$', '60,001 US$ and over'] }, bind('annualIncome'))))),
      h('div', { className: 'btns' }, Btn('Back', () => p.go('step1'), 'back'), h('div', { className: 'sp' }), Btn('Save', saved, 'save'), Btn('Next', () => p.go('step3'))));
  }

  // ===== 画面：ステップ 3（旅行の情報）=====
  function parseDate(s) { const m = /^(\d\d) (\w{3}) (\d{4})$/.exec(s || ''); return m ? new Date(+m[3], MON.indexOf(m[2]), +m[1]) : null; }
  function Step3(p) {
    const [f, bind] = useForm('step3', { visitedThailand: 'No', appliedVisa: 'No', tourGroup: 'No', accommodationType: 'Hotel', additionalAccommodation: 'No' });
    const a = parseDate(f.arrivalDateTime), d = parseDate(f.departureDateTime);
    const days = a && d ? Math.round((d - a) / 86400000) + 1 : null;
    const chain = (k, kids) => { const b = bind(k); return { value: f[k], onChange: (v) => { b.onChange(v); kids.forEach((c) => bind(c).onChange('')); } }; };
    const tile = (id, v) => h('label', { className: 'tile' + (f.portType === v ? ' sel' : '') }, h('input', { type: 'radio', id, name: 'portType', checked: f.portType === v, onChange: () => chain('portType', ['arrivalPort']).onChange(v) }), h('b', null, v), h('div', { style: { fontSize: 20 } }, { AIR: '✈', LAND: '🚗', SEA: '⚓' }[v]));
    return Frame({ n: 3 },
      Card('Travel Information',
        h('p', { style: { marginTop: 0 } }, 'Applicant should not apply for visa more than 3 months before the date of intended arrival.'),
        h('div', { className: 'grid' },
          DATE(Object.assign({ label: 'Intended Date of Arrival', name: 'arrivalDateTime' }, bind('arrivalDateTime'))),
          DATE(Object.assign({ label: 'Intended Date of Departure', name: 'departureDateTime' }, bind('departureDateTime'))),
          days != null && h('div', { className: 'full' }, 'Duration of stay: ' + days + ' day(s)'),
          h('div', { className: 'full' }, AC(Object.assign({ label: 'Last Port of Embarkation (Country / Territory)', ph: 'Select your Country / Territory', options: countries }, bind('lastPortCountry'))))),
        h('div', { style: { marginTop: 20 } }, 'Port of Arrival', h('span', { style: { color: '#d32f2f' } }, '*')),
        h('div', { className: 'tiles' }, tile('port-1', 'AIR'), tile('port-2', 'LAND'), tile('port-3', 'SEA')),
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 22 } },
          // 港の一覧は最初から AIR の物を出す。作った後で選択肢が変わると、拡張の muiSelect が古い React の木（作ったときの選択肢）を読んで選べない（2026-12-03 実測）
          SEL(Object.assign({ label: 'First Arrival Port in Thailand (City)', ph: 'Select your First Arrival Port in Thailand', options: portsByType[f.portType || 'AIR'] }, bind('arrivalPort'))),
          SEL(Object.assign({ label: 'Mode of transport', ph: 'Select Mode of transport', options: ['Charter (Private)', 'Schedule (Commercial)'] }, bind('modeOfTransport'))),
          TXT(Object.assign({ id: 'portOfArrivalDetail', label: 'Flight No.', req: true, ph: 'Enter your flight no.' }, bind('portOfArrivalDetail')))),
        Radios(Object.assign({ q: 'Have you ever visited Thailand ?', name: 'visitedThailand', options: ['Yes', 'No'] }, bind('visitedThailand'))),
        Radios(Object.assign({ q: 'Have you ever applied for Thai visa ?', name: 'appliedVisa', options: ['Yes', 'No'] }, bind('appliedVisa'))),
        Radios(Object.assign({ q: 'Are you travelling as part of a tour group ?', name: 'tourGroup', options: ['Yes', 'No'] }, bind('tourGroup')))),
      Card('Accommodation in Thailand',
        Radios(Object.assign({ q: 'Accommodation Type', name: 'accommodationType', options: ['Hotel', 'Private Property', 'Own Property'] }, bind('accommodationType'))),
        h('div', { className: 'grid', style: { marginTop: 12 } },
          TXT(Object.assign({ id: 'placeOfStayName', label: 'Accommodation Name', req: true, ph: 'Enter your accommodation name' }, bind('placeOfStayName'))),
          TXT(Object.assign({ id: 'placeOfStayAddress', label: 'Street Address', req: true, ph: 'Enter your street address' }, bind('placeOfStayAddress'))),
          SEL(Object.assign({ label: 'City', ph: 'Select your city', options: Object.keys(districts) }, chain('stayCity', ['stayDistrict', 'staySubdistrict', 'stayPostalCode']))),
          f.stayCity ? SEL(Object.assign({ label: 'District', ph: 'Select your district', options: districts[f.stayCity] || [] }, chain('stayDistrict', ['staySubdistrict', 'stayPostalCode']))) : h('div'),
          f.stayDistrict ? SEL(Object.assign({ label: 'Subdistrict', ph: 'Select your subdistrict', options: subdistricts[f.stayDistrict] || [] }, chain('staySubdistrict', ['stayPostalCode']))) : h('div'),
          f.staySubdistrict ? SEL(Object.assign({ label: 'Postal Code', ph: 'Select your postal code', options: postals[f.staySubdistrict] || [] }, bind('stayPostalCode'))) : h('div'),
          PHONE(Object.assign({ label: 'Contact No.', cc: '66', ph: '1 (702) 123-4567' }, bind('stayContactNo'))),
          TXT({ id: 'durationOfStay', label: 'Duration of stay (Days)', req: true, value: days != null ? String(days) : '', onChange: () => {} }),
          h('div', { className: 'full' }, Radios(Object.assign({ q: 'Additional accommodation in Thailand', name: 'additionalAccommodation', options: ['Yes', 'No'] }, bind('additionalAccommodation')))))),
      h('div', { className: 'btns' }, Btn('Back', () => p.go('step2'), 'back'), h('div', { className: 'sp' }), Btn('Save', saved, 'save'), Btn('Next', () => p.go('step4'))));
  }

  // ===== 画面：ステップ 4（添付書類）→ 確認（PREVIEW）→ 申告 → 作成 =====
  function Step4(p) {
    const [dlg, setDlg] = useState(null); // 'preview' → 'declare' → 'created'
    const [hl, setHl] = useState(false);
    // 2026-12-08 目のボタン：本物（index-5NpRIQAM.js）と同じ動き。ファイルがあるときだけ出し、押すと「Supporting Documents Preview」を開く。
    //   pdf は iframe（高さ 500）、jpg・jpeg・png は img。中身が取れないときは「Cannot preview this document」。本物はサーバーから取り直すが、モックは選んだファイルをそのまま見せる
    const [pv, setPv] = useState(null);
    const openPv = (k) => { const url = state.fileUrls[k]; const ext = (state.files[k] || '').split('.').pop().toLowerCase(); if (!url) { toast('#d32f2f', 'Cannot preview this document'); return; } setPv({ url, ext }); };
    const v = state.values;
    const row = (k, val, mark) => h('tr', { key: k }, h('td', null, h('span', { className: mark && hl ? 'hl' : '' }, k + ':')), h('td', null, h('span', { className: mark && hl ? 'hl' : '' }, val || '-')));
    const dob = [v.birthDay, (v.birthMonth || '').slice(0, 3), v.birthYear].filter(Boolean).join(' ');
    const fileRow = (n, title, k) => h('div', { className: 'card', style: { padding: '14px 14px', marginBottom: 12 } }, h('div', { style: { marginBottom: 8 } }, n + '. ' + title, h('span', { style: { color: '#d32f2f' } }, '*')),
      h('div', { style: { display: 'flex', gap: 8 } }, h('div', { style: { flex: 1, background: '#e8eef6', borderRadius: 4, padding: '12px 10px', color: '#555' } }, state.files[k] || ''), state.files[k] ? h(M.Button, { variant: 'outlined', size: 'small', onClick: () => openPv(k), title: 'Preview', sx: { minWidth: 44, height: 46, borderColor: '#e0e0e0', color: '#555' } }, svg(ic.eye)) : null));
    return Frame({ n: 4 },
      h('div', { style: { display: 'flex', alignItems: 'baseline' } }, h('div', { style: { fontSize: 19, fontWeight: 600, flex: 1, marginBottom: 14 } }, 'Support Document'), h('span', { className: 'note' }, '(.JPG .JPEG .PDF file, Limit Size is 3 MB)')),
      fileRow(1, 'Biodata page of Passport or Travel Document', 'passportBioPage'),
      fileRow(2, 'Photograph (taken within the last six months)', 'photo'),
      h('div', { className: 'btns' }, Btn('Back', () => p.go('step3'), 'back'), h('div', { className: 'sp' }), Btn('Save', saved, 'save'), Btn('Done', () => setDlg('preview'))),
      h(M.Dialog, { open: !!pv, onClose: () => setPv(null), maxWidth: 'md', fullWidth: true },
        h(M.DialogTitle, { style: { fontWeight: 700 } }, 'Supporting Documents Preview'),
        h(M.DialogContent, { style: { textAlign: 'center', padding: 16, overflowX: 'hidden' } },
          pv && pv.ext === 'pdf' ? h('iframe', { src: pv.url, title: 'Document preview', style: { height: 500, width: '100%', border: 'none' } }) : null,
          pv && ['jpg', 'jpeg', 'png'].includes(pv.ext) ? h('img', { src: pv.url, alt: 'Document preview', style: { maxWidth: '100%', height: 'auto' } }) : null),
        h(M.DialogActions, { style: { padding: '0 24px 16px' } }, h(M.Button, { variant: 'contained', onClick: () => setPv(null), sx: { textTransform: 'none', fontWeight: 600 } }, 'Close'))),
      // 確認（PREVIEW）：Confirm の 1 回目は名前と旅券番号を目立たせる。2 回目で申告の窓を開く（本物の動き）
      h(M.Dialog, { open: dlg === 'preview', maxWidth: 'md', fullWidth: true, PaperProps: { style: { border: '2px solid #d32f2f', borderRadius: 8 } } },
        h('div', { style: { background: 'linear-gradient(90deg,#b71c1c,#d32f2f)', color: '#fff', fontWeight: 700, fontSize: 24, textAlign: 'center', padding: '14px 20px', lineHeight: 1.4 } },
          'PREVIEW — Please ensure that the name & passport number provided have exactly match the name & passport number shown in your passport.'),
        h(M.DialogContent, { style: { padding: '20px 60px' } }, h('div', { style: { fontFamily: 'Georgia,serif', fontWeight: 700, fontSize: 18, color: '#0d2b55', borderBottom: '2px solid #0d2b55', paddingBottom: 6, marginBottom: 10 } }, 'APPLICANT DATA'),
          h('table', { className: 'pv', style: { width: '100%' } }, h('tbody', null,
            row('First name', v.firstName, 1), row('Middle name', v.middleName, 1), row('Family name', v.lastName, 1), row('Sex', v.sex), row('Date of birth', dob),
            row('Nationality', v.nationality), row('Passport / TD', v.passportCountry), row('Passport / TD number', v.travelDocumentNo, 1), row('Visa type', v.visaType), row('Purpose of Visit', v.purpose)))),
        h(M.DialogActions, { style: { padding: '0 16px 14px' } },
          h(M.Button, { variant: 'outlined', color: 'error', onClick: () => { setDlg(null); setHl(false); p.go('step2'); }, sx: { minWidth: 120, height: 44, textTransform: 'none' } }, 'Edit'),
          h(M.Button, { variant: 'contained', onClick: () => { if (!hl) setHl(true); else setDlg('declare'); }, sx: { minWidth: 160, height: 44, textTransform: 'none', fontWeight: 600, background: '#2e7d32', '&:hover': { background: '#1b5e20' } } }, 'Confirm'))),
      h(M.Dialog, { open: dlg === 'declare', maxWidth: 'md', fullWidth: true },
        h(M.DialogTitle, null, 'Confirm your application'),
        h(M.DialogContent, null,
          h('div', { style: { display: 'flex', gap: 16 } }, h('div', { style: { width: 150, height: 200, border: '1px solid #ddd', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: 12 } }, 'PHOTO'),
            h('table', { style: { flex: 1, fontSize: 15 } }, h('tbody', null, [['Reference No.', 'MOCK000001'], ['Apply at', v.applyAt], ['First name', v.firstName], ['Middle name', v.middleName], ['Family name', v.lastName], ['Nationality', v.nationality], ['Passport / TD', v.passportCountry], ['Passport / TD Number', v.travelDocumentNo], ['Sex', v.sex], ['Date of birth', dob], ['Date of issue', v.travelDocumentIssuedDate], ['Date of expiry', v.travelDocumentExpiryDate], ['Place of issue', v.travelDocumentIssuedPlace], ['Place of birth', v.placeOfBirth], ['Visa Type', v.visaType], ['Marital status', v.maritalStatus]]
              .map(([k, x]) => h('tr', { key: k }, h('td', { style: { fontWeight: 600, padding: '3px 0', width: '45%' } }, k + ':'), h('td', null, x || '-')))))),
          h('h3', { style: { fontWeight: 500 } }, 'Declaration'),
          h('p', { style: { fontSize: 13 } }, 'I have read and understood the questions in this application and ensure that ', h('span', { style: { color: '#e53935' } }, 'my answers and all supporting documents are true and correct.'),
            ' False or misleading information may result in refusal. ', h('span', { style: { color: '#e53935' } }, 'Fees cannot be refunded in any circumstance.'), ' ／ 申告（モックの文）：答えと添付書類が真実で正しいこと、手数料は返金されないことに同意する。'),
          h('p', { style: { fontSize: 13 } }, 'I consent to the collection, use and disclosure of my personal information for the processing of my visa application. ／ 個人情報の利用に同意する（モックの文）。')),
        h(M.DialogActions, null, Btn('Cancel', () => setDlg(null), 'back'), Btn('Accept & Confirm', () => { state.applicationNo = 'MOCK000001'; record('applicationNo', 'MOCK000001'); setDlg('created'); }))),
      h(M.Dialog, { open: dlg === 'created', PaperProps: { style: { borderRadius: 6, padding: '18px 30px' } } },
        h('div', { style: { fontSize: 19, fontWeight: 500, textAlign: 'center', marginBottom: 14 } }, 'Your application has been successfully created.'),
        h('div', { style: { display: 'flex', gap: 12, justifyContent: 'center' } },
          h(M.Button, { variant: 'outlined', sx: { textTransform: 'none', fontWeight: 600 }, onClick: () => { setDlg(null); p.go('dashboard'); } }, 'Apply More'),
          h(M.Button, { variant: 'contained', sx: { textTransform: 'none', fontWeight: 600, background: '#fdd835', color: '#222', '&:hover': { background: '#fbc02d' } }, onClick: () => { setDlg(null); p.go('manage'); } }, 'Submit now'))));
  }

  // ===== 画面：申請の一覧（Submit now の後）=====
  function Manage() {
    const v = state.values;
    return h('div', { className: 'inner' },
      h('div', { style: { fontSize: 19, fontWeight: 600, borderBottom: '3px solid #1e96f0', display: 'inline-block', paddingBottom: 6, margin: '18px 0 26px' } }, 'Manage Visa Application(s)'),
      h('div', { className: 'card', style: { padding: '0 20px' } }, h(M.Tabs, { value: 1 }, ['Incomplete', 'Ready To Submit', 'All Status', 'Download'].map((t) => h(M.Tab, { key: t, label: t, sx: { textTransform: 'none', fontWeight: 600 } })))),
      h('div', { className: 'card', style: { padding: 16 } },
        h('div', { style: { borderLeft: '4px solid #1e96f0', border: '1px solid #ddd', borderRadius: 4, padding: 10, textAlign: 'center', fontSize: 13, marginBottom: 12 } }, 'Applications pending payment will be removed from the system after 14 days.'),
        h('div', { style: { background: '#fde0e0', border: '1px solid #e57373', borderRadius: 4, padding: 10, textAlign: 'center', fontSize: 13, color: '#666', marginBottom: 16 } }, 'After the online payment, the applicant should receive a confirmation email together with an e-receipt within about 15 minutes. ／ 支払いの後、確認のメールと領収書が約 15 分で届く（モックの文。このモックに支払いは無い）。'),
        h('table', { className: 'lst' }, h('thead', null, h('tr', null, ['', 'Reference No', 'Visa Type', 'Full name', 'Date of birth', 'Nationality', 'Payment'].map((t, i) => h('th', { key: i }, t)))),
          h('tbody', null, h('tr', null, h('td', null, h('input', { type: 'checkbox' })), h('td', null, state.applicationNo || 'MOCK000001'), h('td', null, v.visaType), h('td', null, [v.firstName, v.lastName].join(' ')),
            h('td', null, [v.birthDay, (v.birthMonth || '').slice(0, 3), v.birthYear].join(' ')), h('td', null, v.nationality), h('td', null, h(M.Button, { size: 'small', variant: 'outlined', disabled: true }, 'Pay')))))));
  }

  // ===== 全体 =====
  const pages = { signin: SignIn, dashboard: Dashboard, step1: Step1, step2: Step2, step3: Step3, step4: Step4, manage: Manage };
  function App() {
    const [page, setPage] = useState('signin');
    const go = (pg) => { state.page = pg; state.log.push(new Date().toISOString() + ' 画面 ' + pg); window.scrollTo(0, 0); setPage(pg); };
    window.__mockGo = go; // 画面の絵を撮る道具（shots.js）が、画面を直接切り替えるため
    const signed = page !== 'signin';
    return h(M.ThemeProvider, { theme },
      h(Header, { signed }), signed && h(Side, { on: page === 'dashboard' ? 'home' : page === 'manage' ? 'doc' : null }),
      h('div', { className: signed ? 'main' : 'main', style: signed ? null : { marginLeft: 0 } }, h(pages[page], { key: page, go })),
      h(Footer), h(Toasts));
  }
  ReactDOM.createRoot(document.getElementById('root')).render(h(App));
})();
