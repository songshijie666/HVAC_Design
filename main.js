/* ============================================================
 * main.js  —  HVAC 暖通设计工具 应用主逻辑
 * ------------------------------------------------------------
 * 模块组成：
 *   - 路由：基于 SITE_MAP 的路径数组 + history.pushState / popstate
 *   - 渲染：renderHome / renderMenu / renderTemplate / renderText / renderPdf
 *   - 业务：fetchText / detectFields / generateOutput / 校验 / 复制 / 下载
 *   - 通用：toast、TXT 缓存
 * ============================================================ */
'use strict';

(function () {

  /* ===== 0. 取配置 ===== */
  const { CONTACT_INFO, FIELD_PATTERNS, ASSET_BASE, SITE_MAP } = window.HVAC_CONFIG;

  /* ===== 1. DOM 引用 ===== */
  const $view       = document.getElementById('view');
  const $navBar     = document.getElementById('nav-bar');
  const $btnBack    = document.getElementById('btn-back');
  const $breadcrumb = document.getElementById('breadcrumb');
  const $contactBox = document.getElementById('contact-box');
  const $toast      = document.getElementById('toast');

  /* ===== 2. 应用状态 ===== */
  // 当前路径用「节点 id」数组表示，例如 ['tpl','tpl-residence','tpl-villa']
  // 空数组 = 首页
  let currentPath = [];
  // TXT 内容缓存，避免重复 fetch
  const textCache = new Map();

  /* ===== 3. 工具函数 ===== */

  /** 在 SITE_MAP 中按 path 数组查找节点。空数组返回根。 */
  function getNode(path) {
    let node = SITE_MAP;
    for (const id of path) {
      if (!node.children) return null;
      const next = node.children.find(c => c.id === id);
      if (!next) return null;
      node = next;
    }
    return node;
  }

  /** 取节点的中文名链路（用于面包屑） */
  function getCrumbs(path) {
    const crumbs = [{ id: 'home', name: '首页', path: [] }];
    let node = SITE_MAP;
    const acc = [];
    for (const id of path) {
      if (!node.children) break;
      node = node.children.find(c => c.id === id);
      if (!node) break;
      acc.push(id);
      crumbs.push({ id: node.id, name: node.name, path: [...acc] });
    }
    return crumbs;
  }

  /** 拼接资源 URL —— fetch 内置 URL 编码，无需手动处理中文 */
  function assetUrl(file) {
    return ASSET_BASE + file;
  }

  /** Toast：右下角自动消失 */
  let toastTimer = null;
  function toast(msg, type = '') {
    $toast.textContent = msg;
    $toast.className = 'toast show' + (type ? ' toast-' + type : '');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      $toast.classList.remove('show');
    }, 2200);
  }

  /** 简易 HTML escape，避免 TXT 内容里的 <、& 等被解释 */
  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /** 取得 TXT 文本（带缓存）；404 / 网络错误统一抛错 */
  async function fetchText(file) {
    if (textCache.has(file)) return textCache.get(file);
    const url = assetUrl(file);
    let resp;
    try {
      resp = await fetch(url, { cache: 'no-cache' });
    } catch (e) {
      throw new Error('NETWORK');
    }
    if (!resp.ok) throw new Error('NOT_FOUND');
    const text = await resp.text();
    textCache.set(file, text);
    return text;
  }

  /** 触发文件下载：filename + 文本内容 */
  function downloadText(filename, text) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  /** 复制：优先 Clipboard API，失败降级 execCommand */
  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) { /* 继续降级 */ }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  /* ===== 4. 字段检测 / 替换（v1.2 patterns 数组方案） ===== */

  /**
   * 对 text 执行字段检测
   * @returns 字段数组：{ key, label, unit, detected, sample, matchedPattern? }
   */
  function detectFields(text) {
    return FIELD_PATTERNS.map(spec => {
      const out = {
        key: spec.key,
        label: spec.label,
        unit: spec.unit,
        detected: false,
        sample: '',
        matchedPattern: null
      };
      for (const pat of spec.patterns) {
        const m = text.match(pat);   // 无 /g flag，匹配首处
        if (m) {
          out.detected = true;
          out.sample = m[2];
          out.matchedPattern = pat;
          break;
        }
      }
      return out;
    });
  }

  /**
   * 用用户输入替换文本中的字段数值
   * @param {string} text 原模板
   * @param {Array}  fields  detectFields 的输出，并已附加 value 属性
   * @returns 新文本
   */
  function applyReplacements(text, fields) {
    let result = text;
    for (const f of fields) {
      if (!f.matchedPattern) continue;
      if (f.value == null || f.value === '') continue;
      // 三组捕获 (前缀)(数值)(后缀)；replace 默认替换首处
      result = result.replace(
        f.matchedPattern,
        (_full, p1, _num, p3) => `${p1}${f.value}${p3}`
      );
    }
    return result;
  }

  /* ===== 5. 路由 ===== */

  /** 跳转到指定 path，会更新 history */
  function go(path, replace = false) {
    currentPath = path.slice();
    const url = '#' + currentPath.join('/');
    if (replace) {
      history.replaceState({ path: currentPath }, '', url);
    } else {
      history.pushState({ path: currentPath }, '', url);
    }
    render();
  }

  /** 从 URL hash 读取初始路径 */
  function readPathFromHash() {
    const h = (location.hash || '').replace(/^#/, '');
    if (!h) return [];
    const ids = h.split('/').filter(Boolean);
    // 校验：路径必须真实存在
    const node = getNode(ids);
    return node ? ids : [];
  }

  window.addEventListener('popstate', e => {
    if (e.state && Array.isArray(e.state.path)) {
      currentPath = e.state.path.slice();
    } else {
      currentPath = readPathFromHash();
    }
    render();
  });

  $btnBack.addEventListener('click', () => {
    if (currentPath.length === 0) return;
    // 使用浏览器历史后退，触发 popstate
    history.back();
  });

  /* ===== 6. 渲染：根据当前路径分发到对应渲染器 ===== */
  function render() {
    const node = getNode(currentPath);
    if (!node) {
      // 路径无效 → 回首页
      currentPath = [];
      history.replaceState({ path: [] }, '', '#');
      return render();
    }

    // 导航栏（首页不显示）
    if (currentPath.length === 0) {
      $navBar.hidden = true;
      $contactBox.hidden = false;
    } else {
      $navBar.hidden = false;
      $contactBox.hidden = true;
      renderBreadcrumb();
    }

    // 内容
    if (currentPath.length === 0) {
      renderHome();
    } else if (node.children) {
      renderMenu(node);
    } else {
      // 叶子：根据 type 渲染
      switch (node.type) {
        case 'tpl': renderTemplate(node); break;
        case 'txt': renderText(node);     break;
        case 'pdf': renderPdf(node);      break;
        default:    renderError('未知节点类型：' + node.type);
      }
    }

    // 滚动到顶部
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  /** 渲染面包屑 */
  function renderBreadcrumb() {
    const crumbs = getCrumbs(currentPath);
    const parts = [];
    crumbs.forEach((c, idx) => {
      const isLast = idx === crumbs.length - 1;
      if (isLast) {
        parts.push(`<span class="crumb crumb-current">${esc(c.name)}</span>`);
      } else {
        parts.push(`<span class="crumb" data-path="${c.path.join('/')}">${esc(c.name)}</span>`);
      }
      if (!isLast) parts.push(`<span class="sep">/</span>`);
    });
    $breadcrumb.innerHTML = parts.join('');
    // 绑定点击：跳到对应路径
    $breadcrumb.querySelectorAll('.crumb[data-path]').forEach(el => {
      el.addEventListener('click', () => {
        const p = el.getAttribute('data-path');
        const path = p ? p.split('/').filter(Boolean) : [];
        go(path);
      });
    });
  }

  /* ===== 7. 渲染：首页 ===== */
  function renderHome() {
    const icons = ['📄', '📑', '📐', '📚'];
    const html = `
      <div class="home-hero">
        <h1>HVAC 暖通设计工具</h1>
        <p>设计说明模板 · 专项设计说明 · 暖通详图 · 产品样本</p>
      </div>
      <div class="menu-grid home-cards cols-2">
        ${SITE_MAP.children.map((n, i) => `
          <button class="menu-card" data-id="${n.id}" type="button">
            <span class="ic" aria-hidden="true">${icons[i] || '📁'}</span>
            <span class="name">${esc(n.name)}</span>
          </button>
        `).join('')}
      </div>
    `;
    $view.innerHTML = html;

    $view.querySelectorAll('.menu-card').forEach(card => {
      card.addEventListener('click', () => {
        go([card.getAttribute('data-id')]);
      });
    });

    // 填充联系方式
    $contactBox.querySelector('.contact-name').textContent = CONTACT_INFO.name;
    $contactBox.querySelector('.contact-phone').textContent = CONTACT_INFO.phone;
  }

  /* ===== 8. 渲染：菜单页（一二三级中间节点） ===== */
  function renderMenu(node) {
    const count = node.children.length;
    // 简单栅格规则：≤2 列双；≤4 列双（看起来更舒展）；其余 4 列
    let cols = 4;
    if (count <= 2) cols = 2;
    else if (count <= 4) cols = 2;
    else if (count <= 6) cols = 3;
    else cols = 4;

    const html = `
      <h2 style="margin:0 0 14px;font-size:18px;color:#1F2937;">${esc(node.name)}</h2>
      <div class="menu-grid cols-${cols}">
        ${node.children.map((n, i) => `
          <button class="menu-card" data-id="${n.id}" type="button">
            <span class="num">${String(i + 1).padStart(2, '0')}</span>
            <span class="name">${esc(n.name)}</span>
          </button>
        `).join('')}
      </div>
    `;
    $view.innerHTML = html;

    $view.querySelectorAll('.menu-card').forEach(card => {
      card.addEventListener('click', () => {
        go([...currentPath, card.getAttribute('data-id')]);
      });
    });
  }

  /* ===== 9. 渲染：设计说明模板叶子页 ===== */
  async function renderTemplate(node) {
    $view.innerHTML = `
      <div class="content-page">
        <h2>${esc(node.name)} · 设计说明模板</h2>
        <div class="status-loading">正在加载模板……</div>
      </div>
    `;

    let text;
    try {
      text = await fetchText(node.file);
    } catch (e) {
      $view.innerHTML = `
        <div class="content-page">
          <h2>${esc(node.name)} · 设计说明模板</h2>
          <div class="status-empty">该文件待上传</div>
          <div style="margin-top:10px;color:#9CA3AF;font-size:12px;">期望路径：${esc(assetUrl(node.file))}</div>
        </div>
      `;
      return;
    }

    const fields = detectFields(text);
    const hasAny = fields.some(f => f.detected);

    if (!hasAny) {
      // 无字段：直接展示原文 + 复制/下载
      renderPlainText(node, text, '设计说明-' + node.name + '.txt');
      return;
    }

    // 渲染：表单 + 输出区
    const formHtml = `
      <div class="content-page">
        <h2>${esc(node.name)} · 设计说明模板</h2>

        <div class="form-card">
          <h3>项目参数</h3>
          <div class="form-grid">
            ${fields.filter(f => f.detected).map(f => `
              <div class="form-field">
                <label class="form-label" for="fd-${f.key}">
                  ${esc(f.label)} <span class="unit">（${esc(f.unit)}）</span>
                  <span class="badge required">请输入</span>
                </label>
                <input type="text"
                       id="fd-${f.key}"
                       class="form-input"
                       data-key="${f.key}"
                       placeholder="模板示例：${esc(f.sample)}${esc(f.unit)}"
                       autocomplete="off">
              </div>
            `).join('')}
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" id="btn-reset">重置</button>
            <button type="button" class="btn btn-primary" id="btn-generate">生成设计说明</button>
          </div>
        </div>

        <div class="output-area" id="output-area" hidden>
          <h3>预览（替换后全文）</h3>
          <pre class="text-output" id="output-text"></pre>
          <div class="output-actions">
            <button type="button" class="btn btn-secondary" id="btn-copy">复制全文</button>
            <button type="button" class="btn btn-primary"   id="btn-download">下载 TXT</button>
          </div>
        </div>

        <details style="margin-top:18px;color:#6B7280;font-size:12px;">
          <summary style="cursor:pointer;">查看模板原文</summary>
          <pre class="text-output" style="margin-top:8px;max-height:380px;">${esc(text)}</pre>
        </details>
      </div>
    `;
    $view.innerHTML = formHtml;

    // 输入时清掉红框
    $view.querySelectorAll('.form-input').forEach(inp => {
      inp.addEventListener('input', () => inp.classList.remove('input-error'));
    });

    // 重置：清空所有输入框
    $view.querySelector('#btn-reset').addEventListener('click', () => {
      $view.querySelectorAll('.form-input').forEach(inp => {
        inp.value = '';
        inp.classList.remove('input-error');
      });
      const $out = $view.querySelector('#output-area');
      $out.hidden = true;
    });

    // 生成：校验 → 替换 → 显示
    $view.querySelector('#btn-generate').addEventListener('click', () => {
      const detected = fields.filter(f => f.detected);
      const inputs = detected.map(f => {
        const el = $view.querySelector('#fd-' + f.key);
        return { field: f, el, value: el.value.trim() };
      });
      const empty = inputs.filter(x => !x.value);
      if (empty.length) {
        // 空值：标红 + toast + focus 第一个空
        empty.forEach(x => x.el.classList.add('input-error'));
        toast('请填写所有参数（缺：' + empty.map(x => x.field.label).join('、') + '）', 'error');
        empty[0].el.focus();
        return;
      }
      // 替换
      const fieldsWithVal = inputs.map(x => ({ ...x.field, value: x.value }));
      const result = applyReplacements(text, fieldsWithVal);
      const $out = $view.querySelector('#output-area');
      const $outText = $view.querySelector('#output-text');
      $outText.textContent = result;
      $out.hidden = false;
      // 缓存当前生成结果，便于复制 / 下载
      $out.dataset.text = result;
      toast('设计说明已生成', 'success');
      $out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // 复制
    $view.querySelector('#btn-copy').addEventListener('click', async () => {
      const t = $view.querySelector('#output-area').dataset.text || '';
      const ok = await copyToClipboard(t);
      toast(ok ? '已复制到剪贴板' : '复制失败，请手动复制', ok ? 'success' : 'error');
    });

    // 下载
    $view.querySelector('#btn-download').addEventListener('click', () => {
      const t = $view.querySelector('#output-area').dataset.text || '';
      downloadText('设计说明-' + node.name + '.txt', t);
      toast('文件已开始下载', 'success');
    });
  }

  /* ===== 10. 渲染：纯文本展示（无字段时复用 / 专项设计说明） ===== */
  function renderPlainText(node, text, downloadName) {
    $view.innerHTML = `
      <div class="content-page">
        <h2>${esc(node.name)}</h2>
        <pre class="text-output">${esc(text)}</pre>
        <div class="output-actions">
          <button type="button" class="btn btn-secondary" id="btn-copy">复制全文</button>
          <button type="button" class="btn btn-primary"   id="btn-download">下载 TXT</button>
        </div>
      </div>
    `;
    $view.querySelector('#btn-copy').addEventListener('click', async () => {
      const ok = await copyToClipboard(text);
      toast(ok ? '已复制到剪贴板' : '复制失败，请手动复制', ok ? 'success' : 'error');
    });
    $view.querySelector('#btn-download').addEventListener('click', () => {
      downloadText(downloadName, text);
      toast('文件已开始下载', 'success');
    });
  }

  /* ===== 11. 渲染：专项设计说明叶子 ===== */
  async function renderText(node) {
    $view.innerHTML = `
      <div class="content-page">
        <h2>${esc(node.name)} · 专项设计说明</h2>
        <div class="status-loading">正在加载……</div>
      </div>
    `;
    let text;
    try {
      text = await fetchText(node.file);
    } catch (e) {
      $view.innerHTML = `
        <div class="content-page">
          <h2>${esc(node.name)} · 专项设计说明</h2>
          <div class="status-empty">该文件待上传</div>
          <div style="margin-top:10px;color:#9CA3AF;font-size:12px;">期望路径：${esc(assetUrl(node.file))}</div>
        </div>
      `;
      return;
    }
    renderPlainText(node, text, node.name + '.txt');
  }

  /* ===== 12. 渲染：PDF 叶子（详图 / 产品样本） ===== */
  function renderPdf(node) {
    const url = assetUrl(node.file);
    $view.innerHTML = `
      <div class="content-page">
        <h2>${esc(node.name)}</h2>
        <iframe class="pdf-frame"
                id="pdf-frame"
                src="${esc(url)}"
                title="${esc(node.name)}"></iframe>
        <div class="pdf-actions">
          <a class="btn btn-secondary" href="${esc(url)}" target="_blank" rel="noopener">新窗口打开</a>
          <a class="btn btn-primary"   href="${esc(url)}" download>下载 PDF</a>
        </div>
        <div id="pdf-fallback" hidden style="margin-top:12px;" class="status-empty">
          该文件待上传
        </div>
      </div>
    `;
    // 加载失败检测：用 fetch HEAD 探一下，失败则显示占位
    fetch(url, { method: 'HEAD' }).then(resp => {
      if (!resp.ok) showPdfMissing();
    }).catch(() => {
      // 跨域或网络问题，保留 iframe（浏览器自身会显示错误）
    });

    function showPdfMissing() {
      const $f = document.getElementById('pdf-frame');
      const $m = document.getElementById('pdf-fallback');
      if ($f) $f.style.display = 'none';
      if ($m) $m.hidden = false;
    }
  }

  /* ===== 13. 渲染：错误页 ===== */
  function renderError(msg) {
    $view.innerHTML = `
      <div class="content-page">
        <h2>出错了</h2>
        <div class="status-error">${esc(msg)}</div>
      </div>
    `;
  }

  /* ===== 14. 启动 ===== */
  function boot() {
    currentPath = readPathFromHash();
    history.replaceState({ path: currentPath }, '', '#' + currentPath.join('/'));
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
