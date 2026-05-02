/* ==========================================================================
   HVAC 暖通设计工具 — 应用逻辑
   - 站点导航（栈式 + 浏览器后退键）
   - F2 设计说明模板：TXT 加载、字段检测（patterns 数组）、动态表单、参数替换、复制 / 下载
   - F3 专项设计说明：TXT 仅展示 + 复制 + 下载（无表单）
   - F4/F5 暖通详图 / 产品样本：PDF iframe 内嵌浏览
   ========================================================================== */

(function () {
  'use strict';

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  // 导航栈：每帧 { pageKey, label?, item? }
  const state = {
    stack: [{ pageKey: 'root' }],
  };

  // ----- 工具函数 -----

  function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]));
  }

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => t.classList.remove('show'), 2000);
  }

  const LEAF_TYPES = new Set(['txt', 'spec', 'pdf', 'placeholder']);
  function isLeaf(item) {
    return item && LEAF_TYPES.has(item.type);
  }

  // ----- 导航 -----

  function navigate(item) {
    if (item.type === 'menu') {
      state.stack.push({ pageKey: item.target, label: item.label });
    } else if (isLeaf(item)) {
      state.stack.push({ pageKey: '__leaf__', label: item.label, item });
    }
    history.pushState({ stack: cloneStack(state.stack) }, '', '');
    render();
  }

  function back() {
    if (state.stack.length > 1) {
      history.back();
    }
  }

  function cloneStack(stack) {
    return JSON.parse(JSON.stringify(stack));
  }

  window.addEventListener('popstate', (e) => {
    if (e.state && Array.isArray(e.state.stack) && e.state.stack.length > 0) {
      state.stack = e.state.stack;
    } else {
      state.stack = [{ pageKey: 'root' }];
    }
    render();
  });

  // ----- 渲染 -----

  function render() {
    renderBreadcrumb();
    const cur = state.stack[state.stack.length - 1];
    const content = $('#content');

    if (cur.pageKey === '__leaf__') {
      const item = cur.item;
      if (item.type === 'txt') {
        renderTxt(item, content);
      } else if (item.type === 'spec') {
        renderSpec(item, content);
      } else if (item.type === 'pdf') {
        renderPdf(item, content);
      } else if (item.type === 'placeholder') {
        renderPlaceholder(item, content);
      }
    } else {
      const page = PAGES[cur.pageKey];
      if (!page) {
        content.innerHTML = `<div class="card"><div class="placeholder"><h3>页面未定义</h3><p>${escapeHtml(cur.pageKey)}</p></div></div>`;
        return;
      }
      renderMenu(page, content);
    }
  }

  function renderBreadcrumb() {
    const bc = $('#breadcrumb');
    const parts = state.stack.map((s, i) => {
      const label = i === 0 ? '首页' : s.label || s.pageKey;
      const isLast = i === state.stack.length - 1;
      return `<span class="crumb${isLast ? ' current' : ''}">${escapeHtml(label)}</span>`;
    });
    bc.innerHTML = parts.join('<span class="sep">/</span>');
    $('#back-btn').disabled = state.stack.length <= 1;
  }

  function renderMenu(page, host) {
    const isHome = state.stack.length === 1;
    const gridCls = isHome ? 'button-grid home' : 'button-grid';
    host.innerHTML = `
      <div class="card">
        <div class="page-title">${escapeHtml(page.title)}</div>
        <div class="${gridCls}">
          ${page.items.map((item, idx) => {
            let tag = '';
            if (item.type === 'txt') tag = '<span class="leaf-tag">TXT</span>';
            else if (item.type === 'spec') tag = '<span class="leaf-tag">专项</span>';
            else if (item.type === 'pdf') tag = '<span class="leaf-tag pdf">PDF</span>';
            return `<button class="btn-nav" data-idx="${idx}">${tag}${escapeHtml(item.label)}</button>`;
          }).join('')}
        </div>
      </div>`;
    host.querySelectorAll('.btn-nav').forEach((btn) => {
      const idx = parseInt(btn.dataset.idx, 10);
      btn.onclick = () => navigate(page.items[idx]);
    });
  }

  function renderPlaceholder(item, host) {
    host.innerHTML = `
      <div class="card">
        <div class="placeholder">
          <div class="icon">📋</div>
          <h3>${escapeHtml(item.label)}</h3>
          <p>${escapeHtml(item.message || '此模块内容待补充')}</p>
        </div>
      </div>`;
  }

  // ==========================================================================
  // F2 — 设计说明模板：TXT 流程（检测 → 表单 → 替换 → 输出）
  // ==========================================================================

  async function renderTxt(item, host) {
    host.innerHTML = `
      <div class="card">
        <div class="page-title">${escapeHtml(item.label)}</div>
        <div id="txt-body" class="loading">⏳ 加载中…</div>
      </div>`;

    const url = FILES_BASE + item.file;
    let raw;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      raw = await res.text();
    } catch (err) {
      $('#txt-body').outerHTML = renderMissingFile(item.file, 'TXT');
      return;
    }

    const detection = detectFields(raw);
    renderTxtForm(item, raw, detection);
  }

  /**
   * 字段检测 — 按 patterns 数组顺序试匹配，首个命中者胜出
   * 返回 { [key]: { present, value, matchedPattern } }
   */
  function detectFields(text) {
    const result = {};
    for (const f of FIELDS) {
      let hit = null;
      for (const pattern of f.patterns) {
        const m = text.match(pattern);
        if (m) {
          hit = { value: m[2], matchedPattern: pattern };
          break;
        }
      }
      if (hit) {
        result[f.key] = { present: true, value: hit.value, matchedPattern: hit.matchedPattern };
      } else {
        result[f.key] = { present: false, value: '', matchedPattern: null };
      }
    }
    return result;
  }

  function renderTxtForm(item, raw, detection) {
    // 只显示模板中实际检测到的字段（避免对地下车库这类文件硬塞「地上层数」等空字段）
    const visibleFields = FIELDS.filter((f) => detection[f.key].present);

    // 极端情况：模板未识别到任何字段 — 直接展示原文 + 复制/下载
    if (visibleFields.length === 0) {
      $('#txt-body').className = '';
      $('#txt-body').innerHTML = `
        <div class="placeholder" style="padding:24px;text-align:left;">
          <p>⚠️ 此模板未识别到任何可编辑字段。可直接复制或下载原文。</p>
        </div>
        <div class="result-toolbar">
          <h3 style="font-size:15px;font-weight:600;color:var(--text-muted);">原文</h3>
          <div class="group">
            <button class="btn btn-secondary" id="copy-btn">复制全文</button>
            <button class="btn btn-primary" id="download-btn">下载 TXT</button>
          </div>
        </div>
        <pre class="result">${escapeHtml(raw)}</pre>
      `;
      wireCopyDownload(raw, `设计说明-${item.label}.txt`);
      return;
    }

    const formHtml = `
      <div class="form-section">
        <h3 class="form-heading">请输入项目参数
          <span style="font-size:12px;font-weight:400;color:var(--text-muted);margin-left:8px;">（共 ${visibleFields.length} 项，全部必填）</span>
        </h3>
        <div class="form-grid">
          ${visibleFields.map((f) => {
            const det = detection[f.key];
            return `
              <div class="field">
                <label class="field-label">
                  ${escapeHtml(f.label)}
                  <span class="unit">（${escapeHtml(f.unit)}）</span>
                </label>
                <input class="input" type="text" data-key="${f.key}"
                       value=""
                       placeholder="模板示例：${escapeHtml(det.value)}${escapeHtml(f.unit)}">
              </div>`;
          }).join('')}
        </div>
        <div class="actions">
          <button class="btn btn-primary" id="generate-btn">生成设计说明</button>
          <button class="btn btn-secondary" id="reset-btn">重置</button>
        </div>
        <div id="result-host"></div>
      </div>
    `;

    $('#txt-body').className = '';
    $('#txt-body').innerHTML = formHtml;

    // 用户输入时清除报错状态
    $$('#txt-body input[data-key]').forEach((inp) => {
      inp.addEventListener('input', () => inp.classList.remove('input-error'));
    });

    $('#generate-btn').onclick = () => {
      const inputs = $$('#txt-body input[data-key]');
      const userValues = {};
      const emptyKeys = [];
      inputs.forEach((inp) => {
        const v = inp.value.trim();
        userValues[inp.dataset.key] = v;
        if (!v) emptyKeys.push(inp.dataset.key);
      });

      // 校验：任一字段为空则阻止生成
      if (emptyKeys.length > 0) {
        inputs.forEach((inp) => {
          if (!inp.value.trim()) inp.classList.add('input-error');
        });
        const labels = emptyKeys
          .map((k) => FIELDS.find((f) => f.key === k)?.label)
          .filter(Boolean)
          .join('、');
        toast(`请填写所有参数（缺：${labels}）`);
        // 滚动到第一个空字段
        const first = Array.from(inputs).find((inp) => !inp.value.trim());
        if (first) first.focus();
        return;
      }

      // 用每个字段命中的 pattern 做首处替换（无 /g flag）
      let updated = raw;
      for (const f of FIELDS) {
        const v = userValues[f.key];
        if (!v) continue;
        const det = detection[f.key];
        if (!det.matchedPattern) continue;
        updated = updated.replace(det.matchedPattern, (full, p1, num, p3) => `${p1}${v}${p3}`);
      }
      const downloadName = `设计说明-${item.label}.txt`;
      showResult(updated, downloadName);
    };

    $('#reset-btn').onclick = () => {
      // 清空所有输入框 + 清除报错状态
      $$('#txt-body input[data-key]').forEach((inp) => {
        inp.value = '';
        inp.classList.remove('input-error');
      });
      const host = $('#result-host');
      if (host) host.innerHTML = '';
      toast('已重置');
    };
  }

  function showResult(text, filename) {
    const host = $('#result-host');
    host.innerHTML = `
      <div class="result-section">
        <div class="result-toolbar">
          <h3>生成结果</h3>
          <div class="group">
            <button class="btn btn-secondary" id="copy-btn">复制全文</button>
            <button class="btn btn-primary" id="download-btn">下载 TXT</button>
          </div>
        </div>
        <pre class="result">${escapeHtml(text)}</pre>
      </div>`;

    wireCopyDownload(text, filename);

    host.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ==========================================================================
  // F3 — 专项设计说明：仅展示 + 复制 + 下载（无字段检测、无表单）
  // ==========================================================================

  async function renderSpec(item, host) {
    host.innerHTML = `
      <div class="card">
        <div class="page-title">${escapeHtml(item.label)}</div>
        <div id="spec-body" class="loading">⏳ 加载中…</div>
      </div>`;

    const url = FILES_BASE + item.file;
    let raw;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      raw = await res.text();
    } catch (err) {
      $('#spec-body').outerHTML = renderMissingFile(item.file, 'TXT');
      return;
    }

    const downloadName = `${item.label}.txt`;
    $('#spec-body').className = '';
    $('#spec-body').innerHTML = `
      <div class="result-toolbar">
        <h3 style="font-size:15px;font-weight:600;color:var(--text-muted);">专项说明全文</h3>
        <div class="group">
          <button class="btn btn-secondary" id="copy-btn">复制全文</button>
          <button class="btn btn-primary" id="download-btn">下载 TXT</button>
        </div>
      </div>
      <pre class="result">${escapeHtml(raw)}</pre>
    `;

    wireCopyDownload(raw, downloadName);
  }

  // 共享：复制 / 下载按钮的事件绑定
  function wireCopyDownload(text, filename) {
    const copyBtn = $('#copy-btn');
    const dlBtn = $('#download-btn');
    if (!copyBtn || !dlBtn) return;

    copyBtn.onclick = async () => {
      try {
        await navigator.clipboard.writeText(text);
        toast('已复制到剪贴板');
      } catch (e) {
        // 降级方案
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          toast('已复制到剪贴板');
        } catch (e2) {
          toast('复制失败，请手动选择文本');
        }
        document.body.removeChild(ta);
      }
    };

    dlBtn.onclick = () => {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast('已下载 ' + filename);
    };
  }

  // ==========================================================================
  // F4 / F5 — PDF 内嵌浏览
  // ==========================================================================

  function renderPdf(item, host) {
    const url = FILES_BASE + item.file;
    host.innerHTML = `
      <div class="card">
        <div class="page-title">${escapeHtml(item.label)}</div>
        <div id="pdf-body" class="loading">⏳ 检查文件…</div>
      </div>`;

    fetch(url, { method: 'HEAD' })
      .then((res) => {
        if (res.ok) {
          $('#pdf-body').className = '';
          $('#pdf-body').innerHTML = `<iframe class="pdf-frame" src="${encodeURI(url)}" title="${escapeHtml(item.label)}"></iframe>`;
        } else {
          $('#pdf-body').outerHTML = renderMissingFile(item.file, 'PDF');
        }
      })
      .catch(() => {
        $('#pdf-body').outerHTML = renderMissingFile(item.file, 'PDF');
      });
  }

  function renderMissingFile(filename, kind) {
    return `
      <div class="placeholder">
        <div class="icon">${kind === 'PDF' ? '📄' : '📝'}</div>
        <h3>${escapeHtml(filename)} 待上传</h3>
        <p>请将文件放到 <code>${escapeHtml(FILES_BASE)}</code> 目录下。</p>
      </div>`;
  }

  // ----- 启动 -----

  function checkFileProtocol() {
    if (location.protocol === 'file:') {
      $('#banner-host').innerHTML = `
        <div class="banner">
          ⚠️ 检测到通过 <code>file://</code> 直接打开。浏览器会阻止 fetch 加载本地文件，导致 TXT / PDF 无法读取。<br>
          <strong>请在项目根目录运行本地服务器</strong>：<code>python3 -m http.server 8000</code>，
          然后访问 <code>http://localhost:8000/</code>
        </div>`;
    }
  }

  function init() {
    checkFileProtocol();
    $('#back-btn').addEventListener('click', back);

    history.replaceState({ stack: cloneStack(state.stack) }, '', '');
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
