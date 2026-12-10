// 擬似 API（デモ用）。作成：当方（Claude）2026-12-07。
// 役目：現行の API（auto-visa-process/src/dotnet/Api/AutoVisaProcessApi）の代わりに答える。
// ★本番ではこのファイルを、本物の API に問い合わせる版に差し替える。一覧の画面と拡張は変えない。
//
// 一覧の画面が呼ぶもの（現行の WinForms の一覧と同じ）
//   list()        … GET   /api/visa-requests            → data/visa-requests.json を読む
//   instruct(id)  … PATCH /api/visa-requests/{id}/concurrency（状態を「処理中」に）→ 画面の中だけで変える
//   changeStatus(ids, status) … 同じ PATCH で STS変更（2026-12-07）→ 画面の中だけで変える
// 拡張が呼ぶもの（拡張 → ページ → ここ。受け渡しは window.postMessage の visaApi:'req' / 'res'）
//   GET   /visa-flows/visa-requests/{id} … 一覧の行の flowUrl（data/flows/{id}.json）を読んで返す
//   POST  /image-analysis/captcha        … 固定の答え 'ABCDE'（モックの申請書は空でないかしか見ない。本番は AI が読む）
//   PATCH /visa-requests/{id}            … 結果（applied／error）を受けて一覧の状態を変える。どこにも残さない（デモは登録しない）
'use strict';
window.VisaApi = (() => {
  let rows = [];
  const onChange = [];
  const onLog = [];
  const changed = () => onChange.forEach((f) => f(rows));
  const log = (s) => onLog.forEach((f) => f(s));
  const byId = (id) => rows.find((r) => String(r.visaRequestId) === String(id));

  async function list() {
    const res = await fetch('data/visa-requests.json');
    if (!res.ok) throw new Error('一覧を読めない：' + res.status);
    rows = (await res.json()).items;
    // 2026-12-10 見本のデータの取込日付を今日に寄せる（一覧の取込日付の初期値が「7 日前〜今日」のため。設計書 3.2 A1）。日付の列を同じ日数だけずらす
    const pd = (s) => { const m = /^(\d{4})\/(\d{2})\/(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
    const fd = (d) => d.getFullYear() + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + String(d.getDate()).padStart(2, '0');
    const last = Math.max(...rows.map((x) => (pd(x.importedAt) || 0) - 0));
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const shift = last ? Math.round((today - last) / 86400000) : 0;
    for (const x of rows) for (const k of ['importedAt', 'instructionDate']) { const d = pd(x[k]); if (d) { d.setDate(d.getDate() + shift); x[k] = fd(d); } }
    log('GET /api/visa-requests → ' + rows.length + ' 件');
    return rows;
  }
  function instruct(id, terminal) {
    const r = byId(id);
    const d = new Date();
    r.status = '処理中'; // 2026-12-10 設計書 3.9（2）に合わせて「申請指示」から「処理中」へ
    r.instructionDate = d.getFullYear() + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + String(d.getDate()).padStart(2, '0');
    r.terminal = terminal;
    r.errorMessage = '';
    log('PATCH /api/visa-requests/' + id + '/concurrency → 処理中');
    changed();
  }

  // 2026-12-07 STS変更（現行の WinForms の TaskVisaStatusModify と同じく PATCH /api/visa-requests/{id}/concurrency）。画面の中だけで変える
  function changeStatus(ids, status) {
    for (const id of ids) {
      const r = byId(id); if (!r) continue;
      r.status = status;
      if (status === '未申請') { r.instructionDate = ''; r.terminal = ''; r.errorMessage = ''; }
      log('PATCH /api/visa-requests/' + id + '/concurrency → ' + status + '（STS変更）');
    }
    changed();
  }

  async function answer(method, path, body) {
    let m;
    if (method === 'GET' && (m = path.match(/^\/visa-flows\/visa-requests\/(\d+)$/))) {
      const r = byId(m[1]);
      if (!r || !r.flowUrl) return { status: 404, text: '' };
      const res = await fetch(r.flowUrl);
      return { status: res.status, text: await res.text() };
    }
    if (method === 'POST' && path === '/image-analysis/captcha') return { status: 200, text: JSON.stringify({ analysisResult: 'ABCDE' }) };
    if (method === 'PATCH' && (m = path.match(/^\/visa-requests\/(\d+)$/))) {
      const r = byId(m[1]);
      if (!r) return { status: 404, text: '' };
      if (body.statusId === 'applied') { r.status = '申請済'; r.errorMessage = ''; }
      if (body.statusId === 'error') { r.status = 'エラー'; r.errorMessage = body.errorMessage || ''; }
      if (body.applicationNumber != null) r.applicationNumber = body.applicationNumber;
      changed();
      return { status: 200, text: '{}' };
    }
    return { status: 404, text: '' };
  }

  window.addEventListener('message', async (e) => {
    if (e.source !== window || !e.data || e.data.visaApi !== 'req') return;
    const { reqId, method, path, body } = e.data;
    let res;
    try { res = await answer(method, path, body || {}); } catch (err) { res = { status: 500, text: String(err) }; }
    let note = '';
    if (res.status === 200 && method === 'GET') { try { note = '（手順 ' + JSON.parse(res.text).visaFlowDetails.length + ' 行）'; } catch (x) { note = '（読めない JSON）'; } }
    log(method + ' ' + path + (body ? ' ' + JSON.stringify(body).slice(0, 120) : '') + ' → ' + res.status + note);
    window.postMessage({ visaApi: 'res', reqId, status: res.status, text: res.text }, '*');
  });

  return { list, instruct, changeStatus, onChange: (f) => onChange.push(f), onLog: (f) => onLog.push(f) };
})();
