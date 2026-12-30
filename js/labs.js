/* ==========================================================================
   5 Interactive Exam Simulators (Labs 1–5)
   1. Ch 9: TLB + Page Table + Cache Simulator & Exam Grader (EXACT Slides 18-23!)
   2. Ch 8: fork() Process Graph Interactive DAG Walker & Sequence Judge
   3. Ch 10: File Descriptor Table + Open File Table Sandbox (open/fork/dup2)
   4. Ch 12: Progress Graph Trajectory Walker + Forbidden Region Self-Test
   5. Ch 11/12: Socket 5-Step Flow & Producer-Consumer Deadlock Stepper
   ========================================================================== */

window.SYS2_LABS = (function () {
  /* ========================================================================
     LAB 1: Ch 9 TLB + Page Table + Cache (EXACT 06. 地址翻译.pdf Slides 18–23)
     ======================================================================== */
  const VM_TLB = [
    // Set 0..3, each 4 ways: { tag, ppn, valid }
    [{ tag: 0x03, ppn: null, v: 0 }, { tag: 0x09, ppn: 0x0D, v: 1 }, { tag: 0x00, ppn: null, v: 0 }, { tag: 0x07, ppn: 0x02, v: 1 }],
    [{ tag: 0x03, ppn: 0x2D, v: 1 }, { tag: 0x02, ppn: null, v: 0 }, { tag: 0x04, ppn: null, v: 0 }, { tag: 0x0A, ppn: null, v: 0 }],
    [{ tag: 0x02, ppn: null, v: 0 }, { tag: 0x08, ppn: null, v: 0 }, { tag: 0x06, ppn: null, v: 0 }, { tag: 0x03, ppn: null, v: 0 }],
    [{ tag: 0x07, ppn: null, v: 0 }, { tag: 0x03, ppn: 0x0D, v: 1 }, { tag: 0x0A, ppn: 0x34, v: 1 }, { tag: 0x02, ppn: null, v: 0 }]
  ];

  const VM_PT = [
    { vpn: 0x00, ppn: 0x28, v: 1 }, { vpn: 0x01, ppn: null, v: 0 },
    { vpn: 0x02, ppn: 0x33, v: 1 }, { vpn: 0x03, ppn: 0x02, v: 1 },
    { vpn: 0x04, ppn: null, v: 0 }, { vpn: 0x05, ppn: 0x16, v: 1 },
    { vpn: 0x06, ppn: null, v: 0 }, { vpn: 0x07, ppn: null, v: 0 },
    { vpn: 0x08, ppn: 0x13, v: 1 }, { vpn: 0x09, ppn: 0x17, v: 1 },
    { vpn: 0x0A, ppn: 0x09, v: 1 }, { vpn: 0x0B, ppn: null, v: 0 },
    { vpn: 0x0C, ppn: null, v: 0 }, { vpn: 0x0D, ppn: 0x2D, v: 1 },
    { vpn: 0x0E, ppn: 0x11, v: 1 }, { vpn: 0x0F, ppn: 0x0D, v: 1 }
  ];

  const VM_CACHE = [
    { idx: 0x0, tag: 0x19, v: 1, b: ['99', '11', '23', '11'] },
    { idx: 0x1, tag: 0x15, v: 0, b: ['-', '-', '-', '-'] },
    { idx: 0x2, tag: 0x1B, v: 1, b: ['00', '02', '04', '08'] },
    { idx: 0x3, tag: 0x36, v: 0, b: ['-', '-', '-', '-'] },
    { idx: 0x4, tag: 0x32, v: 1, b: ['43', '6D', '8F', '09'] },
    { idx: 0x5, tag: 0x0D, v: 1, b: ['36', '72', 'F0', '1D'] },
    { idx: 0x6, tag: 0x31, v: 0, b: ['-', '-', '-', '-'] },
    { idx: 0x7, tag: 0x16, v: 1, b: ['11', 'C2', 'DF', '03'] },
    { idx: 0x8, tag: 0x24, v: 1, b: ['3A', '00', '51', '89'] },
    { idx: 0x9, tag: 0x2D, v: 0, b: ['-', '-', '-', '-'] },
    { idx: 0xA, tag: 0x2D, v: 1, b: ['93', '15', 'DA', '3B'] },
    { idx: 0xB, tag: 0x0B, v: 0, b: ['-', '-', '-', '-'] },
    { idx: 0xC, tag: 0x12, v: 0, b: ['-', '-', '-', '-'] },
    { idx: 0xD, tag: 0x16, v: 1, b: ['04', '96', '34', '15'] },
    { idx: 0xE, tag: 0x13, v: 1, b: ['83', '77', '1B', 'D3'] },
    { idx: 0xF, tag: 0x14, v: 0, b: ['-', '-', '-', '-'] }
  ];

  const VM_PRESETS = [
    { va: 0x03D4, dataType: 'byte', label: '课件例题 #1: 0x03D4（1B · TLB Hit + Cache Hit）' },
    { va: 0x0020, dataType: 'byte', label: '课件例题 #2: 0x0020（1B · TLB Miss + Page Hit + Cache Miss）' },
    { va: 0x036A, dataType: 'short', label: '🔥 平时作业 #12: 0x036A（大端 short 2B → 0xDA3B）' },
    { va: 0x015D, dataType: 'byte', label: '变式 1: 0x015D（1B · TLB Miss + Page Hit + Cache Hit → 0xC2）' },
    { va: 0x0366, dataType: 'byte', label: '变式 2: 0x0366（Tag 相同但 Valid=0 陷阱！）' },
    { va: 0x0040, dataType: 'byte', label: '变式 3: 0x0040（缺页故障 Page Fault）' },
    { va: 0x0239, dataType: 'byte', label: '变式 4: 0x0239（1B · TLB Miss + Page Hit + Cache Hit → 0x77）' }
  ];

  function hex(n, width = 2) {
    return n.toString(16).toUpperCase().padStart(width, '0');
  }

  function solveVM(va, dataType = 'byte') {
    va = va & 0x3FFF;
    const vpn = (va >> 6) & 0xFF;
    const vpo = va & 0x3F;
    const tlbi = vpn & 0x3;
    const tlbt = (vpn >> 2) & 0x3F;

    const set = VM_TLB[tlbi];
    let tlbHitWay = -1;
    for (let w = 0; w < 4; w++) {
      if (set[w].v === 1 && set[w].tag === tlbt) {
        tlbHitWay = w;
        break;
      }
    }
    const tlbHit = tlbHitWay !== -1;

    let ppn = null;
    let pageFault = false;
    let ptRowUsed = false;

    if (tlbHit) {
      ppn = set[tlbHitWay].ppn;
    } else {
      ptRowUsed = true;
      if (vpn < VM_PT.length && VM_PT[vpn].v === 1) {
        ppn = VM_PT[vpn].ppn;
      } else {
        pageFault = true;
      }
    }

    let pa = null, ct = null, ci = null, co = null, cacheHit = false, byteVal = null, hitBytes = [];
    if (!pageFault) {
      pa = ((ppn & 0x3F) << 6) | vpo;
      ct = (pa >> 6) & 0x3F;
      ci = (pa >> 2) & 0xF;
      co = pa & 0x3;
      const line = VM_CACHE[ci];
      if (line.v === 1 && line.tag === ct) {
        cacheHit = true;
        if (dataType === 'short' && co <= 2) {
          byteVal = '0x' + line.b[co] + line.b[co + 1];
          hitBytes = [co, co + 1];
        } else {
          byteVal = '0x' + line.b[co];
          hitBytes = [co];
        }
      } else {
        cacheHit = false;
        byteVal = 'Mem';
      }
    }
    return { va, dataType, vpn, vpo, tlbi, tlbt, tlbHit, tlbHitWay, ptRowUsed, pageFault, ppn, pa, ct, ci, co, cacheHit, byteVal, hitBytes };
  }

  let vmState = { va: 0x03D4, dataType: 'byte', mode: 'demo', step: 5, examChecked: false, inputs: {} };

  function renderVMLab(container) {
    const res = solveVM(vmState.va, vmState.dataType);
    const vaBits = res.va.toString(2).padStart(14, '0').split('');
    const paBits = res.pa !== null ? res.pa.toString(2).padStart(12, '0').split('') : null;

    const showStep = vmState.mode === 'demo' ? vmState.step : (vmState.examChecked ? 5 : 1);

    const fetchDetail = res.dataType === 'short' && res.co <= 2
      ? `按偏移 CO=${res.co} 读取 2 字节 short（B${res.co}, B${res.co + 1}），大端序（低地址为高位）拼接得 ${res.byteVal}！`
      : `按偏移 CO=${res.co} 取出字节 B${res.co} = ${res.byteVal}！${res.dataType === 'short' && res.co === 3 ? '（提示：CO=3 跨缓存块，仅展示首字节）' : ''}`;

    const stepsDesc = [
      { n: 1, text: `① 展开 14 位虚拟地址 0x${hex(res.va, 4)} = ${vaBits.join('')}₂ → 切分得 VPN = 0x${hex(res.vpn)}（TLBT = 0x${hex(res.tlbt)}, TLBI = 0x${res.tlbi.toString(16).toUpperCase()}），VPO = 0x${hex(res.vpo)}。` },
      { n: 2, text: `② 查 4 路组相联 TLB 的 Set ${res.tlbi}，寻找 Tag == 0x${hex(res.tlbt)} 且 Valid == 1：${res.tlbHit ? `✅ 命中（第 ${res.tlbHitWay + 1} 路）！直接获得 PPN = 0x${hex(res.ppn)}，无需访存查页表！` : `❌ TLB 未命中（Set ${res.tlbi} 无有效匹配项），需查主存页表。`}` },
      { n: 3, text: res.tlbHit ? `③ TLB 已命中，跳过主存页表查询（Page Fault = N，PPN = 0x${hex(res.ppn)}）。` : (res.pageFault ? `③ 查页表 VPN = 0x${hex(res.vpn)}：Valid = 0（或超出前 16 项）→ 🚨 触发缺页故障（Page Fault = Y）！中断并由 OS 调页，本轮翻译中止。` : `③ 查主存页表 VPN = 0x${hex(res.vpn)}：Valid = 1 ✅ 页命中（Page Fault = N），获得 PPN = 0x${hex(res.ppn)}！`) },
      { n: 4, text: res.pageFault ? `④ 因发生缺页故障，无法生成物理地址。` : `④ 拼接 12 位物理地址 PA = PPN(0x${hex(res.ppn)}) || PPO(0x${hex(res.vpo)}) = 0x${hex(res.pa, 3)} → 切分 Cache 字段：CT = 0x${hex(res.ct)}，CI = 0x${res.ci.toString(16).toUpperCase()}，CO = ${res.co}。` },
      { n: 5, text: res.pageFault ? `⑤ 缺页处理完成后，处理器将重新执行该条访存指令。` : `⑤ 查直接映射 Cache 的 Idx 0x${res.ci.toString(16).toUpperCase()}（Tag=0x${hex(VM_CACHE[res.ci].tag)}, Valid=${VM_CACHE[res.ci].v}）：${res.cacheHit ? `✅ Cache 命中！${fetchDetail}` : `❌ Cache 未命中（${VM_CACHE[res.ci].v === 0 ? '注意：Valid 位为 0！' : `Tag 0x${hex(VM_CACHE[res.ci].tag)} ≠ CT 0x${hex(res.ct)}`}），最终需访问物理主存（Mem）！`}` }
    ];

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <span class="badge badge-hot">第 9 章 · 全卷头号明牌必考大题（含作业 #12 大端 short 模式）</span>
            <h2 class="card-title" style="margin-top:6px;">TLB + 页表 + Cache 联合地址翻译模拟器</h2>
          </div>
          <div class="btn-row">
            <button class="btn btn-sm ${vmState.mode === 'demo' ? 'btn-primary' : ''}" id="vm-mode-demo">分步演示模式</button>
            <button class="btn btn-sm ${vmState.mode === 'exam' ? 'btn-amber' : ''}" id="vm-mode-exam">考场填空判卷模式</button>
          </div>
        </div>

        <div class="btn-row" style="margin-bottom:12px;">
          <select id="vm-preset" style="height:36px;padding:0 10px;border:1px solid var(--border-strong);border-radius:6px;background:var(--bg-surface);font-size:13px;">
            ${VM_PRESETS.map((p, idx) => `<option value="${idx}" ${p.va === vmState.va && p.dataType === vmState.dataType ? 'selected' : ''}>${p.label}</option>`).join('')}
          </select>
          <div style="display:flex;align-items:center;gap:6px;">
            <label for="vm-custom-va" style="font-size:13px;font-weight:600;">自定义 VA:</label>
            <input id="vm-custom-va" class="mono" value="0x${hex(res.va, 4)}" style="width:90px;height:36px;padding:0 8px;border:1.5px solid var(--border-strong);border-radius:6px;font-weight:700;" />
            <select id="vm-datatype" style="height:36px;padding:0 8px;border:1.5px solid var(--border-strong);border-radius:6px;background:var(--bg-surface);font-size:12.5px;font-weight:600;" aria-label="读取数据类型">
              <option value="byte" ${vmState.dataType === 'byte' ? 'selected' : ''}>1B (char)</option>
              <option value="short" ${vmState.dataType === 'short' ? 'selected' : ''}>2B 大端 (short)</option>
            </select>
            <button class="btn btn-sm btn-primary" id="vm-apply-va">载入</button>
          </div>
          ${vmState.mode === 'demo' ? `
            <div style="margin-left:auto;display:flex;gap:6px;">
              <button class="btn btn-sm" id="vm-prev" ${vmState.step <= 1 ? 'disabled' : ''}>← 上一步</button>
              <button class="btn btn-sm btn-primary" id="vm-next" ${vmState.step >= 5 ? 'disabled' : ''}>下一步 →</button>
              <button class="btn btn-sm" id="vm-all">显示全部</button>
            </div>
          ` : ''}
        </div>

        <!-- 14-bit VA Bit Strip -->
        <div class="bit-strip-wrap">
          <div style="font-size:12.5px;font-weight:700;margin-bottom:6px;color:var(--ink-secondary);">
            14 位虚拟地址 (VA = <span class="mono" style="color:var(--primary)">0x${hex(res.va, 4)}</span>)：
            <span class="badge badge-code">13..8: TLBT (6b)</span>
            <span class="badge badge-hot">7..6: TLBI (2b)</span>
            <span class="badge badge-neutral">5..0: VPO (6b, 64B页)</span>
          </div>
          <div class="bit-grid" style="grid-template-columns:repeat(14, 34px);">
            ${vaBits.map((b, i) => {
              const bitPos = 13 - i;
              const cls = bitPos >= 8 ? 'seg-tlbt' : (bitPos >= 6 ? 'seg-tlbi' : 'seg-vpo');
              return `<div class="bit-cell"><div class="bit-idx">${bitPos}</div><div class="bit-val ${cls}">${b}</div></div>`;
            }).join('')}
          </div>
        </div>

        <!-- 12-bit PA Bit Strip -->
        ${showStep >= 4 && paBits ? `
          <div class="bit-strip-wrap">
            <div style="font-size:12.5px;font-weight:700;margin-bottom:6px;color:var(--ink-secondary);">
              12 位物理地址 (PA = <span class="mono" style="color:var(--emerald)">0x${hex(res.pa, 3)}</span>)：
              <span class="badge badge-ok">11..6: PPN = CT (6b)</span>
              <span class="badge badge-hot">5..2: CI (4b, 16行)</span>
              <span class="badge badge-skip">1..0: CO (2b, 4B块)</span>
            </div>
            <div class="bit-grid" style="grid-template-columns:repeat(12, 34px);">
              ${paBits.map((b, i) => {
                const bitPos = 11 - i;
                const cls = bitPos >= 6 ? 'seg-ct' : (bitPos >= 2 ? 'seg-ci' : 'seg-co');
                return `<div class="bit-cell"><div class="bit-idx">${bitPos}</div><div class="bit-val ${cls}">${b}</div></div>`;
              }).join('')}
            </div>
          </div>
        ` : ''}

        ${vmState.mode === 'exam' ? renderVMExamForm(res) : `
          <div class="step-log">
            ${stepsDesc.slice(0, vmState.step).map((s, idx) => `
              <div class="step-log-item ${idx === vmState.step - 1 ? 'current' : 'done'}">${s.text}</div>
            `).join('')}
          </div>
        `}

        <!-- Hardware Tables (Exact Slide 19, 20, 21) -->
        <div style="margin-top:16px;">
          <h4 style="margin:0 0 8px;font-size:13.5px;color:var(--primary);">1. TLB（16 项，4 路组相联 · 课件 Slide 19 / 作业 #12 原表）</h4>
          <div class="table-wrap" style="margin:0;">
            <table class="hw-table">
              <thead>
                <tr>
                  <th>Set</th>
                  <th>Tag</th><th>PPN</th><th>V</th>
                  <th>Tag</th><th>PPN</th><th>V</th>
                  <th>Tag</th><th>PPN</th><th>V</th>
                  <th>Tag</th><th>PPN</th><th>V</th>
                </tr>
              </thead>
              <tbody>
                ${VM_TLB.map((set, sIdx) => {
                  const rowActive = showStep >= 2 && sIdx === res.tlbi;
                  return `<tr class="${rowActive ? 'hw-row-active' : ''}">
                    <td><strong>${sIdx}</strong></td>
                    ${set.map((w, wIdx) => {
                      const isHit = showStep >= 2 && sIdx === res.tlbi && res.tlbHit && wIdx === res.tlbHitWay;
                      const isMatchInvalid = showStep >= 2 && sIdx === res.tlbi && !res.tlbHit && w.tag === res.tlbt && w.v === 0;
                      const cls = isHit ? 'hw-cell-hit' : (isMatchInvalid ? 'hw-cell-miss' : '');
                      return `<td class="${cls}">${hex(w.tag)}</td><td class="${cls}">${w.ppn !== null ? hex(w.ppn) : '—'}</td><td class="${cls}">${w.v}</td>`;
                    }).join('')}
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="hw-tables-grid">
          <div>
            <h4 style="margin:0 0 8px;font-size:13.5px;color:var(--primary);">2. Page Table（前 16 项 · Slide 20 原表）</h4>
            <div class="table-wrap" style="margin:0;">
              <table class="hw-table">
                <thead>
                  <tr><th>VPN</th><th>PPN</th><th>V</th><th>VPN</th><th>PPN</th><th>V</th></tr>
                </thead>
                <tbody>
                  ${Array.from({ length: 8 }, (_, r) => {
                    const left = VM_PT[r];
                    const right = VM_PT[r + 8];
                    const lActive = showStep >= 3 && res.ptRowUsed && res.vpn === left.vpn;
                    const rActive = showStep >= 3 && res.ptRowUsed && res.vpn === right.vpn;
                    const lCls = lActive ? (left.v ? 'hw-cell-hit' : 'hw-cell-miss') : '';
                    const rCls = rActive ? (right.v ? 'hw-cell-hit' : 'hw-cell-miss') : '';
                    return `<tr>
                      <td class="${lCls}">${hex(left.vpn)}</td><td class="${lCls}">${left.ppn !== null ? hex(left.ppn) : '—'}</td><td class="${lCls}">${left.v}</td>
                      <td class="${rCls}">${hex(right.vpn)}</td><td class="${rCls}">${right.ppn !== null ? hex(right.ppn) : '—'}</td><td class="${rCls}">${right.v}</td>
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h4 style="margin:0 0 8px;font-size:13.5px;color:var(--primary);">3. Cache（16 行 4B 直接映射 · Slide 21 原表）</h4>
            <div class="table-wrap" style="margin:0;">
              <table class="hw-table">
                <thead>
                  <tr><th>Idx</th><th>Tag</th><th>V</th><th>B0</th><th>B1</th><th>B2</th><th>B3</th></tr>
                </thead>
                <tbody>
                  ${VM_CACHE.map(line => {
                    const active = showStep >= 5 && !res.pageFault && line.idx === res.ci;
                    const rowCls = active ? 'hw-row-active' : '';
                    const tagCls = active ? (res.cacheHit ? 'hw-cell-hit' : 'hw-cell-miss') : '';
                    return `<tr class="${rowCls}">
                      <td><strong>${line.idx.toString(16).toUpperCase()}</strong></td>
                      <td class="${tagCls}">${hex(line.tag)}</td>
                      <td class="${tagCls}">${line.v}</td>
                      ${line.b.map((bv, bi) => {
                        const bCls = active && res.cacheHit && res.hitBytes.includes(bi) ? 'hw-cell-hit' : '';
                        return `<td class="${bCls}">${bv}</td>`;
                      }).join('')}
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    // Bind events
    container.querySelector('#vm-mode-demo').onclick = () => { vmState.mode = 'demo'; renderVMLab(container); };
    container.querySelector('#vm-mode-exam').onclick = () => { vmState.mode = 'exam'; vmState.examChecked = false; vmState.inputs = {}; renderVMLab(container); };
    container.querySelector('#vm-preset').onchange = (e) => {
      const p = VM_PRESETS[parseInt(e.target.value, 10)];
      if (p) {
        vmState.va = p.va;
        vmState.dataType = p.dataType;
        vmState.step = vmState.mode === 'demo' ? 1 : 5;
        vmState.examChecked = false;
        vmState.inputs = {};
        renderVMLab(container);
      }
    };
    container.querySelector('#vm-datatype').onchange = (e) => {
      vmState.dataType = e.target.value;
      vmState.examChecked = false;
      vmState.inputs = {};
      renderVMLab(container);
    };
    container.querySelector('#vm-apply-va').onclick = () => {
      const raw = container.querySelector('#vm-custom-va').value.trim();
      const parsed = parseInt(raw, 16);
      if (!isNaN(parsed) && parsed >= 0 && parsed <= 0x3FFF) {
        vmState.va = parsed;
        vmState.dataType = container.querySelector('#vm-datatype').value;
        vmState.step = 1;
        vmState.examChecked = false;
        vmState.inputs = {};
        renderVMLab(container);
      } else {
        alert('请输入 0x0000 到 0x3FFF 之间的 14 位十六进制地址！');
      }
    };
    if (vmState.mode === 'demo') {
      container.querySelector('#vm-prev').onclick = () => { vmState.step = Math.max(1, vmState.step - 1); renderVMLab(container); };
      container.querySelector('#vm-next').onclick = () => { vmState.step = Math.min(5, vmState.step + 1); renderVMLab(container); };
      container.querySelector('#vm-all').onclick = () => { vmState.step = 5; renderVMLab(container); };
    } else {
      container.querySelector('#vm-grade-btn').onclick = () => {
        const fields = ['vpn', 'vpo', 'tlbi', 'tlbt', 'tlbHit', 'pageFault', 'ppn', 'pa', 'co', 'ci', 'ct', 'cacheHit', 'byteVal'];
        fields.forEach(k => {
          const el = container.querySelector('#vm-in-' + k);
          if (el) vmState.inputs[k] = el.value.trim();
        });
        vmState.examChecked = true;
        renderVMLab(container);
      };
      container.querySelector('#vm-clear-btn').onclick = () => {
        vmState.inputs = {};
        vmState.examChecked = false;
        renderVMLab(container);
      };
    }
  }

  function normHexInput(val) {
    if (!val) return '';
    const cleaned = val.trim().toUpperCase().replace(/^0X/, '');
    if (cleaned === '-' || cleaned === '—' || cleaned === 'N/A') return '-';
    if (cleaned === 'MEM' || cleaned === '主存') return 'MEM';
    const num = parseInt(cleaned, 16);
    if (!isNaN(num) && /^[0-9A-F]+$/.test(cleaned)) return num.toString(16).toUpperCase();
    return cleaned;
  }

  function renderVMExamForm(res) {
    const expected = {
      vpn: hex(res.vpn),
      vpo: hex(res.vpo),
      tlbi: res.tlbi.toString(16).toUpperCase(),
      tlbt: hex(res.tlbt),
      tlbHit: res.tlbHit ? 'Y' : 'N',
      pageFault: res.pageFault ? 'Y' : 'N',
      ppn: res.pageFault ? '-' : hex(res.ppn),
      pa: res.pageFault ? '-' : hex(res.pa, 3),
      co: res.pageFault ? '-' : res.co.toString(16).toUpperCase(),
      ci: res.pageFault ? '-' : res.ci.toString(16).toUpperCase(),
      ct: res.pageFault ? '-' : hex(res.ct),
      cacheHit: res.pageFault ? '-' : (res.cacheHit ? 'Y' : 'N'),
      byteVal: res.pageFault ? '-' : res.byteVal
    };

    const spec = [
      { k: 'vpn', label: 'VPN (hex)', ph: '如 0x0D' },
      { k: 'vpo', label: 'VPO (hex)', ph: '如 0x2A' },
      { k: 'tlbi', label: 'TLBI (hex)', ph: '如 1' },
      { k: 'tlbt', label: 'TLBT (hex)', ph: '如 0x03' },
      { k: 'tlbHit', label: 'TLB Hit?', type: 'select', opts: ['', 'Y', 'N'] },
      { k: 'pageFault', label: 'Page Fault?', type: 'select', opts: ['', 'Y', 'N'] },
      { k: 'ppn', label: 'PPN (缺页填-)', ph: '如 0x2D' },
      { k: 'pa', label: 'PA 物理地址', ph: '如 0xB6A' },
      { k: 'co', label: 'CO (0~3)', ph: '如 2' },
      { k: 'ci', label: 'CI (0~F)', ph: '如 A' },
      { k: 'ct', label: 'CT (hex)', ph: '如 0x2D' },
      { k: 'cacheHit', label: 'Cache Hit?', type: 'select', opts: ['', 'Y', 'N', '-'] },
      { k: 'byteVal', label: res.dataType === 'short' ? 'short 数据(大端2B)' : 'Byte (未命中填Mem)', ph: res.dataType === 'short' ? '如 0xDA3B' : '如 0x36 或 Mem' }
    ];

    let correctCount = 0;
    const htmlFields = spec.map(f => {
      const val = vmState.inputs[f.k] || '';
      let cls = '';
      if (vmState.examChecked) {
        const ok = normHexInput(val) === normHexInput(expected[f.k]);
        if (ok) correctCount++;
        cls = ok ? 'is-correct' : 'is-wrong';
      }
      const ctrl = f.type === 'select'
        ? `<select id="vm-in-${f.k}" class="${cls}">${f.opts.map(o => `<option value="${o}" ${val === o ? 'selected' : ''}>${o || '请选择'}</option>`).join('')}</select>`
        : `<input id="vm-in-${f.k}" class="${cls}" value="${val}" placeholder="${f.ph}" />`;
      const ansHint = vmState.examChecked && cls === 'is-wrong'
        ? `<small style="color:var(--crimson);font-family:var(--font-mono);font-size:11px;">正解: ${expected[f.k]}</small>` : '';
      return `<div class="vm-field"><label for="vm-in-${f.k}">${f.label}</label>${ctrl}${ansHint}</div>`;
    }).join('');

    return `
      <div style="background:var(--bg-inset);border:1px solid var(--border);border-radius:10px;padding:14px;margin-top:12px;">
        <div style="font-size:13px;color:var(--ink-secondary);margin-bottom:8px;">
          严格按照课件 Slide 22–23 与作业 #12 格式作答（十六进制可带或不带 <code>0x</code>；缺页则后续填 <code>-</code>）：
        </div>
        <div class="vm-inputs-grid">${htmlFields}</div>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" id="vm-grade-btn">一键批改</button>
          <button class="btn btn-sm" id="vm-clear-btn">清空重填</button>
          ${vmState.examChecked ? `<span class="badge ${correctCount === spec.length ? 'badge-ok' : 'badge-hot'}">得分：${correctCount} / ${spec.length} 空${correctCount === spec.length ? ' 🎉 满分通关！' : '（下方表格已高亮正确路径）'}</span>` : ''}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     LAB 2: Ch 8 fork() Process Graph Interactive DAG & Sequence Judge
     ======================================================================== */
  const FORK_CASES = [
    {
      id: 'fork2',
      title: 'fork2()：两次连续 fork（4 个进程）',
      code: 'void fork2() {\n    printf("L0\\n");\n    fork();\n    printf("L1\\n");\n    fork();\n    printf("Bye\\n");\n}',
      nodes: [
        { id: 'L0', label: 'L0', out: 'L0', x: 60, y: 120, deps: [] },
        { id: 'f1', label: 'fork1', out: null, x: 150, y: 120, deps: ['L0'] },
        { id: 'L1a', label: 'L1', out: 'L1', x: 255, y: 65, deps: ['f1'] },
        { id: 'L1b', label: 'L1', out: 'L1', x: 255, y: 175, deps: ['f1'] },
        { id: 'f2a', label: 'fork2', out: null, x: 355, y: 65, deps: ['L1a'] },
        { id: 'f2b', label: 'fork2', out: null, x: 355, y: 175, deps: ['L1b'] },
        { id: 'B1', label: 'Bye', out: 'Bye', x: 475, y: 35, deps: ['f2a'] },
        { id: 'B2', label: 'Bye', out: 'Bye', x: 475, y: 95, deps: ['f2a'] },
        { id: 'B3', label: 'Bye', out: 'Bye', x: 475, y: 145, deps: ['f2b'] },
        { id: 'B4', label: 'Bye', out: 'Bye', x: 475, y: 205, deps: ['f2b'] }
      ],
      challenges: [
        { seq: 'L0 → L1 → Bye → Bye → L1 → Bye → Bye', feasible: true, reason: '可行！父分支先完整打印 L1 和两个 Bye，随后子分支再打印 L1 和两个 Bye，完全满足 DAG 拓扑顺序。' },
        { seq: 'L0 → Bye → L1 → Bye → L1 → Bye → Bye', feasible: false, reason: '不可行！课件原题反例：任何 Bye 节点的前驱链都必须经过至少一个 L1，因此第一个 Bye 绝对不能出现在第一个 L1 之前！' },
        { seq: 'L0 → L1 → L1 → Bye → Bye → Bye → Bye', feasible: true, reason: '可行！两条分支先各自打印完 L1，再由 4 个进程依次打印 4 个 Bye。' }
      ]
    },
    {
      id: 'fork4',
      title: 'fork4()：父进程中嵌套 fork（3 个进程）',
      code: 'void fork4() {\n    printf("L0\\n");\n    if (fork() != 0) {\n        printf("L1\\n");\n        if (fork() != 0) {\n            printf("L2\\n");\n        }\n    }\n    printf("Bye\\n");\n}',
      nodes: [
        { id: 'L0', label: 'L0', out: 'L0', x: 55, y: 115, deps: [] },
        { id: 'f1', label: 'fork1', out: null, x: 145, y: 115, deps: ['L0'] },
        { id: 'L1', label: 'L1', out: 'L1', x: 245, y: 65, deps: ['f1'] },
        { id: 'Bc1', label: 'Bye(子1)', out: 'Bye', x: 290, y: 175, deps: ['f1'] },
        { id: 'f2', label: 'fork2', out: null, x: 345, y: 65, deps: ['L1'] },
        { id: 'L2', label: 'L2', out: 'L2', x: 440, y: 40, deps: ['f2'] },
        { id: 'Bc2', label: 'Bye(子2)', out: 'Bye', x: 455, y: 115, deps: ['f2'] },
        { id: 'Bp', label: 'Bye(父)', out: 'Bye', x: 540, y: 40, deps: ['L2'] }
      ],
      challenges: [
        { seq: 'L0 → L1 → Bye → Bye → L2 → Bye', feasible: true, reason: '可行（课件原例）！先打印 L0, L1，接着子1和子2打印两个 Bye，最后父进程打印 L2 和自己的 Bye。' },
        { seq: 'L0 → Bye → L1 → Bye → Bye → L2', feasible: false, reason: '不可行（课件原反例）！共只有 3 个 Bye，全都在 L2 前打完意味着父进程的 Bye 早于 L2，违反偏序 L2 → Bye(父)！' },
        { seq: 'L0 → Bye → L1 → L2 → Bye → Bye', feasible: true, reason: '可行！子1先打印 Bye，随后父进程依次打印 L1, L2，最后子2和父进程打印剩余两个 Bye。' }
      ]
    },
    {
      id: 'fork5',
      title: 'fork5()：子进程中嵌套 fork（3 个进程）',
      code: 'void fork5() {\n    printf("L0\\n");\n    if (fork() == 0) {\n        printf("L1\\n");\n        if (fork() == 0) {\n            printf("L2\\n");\n        }\n    }\n    printf("Bye\\n");\n}',
      nodes: [
        { id: 'L0', label: 'L0', out: 'L0', x: 55, y: 115, deps: [] },
        { id: 'f1', label: 'fork1', out: null, x: 145, y: 115, deps: ['L0'] },
        { id: 'Bp', label: 'Bye(父)', out: 'Bye', x: 280, y: 55, deps: ['f1'] },
        { id: 'L1', label: 'L1', out: 'L1', x: 245, y: 165, deps: ['f1'] },
        { id: 'f2', label: 'fork2', out: null, x: 345, y: 165, deps: ['L1'] },
        { id: 'Bc1', label: 'Bye(子1)', out: 'Bye', x: 455, y: 120, deps: ['f2'] },
        { id: 'L2', label: 'L2', out: 'L2', x: 440, y: 195, deps: ['f2'] },
        { id: 'Bc2', label: 'Bye(孙)', out: 'Bye', x: 540, y: 195, deps: ['L2'] }
      ],
      challenges: [
        { seq: 'L0 → Bye → L1 → L2 → Bye → Bye', feasible: true, reason: '可行（课件原例）！父进程先打 Bye，子1打 L1 后 fork 孙进程打 L2，最后子1和孙进程各自打 Bye。' },
        { seq: 'L0 → Bye → L1 → Bye → Bye → L2', feasible: false, reason: '不可行（课件原反例）！孙进程必须先打 L2 才能打 Bye(孙)，3 个 Bye 不可能全在 L2 之前！' }
      ]
    },
    {
      id: 'fork9',
      title: 'fork9()：含 wait() 同步约束（课件 Slide 25）',
      code: 'void fork9() {\n    int status;\n    if (fork() == 0) {\n        printf("HC\\n"); exit(0);\n    } else {\n        printf("HP\\n");\n        wait(&status);\n        printf("CT\\n");\n    }\n    printf("Bye\\n");\n}',
      nodes: [
        { id: 'f1', label: 'fork', out: null, x: 60, y: 115, deps: [] },
        { id: 'HC', label: 'HC', out: 'HC', x: 185, y: 175, deps: ['f1'] },
        { id: 'ex', label: 'exit(0)', out: null, x: 300, y: 175, deps: ['HC'] },
        { id: 'HP', label: 'HP', out: 'HP', x: 185, y: 55, deps: ['f1'] },
        { id: 'wt', label: 'wait()', out: null, x: 335, y: 55, deps: ['HP', 'ex'] },
        { id: 'CT', label: 'CT', out: 'CT', x: 445, y: 55, deps: ['wt'] },
        { id: 'Bye', label: 'Bye', out: 'Bye', x: 540, y: 55, deps: ['CT'] }
      ],
      challenges: [
        { seq: 'HC → HP → CT → Bye', feasible: true, reason: '可行（课件原例）！子进程先打印 HC 并 exit，父进程打印 HP、wait 立即返回，再打印 CT 和 Bye。' },
        { seq: 'HP → HC → CT → Bye', feasible: true, reason: '可行！父进程先打 HP 后在 wait 处阻塞，等子进程打完 HC 并 exit 后继续打印 CT 和 Bye。' },
        { seq: 'HP → CT → Bye → HC', feasible: false, reason: '不可行（课件原反例）！进程图中存在同步边 exit(0) → wait()，因此 HC 必须严格发生在 CT 之前！' }
      ]
    }
  ];

  let forkState = { caseIdx: 0, executed: [], judgeAnswers: {} };

  function renderForkLab(container) {
    const c = FORK_CASES[forkState.caseIdx];
    const execSet = new Set(forkState.executed);
    const isReady = (n) => !execSet.has(n.id) && n.deps.every(d => execSet.has(d));
    const outputSeq = forkState.executed.map(id => c.nodes.find(n => n.id === id)?.out).filter(Boolean);

    const edgesSvg = c.nodes.flatMap(n => n.deps.map(dId => {
      const src = c.nodes.find(x => x.id === dId);
      const done = execSet.has(src.id) && execSet.has(n.id);
      const isSync = (dId === 'ex' && n.id === 'wt');
      return `<line x1="${src.x + 28}" y1="${src.y}" x2="${n.x - 28}" y2="${n.y}"
        stroke="${done ? '#157A45' : (isSync ? '#B91C1C' : '#94A3B8')}"
        stroke-width="${done ? 2.4 : 1.7}"
        ${isSync ? 'stroke-dasharray="5 3"' : ''}
        marker-end="url(#dag-arr)" />`;
    })).join('');

    const nodesSvg = c.nodes.map(n => {
      const done = execSet.has(n.id);
      const ready = isReady(n);
      const fill = done ? '#E9F7EF' : (ready ? '#FEF3E2' : '#FFFFFF');
      const stroke = done ? '#157A45' : (ready ? '#D97706' : '#CBD5E1');
      const txtColor = done ? '#14532D' : (ready ? '#92400E' : '#485060');
      return `
        <g class="dag-node" data-nid="${n.id}">
          <rect x="${n.x - 32}" y="${n.y - 18}" width="64" height="36" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${ready ? 2.3 : 1.6}" />
          <text x="${n.x}" y="${n.y + 5}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${txtColor}" font-family="JetBrains Mono,monospace">${n.label}</text>
        </g>`;
    }).join('');

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <span class="badge badge-hot">第 8 章 · 进程图拓扑分析</span>
            <h2 class="card-title" style="margin-top:6px;">fork() 进程图交互演练 & 输出序列合法性裁判</h2>
          </div>
          <div class="btn-row">
            ${FORK_CASES.map((fc, i) => `<button class="btn btn-sm ${i === forkState.caseIdx ? 'btn-primary' : ''}" data-fcase="${i}">${fc.id}</button>`).join('')}
          </div>
        </div>

        <div class="grid-2" style="align-items:start;">
          <div>
            <div style="font-weight:700;font-size:14px;margin-bottom:6px;">${c.title}</div>
            <pre class="q-code" style="margin-top:0;">${c.code}</pre>
            <div class="callout" style="margin-top:10px;">
              <strong class="callout-label">交互操作提示</strong>
              点击右侧进程图中<strong>琥珀色高亮的可执行节点</strong>（前驱已完成），一步步构造合法拓扑排序，观察下方生成的输出序列！
            </div>
          </div>

          <div>
            <div class="diagram-box" style="margin-top:0;">
              <svg viewBox="0 0 600 235" width="600" height="235">
                <defs>
                  <marker id="dag-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B"/>
                  </marker>
                </defs>
                ${edgesSvg}
                ${nodesSvg}
              </svg>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <div style="font-size:13px;">
                <strong>当前输出序列：</strong>
                <span class="mono" style="color:var(--primary);font-weight:700;">${outputSeq.length ? outputSeq.join(' → ') : '（点击图中高亮节点开始）'}</span>
              </div>
              <button class="btn btn-sm" id="fork-reset">重置拓扑</button>
            </div>
          </div>
        </div>

        <h3 class="section-heading" style="margin-top:20px;font-size:16px;">输出序列合法性自测（课件 Feasible / Infeasible 真题）</h3>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${c.challenges.map((ch, idx) => {
            const key = `${c.id}-${idx}`;
            const userAns = forkState.judgeAnswers[key];
            const answered = userAns !== undefined;
            const correct = answered && userAns === ch.feasible;
            return `
              <div style="border:1px solid var(--border);border-radius:10px;padding:12px 14px;background:var(--bg-inset);">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                  <code style="font-size:13.5px;font-weight:700;color:var(--ink-primary);">${ch.seq}</code>
                  <div class="btn-row">
                    <button class="btn btn-sm ${answered && userAns === true ? (correct ? 'btn-primary' : '') : ''}" data-judge="${key}" data-val="true">✅ 可行 (Feasible)</button>
                    <button class="btn btn-sm ${answered && userAns === false ? (correct ? 'btn-primary' : '') : ''}" data-judge="${key}" data-val="false">❌ 不可行 (Infeasible)</button>
                  </div>
                </div>
                ${answered ? `
                  <div style="margin-top:8px;font-size:13px;color:${correct ? 'var(--emerald)' : 'var(--crimson)'};font-weight:600;">
                    ${correct ? '判断正确！' : '判断有误！'} ${ch.reason}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-fcase]').forEach(btn => {
      btn.onclick = () => { forkState.caseIdx = parseInt(btn.dataset.fcase, 10); forkState.executed = []; renderForkLab(container); };
    });
    container.querySelector('#fork-reset').onclick = () => { forkState.executed = []; renderForkLab(container); };
    container.querySelectorAll('.dag-node').forEach(g => {
      g.onclick = () => {
        const id = g.dataset.nid;
        const node = c.nodes.find(x => x.id === id);
        if (isReady(node)) {
          forkState.executed.push(id);
          renderForkLab(container);
        }
      };
    });
    container.querySelectorAll('[data-judge]').forEach(btn => {
      btn.onclick = () => {
        forkState.judgeAnswers[btn.dataset.judge] = (btn.dataset.val === 'true');
        renderForkLab(container);
      };
    });
  }

  /* ========================================================================
     LAB 3: Ch 10 File Descriptor Table + Open File Table Interactive Sandbox
     ======================================================================== */
  const FD_FILE_CONTENT = 'foobar';
  let fdState = null;

  function initFdState() {
    fdState = {
      nextOftId: 2,
      oft: [
        { id: 0, name: '终端 (stdout)', pos: 0, refcnt: 1, vnode: 'v-tty' },
        { id: 1, name: 'foobar.txt', pos: 0, refcnt: 1, vnode: 'v-foobar' }
      ],
      procs: [
        { name: '父进程 P', fds: { 1: 0, 3: 1 } }
      ],
      logs: ['初始状态：父进程 P 已打开 stdout (fd 1 → 表项#0) 与 foobar.txt (fd 3 → 表项#1, pos=0, refcnt=1)。'],
      lastHighlight: null
    };
  }
  initFdState();

  function recomputeRefcnt() {
    fdState.oft.forEach(o => o.refcnt = 0);
    fdState.procs.forEach(p => {
      Object.values(p.fds).forEach(oid => {
        const entry = fdState.oft.find(o => o.id === oid);
        if (entry) entry.refcnt++;
      });
    });
    fdState.oft = fdState.oft.filter(o => o.refcnt > 0);
  }

  function fdOpenNew() {
    const p = fdState.procs[0];
    let nextFd = 3;
    while (p.fds[nextFd] !== undefined) nextFd++;
    const oid = fdState.nextOftId++;
    fdState.oft.push({ id: oid, name: 'foobar.txt', pos: 0, refcnt: 1, vnode: 'v-foobar' });
    p.fds[nextFd] = oid;
    recomputeRefcnt();
    fdState.lastHighlight = oid;
    fdState.logs.unshift(`父进程 open("foobar.txt") → 分配 fd ${nextFd}，在内核打开文件表新建独立表项 #${oid}（pos=0, refcnt=1）！`);
  }

  function fdFork() {
    if (fdState.procs.length >= 2) {
      fdState.logs.unshift('提示：当前已有子进程 C，可点击重置再重新 fork。');
      return;
    }
    const parent = fdState.procs[0];
    fdState.procs.push({ name: '子进程 C (fork)', fds: { ...parent.fds } });
    recomputeRefcnt();
    fdState.lastHighlight = parent.fds[3] ?? null;
    fdState.logs.unshift('执行 fork() → 子进程复制父进程描述符表，所有指向的打开文件表项 refcnt 全部 +1，父子共享同一游标！');
  }

  function fdRead(procIdx, fdNum) {
    const p = fdState.procs[procIdx];
    if (!p || p.fds[fdNum] === undefined) {
      fdState.logs.unshift(`错误：${p ? p.name : '该进程'}没有打开 fd ${fdNum}。`);
      return;
    }
    const entry = fdState.oft.find(o => o.id === p.fds[fdNum]);
    if (!entry || entry.vnode !== 'v-foobar') {
      fdState.logs.unshift(`fd ${fdNum} 指向终端而非磁盘文件 foobar.txt。`);
      return;
    }
    if (entry.pos >= FD_FILE_CONTENT.length) {
      fdState.logs.unshift(`${p.name} read(fd ${fdNum}, 1) → 游标已在末尾，返回 0 (EOF)！`);
      return;
    }
    const ch = FD_FILE_CONTENT[entry.pos];
    entry.pos++;
    fdState.lastHighlight = entry.id;
    fdState.logs.unshift(`${p.name} read(fd ${fdNum}, 1) → 读出字符 '${ch}'，打开文件表项 #${entry.id} 的游标推进至 ${entry.pos}！`);
  }

  function fdDup2(srcFd, dstFd) {
    const p = fdState.procs[0];
    if (p.fds[srcFd] === undefined) {
      fdState.logs.unshift(`父进程未打开 fd ${srcFd}，无法执行 dup2(${srcFd}, ${dstFd})。`);
      return;
    }
    const oldDstOid = p.fds[dstFd];
    p.fds[dstFd] = p.fds[srcFd];
    recomputeRefcnt();
    fdState.lastHighlight = p.fds[srcFd];
    fdState.logs.unshift(`父进程 dup2(${srcFd}, ${dstFd}) → fd ${dstFd} 改为指向表项 #${p.fds[srcFd]}（refcnt +1）；原表项 #${oldDstOid} refcnt -1（若归零则释放）！`);
  }

  function fdClose(procIdx, fdNum) {
    const p = fdState.procs[procIdx];
    if (!p || p.fds[fdNum] === undefined) return;
    const oid = p.fds[fdNum];
    delete p.fds[fdNum];
    recomputeRefcnt();
    const stillAlive = fdState.oft.find(o => o.id === oid);
    fdState.logs.unshift(`${p.name} close(fd ${fdNum}) → 表项 #${oid} refcnt -1，${stillAlive ? `当前剩余 refcnt=${stillAlive.refcnt}（尚未彻底关闭！）` : 'refcnt 归 0，表项彻底释放关闭！'}`);
  }

  function runFdPreset(type) {
    initFdState();
    if (type === 'twice') {
      fdOpenNew();
      fdRead(0, 3);
      fdRead(0, 4);
      fdState.logs.unshift('📌 结论：同一进程两次 open 同一文件，建两张独立打开文件表项，fd 3 和 fd 4 各自读到 \'f\'！');
    } else if (type === 'fork') {
      fdFork();
      fdRead(1, 3);
      fdRead(0, 3);
      fdState.logs.unshift('📌 结论：fork 共享同一打开文件表项（refcnt=2），子进程读完 \'f\' 后父进程紧接着读到 \'o\'！');
    } else if (type === 'dup2') {
      fdDup2(3, 1);
      fdState.logs.unshift('📌 结论：dup2(3, 1) 把 stdout(fd 1) 重定向到 foobar.txt（表项 #1 refcnt=2），原终端表项 #0 refcnt 归 0 释放！');
    } else if (type === 'combo') {
      fdOpenNew();
      fdRead(0, 4);
      fdDup2(4, 3);
      fdRead(0, 3);
      fdState.logs.unshift('📌 真题综合结论：fd 4 读 \'f\'(pos=1) → dup2(4,3) 让 fd 3 共享表项 #2 → fd 3 接着读出 \'o\'！');
    }
  }

  function renderFdLab(container) {
    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <span class="badge badge-hot">第 10 章 · 往年高频综合大题</span>
            <h2 class="card-title" style="margin-top:6px;">文件描述符表 + 打开文件表（open / fork / dup2）互动沙盒</h2>
          </div>
          <button class="btn btn-sm" id="fd-reset">重置初始态</button>
        </div>

        <div class="btn-row" style="margin-bottom:10px;">
          <strong style="font-size:13px;color:var(--ink-secondary);">一键演练考试场景：</strong>
          <button class="btn btn-sm" data-fdpreset="twice">① 同进程两次 open</button>
          <button class="btn btn-sm" data-fdpreset="fork">② fork 共享游标</button>
          <button class="btn btn-sm" data-fdpreset="dup2">③ dup2(3,1) 输出重定向</button>
          <button class="btn btn-sm btn-amber" data-fdpreset="combo">④ 综合真题：open+read+dup2+read</button>
        </div>

        <div class="btn-row" style="padding:10px 12px;background:var(--bg-inset);border:1px solid var(--border);border-radius:8px;">
          <strong style="font-size:12.5px;color:var(--primary);">自由单步操作：</strong>
          <button class="btn btn-sm btn-primary" id="fd-act-open">父 open("foobar.txt")</button>
          <button class="btn btn-sm btn-primary" id="fd-act-fork">fork() 派生子进程</button>
          <button class="btn btn-sm" id="fd-act-dup">父 dup2(3, 1)</button>
          <button class="btn btn-sm" id="fd-act-readp">父 read(fd 3, 1B)</button>
          <button class="btn btn-sm" id="fd-act-readc" ${fdState.procs.length < 2 ? 'disabled' : ''}>子 read(fd 3, 1B)</button>
          <button class="btn btn-sm" id="fd-act-closep">父 close(fd 3)</button>
          <button class="btn btn-sm" id="fd-act-closec" ${fdState.procs.length < 2 ? 'disabled' : ''}>子 close(fd 3)</button>
        </div>

        <div class="fd-tables-row">
          <div class="fd-box">
            <h4>① 进程文件描述符表（每进程私有）</h4>
            ${fdState.procs.map(p => `
              <div style="margin-bottom:10px;">
                <div style="font-size:12px;font-weight:700;margin-bottom:5px;color:var(--ink-secondary);">${p.name}</div>
                ${Object.keys(p.fds).length ? Object.entries(p.fds).map(([fd, oid]) => `
                  <div class="fd-entry ${oid === fdState.lastHighlight ? 'highlight' : ''}">
                    <span><strong>fd ${fd}</strong></span>
                    <span>→ 表项 #${oid}</span>
                  </div>
                `).join('') : '<div style="font-size:12px;color:var(--ink-muted);">（所有 fd 已关闭）</div>'}
              </div>
            `).join('')}
          </div>

          <div class="fd-box">
            <h4>② 内核打开文件表（全系统唯一共享）</h4>
            ${fdState.oft.map(o => `
              <div class="fd-entry ${o.id === fdState.lastHighlight ? 'highlight' : ''}" style="flex-direction:column;align-items:stretch;">
                <div style="display:flex;justify-content:space-between;">
                  <strong>表项 #${o.id} (${o.name})</strong>
                  <span class="badge ${o.refcnt > 1 ? 'badge-hot' : 'badge-neutral'}">refcnt = ${o.refcnt}</span>
                </div>
                <div style="font-size:12px;color:var(--ink-secondary);margin-top:4px;">
                  游标 <code>pos = ${o.pos}</code> · 指向 <code>${o.vnode}</code>
                </div>
                ${o.vnode === 'v-foobar' ? `
                  <div class="file-tape">
                    ${FD_FILE_CONTENT.split('').map((ch, idx) => `
                      <div class="tape-byte ${idx === o.pos ? 'cursor' : ''}">
                        <span>${ch}</span><small>${idx}</small>
                      </div>
                    `).join('')}
                    <div class="tape-byte ${o.pos >= FD_FILE_CONTENT.length ? 'cursor' : ''}" style="width:42px;">
                      <span>EOF</span><small>${FD_FILE_CONTENT.length}</small>
                    </div>
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>

          <div class="fd-box">
            <h4>③ 操作与状态变化日志</h4>
            <div style="max-height:280px;overflow-y:auto;font-size:12.5px;display:flex;flex-direction:column;gap:6px;">
              ${fdState.logs.map((l, idx) => `
                <div style="padding:7px 9px;border-radius:6px;background:${idx === 0 ? 'var(--primary-soft)' : 'var(--bg-surface)'};border:1px solid var(--border);">${l}</div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#fd-reset').onclick = () => { initFdState(); renderFdLab(container); };
    container.querySelectorAll('[data-fdpreset]').forEach(b => {
      b.onclick = () => { runFdPreset(b.dataset.fdpreset); renderFdLab(container); };
    });
    container.querySelector('#fd-act-open').onclick = () => { fdOpenNew(); renderFdLab(container); };
    container.querySelector('#fd-act-fork').onclick = () => { fdFork(); renderFdLab(container); };
    container.querySelector('#fd-act-dup').onclick = () => { fdDup2(3, 1); renderFdLab(container); };
    container.querySelector('#fd-act-readp').onclick = () => { fdRead(0, 3); renderFdLab(container); };
    container.querySelector('#fd-act-readc').onclick = () => { fdRead(1, 3); renderFdLab(container); };
    container.querySelector('#fd-act-closep').onclick = () => { fdClose(0, 3); renderFdLab(container); };
    container.querySelector('#fd-act-closec').onclick = () => { fdClose(1, 3); renderFdLab(container); };
  }

  /* ========================================================================
     LAB 4: Ch 12 Progress Graph Interactive Walker & Forbidden Region Self-Test
     ======================================================================== */
  const PG_MODES = {
    badcnt: {
      title: '模式 A：无锁 badcnt（临界区 & 不安全区）',
      insts: ['H', 'L', 'U', 'S', 'T'],
      unsafe: { xMin: 2, xMax: 3, yMin: 2, yMax: 3 }, // interior dots (2,2),(3,2),(2,3),(3,3)
      forbidden: null
    },
    goodcnt: {
      title: '模式 B：信号量互斥 goodcnt（禁止区包围不安全区）',
      insts: ['H', 'P(s)', 'L', 'U', 'S', 'V(s)', 'T'],
      unsafe: { xMin: 3, xMax: 4, yMin: 3, yMax: 4 },
      forbidden: { xMin: 2, xMax: 5, yMin: 2, yMax: 5 } // all s=-1 states: x in 2..5, y in 2..5
    },
    quiz: {
      title: '模式 C：画图自测（点击标出 goodcnt 的禁止区全部 16 个格点！）',
      insts: ['H', 'P(s)', 'L', 'U', 'S', 'V(s)', 'T'],
      forbidden: { xMin: 2, xMax: 5, yMin: 2, yMax: 5 }
    }
  };

  let pgState = {
    mode: 'badcnt',
    path: [{ x: 0, y: 0 }],
    cnt: 0,
    rdx1: '—',
    rdx2: '—',
    sem: 1,
    hitUnsafe: false,
    blockedMsg: '',
    selectedDots: new Set(),
    quizResult: null
  };

  function resetPg(mode) {
    if (mode) pgState.mode = mode;
    pgState.path = [{ x: 0, y: 0 }];
    pgState.cnt = 0;
    pgState.rdx1 = '—';
    pgState.rdx2 = '—';
    pgState.sem = 1;
    pgState.hitUnsafe = false;
    pgState.blockedMsg = '';
    pgState.selectedDots = new Set();
    pgState.quizResult = null;
  }

  function stepPg(axis) {
    const cfg = PG_MODES[pgState.mode];
    const cur = pgState.path[pgState.path.length - 1];
    const maxStep = cfg.insts.length;
    const nx = axis === 'x' ? cur.x + 1 : cur.x;
    const ny = axis === 'y' ? cur.y + 1 : cur.y;
    if (nx > maxStep || ny > maxStep) return;

    const inst = axis === 'x' ? cfg.insts[cur.x] : cfg.insts[cur.y];

    // Check semaphore forbidden region in goodcnt
    if (pgState.mode === 'goodcnt' && inst === 'P(s)' && pgState.sem === 0) {
      pgState.blockedMsg = `🛑 无法推进 Thread ${axis === 'x' ? 1 : 2} 的 P(s)！当前 s=0，若进入 (${nx},${ny}) 将使 s=-1 落入禁止区！必须等另一线程先 V(s)！`;
      return;
    }
    pgState.blockedMsg = '';

    if (inst === 'P(s)') pgState.sem--;
    if (inst === 'V(s)') pgState.sem++;
    if (inst === 'L') {
      if (axis === 'x') pgState.rdx1 = pgState.cnt; else pgState.rdx2 = pgState.cnt;
    }
    if (inst === 'U') {
      if (axis === 'x') pgState.rdx1++; else pgState.rdx2++;
    }
    if (inst === 'S') {
      pgState.cnt = axis === 'x' ? pgState.rdx1 : pgState.rdx2;
    }

    pgState.path.push({ x: nx, y: ny });
    if (cfg.unsafe && nx >= cfg.unsafe.xMin && nx <= cfg.unsafe.xMax && ny >= cfg.unsafe.yMin && ny <= cfg.unsafe.yMax) {
      pgState.hitUnsafe = true;
    }
  }

  function semValAt(x, y) {
    const s1 = (x >= 2 && x <= 5) ? -1 : 0;
    const s2 = (y >= 2 && y <= 5) ? -1 : 0;
    return 1 + s1 + s2;
  }

  function renderProgressGraphLab(container) {
    const cfg = PG_MODES[pgState.mode];
    const N = cfg.insts.length;
    const stepPx = N === 5 ? 64 : 50;
    const ox = 56, oy = N * stepPx + 30;
    const svgW = ox + N * stepPx + 45;
    const svgH = oy + 52;
    const px = (x) => ox + x * stepPx;
    const py = (y) => oy - y * stepPx;

    let regionsSvg = '';
    if (pgState.mode === 'badcnt') {
      // Slide 15 unsafe open rectangle covering L1..S1 x L2..S2
      const rx = px(1) + 6, ry = py(4) + 6, rw = stepPx * 3 - 12, rh = stepPx * 3 - 12;
      regionsSvg += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="rgba(185,28,28,0.16)" stroke="#B91C1C" stroke-dasharray="4 3"/>`;
      regionsSvg += `<text x="${rx + rw / 2}" y="${ry + rh / 2 + 4}" text-anchor="middle" font-size="13" font-weight="700" fill="#B91C1C">不安全区</text>`;
    } else if (pgState.mode === 'goodcnt') {
      // Slide 23 forbidden region covering x=2..5, y=2..5 with extra padding for right-side -1 labels
      const fx = px(2) - 10, fy = py(5) - 18, fw = stepPx * 3 + 36, fh = stepPx * 3 + 30;
      regionsSvg += `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="4" fill="rgba(185,28,28,0.18)" stroke="#B91C1C" stroke-width="1.5"/>`;
      regionsSvg += `<text x="${fx + fw / 2}" y="${fy - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="#B91C1C">禁止区 (s = -1，包围不安全区)</text>`;
    }

    // Grid dots
    let dotsSvg = '';
    for (let x = 0; x <= N; x++) {
      for (let y = 0; y <= N; y++) {
        const cx = px(x), cy = py(y);
        const key = `${x},${y}`;
        if (pgState.mode === 'quiz') {
          const sel = pgState.selectedDots.has(key);
          const isTrueForb = x >= 2 && x <= 5 && y >= 2 && y <= 5;
          let fill = sel ? '#D97706' : '#CBD5E1';
          let r = sel ? 8 : 6;
          if (pgState.quizResult !== null) {
            if (sel && isTrueForb) fill = '#157A45';
            else if (sel && !isTrueForb) fill = '#B91C1C';
            else if (!sel && isTrueForb) { fill = '#FCA5A5'; r = 8; }
          }
          dotsSvg += `<circle class="pg-dot" data-dot="${key}" cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="#1E293B" stroke-width="1" style="cursor:pointer;"/>`;
        } else {
          const isCur = pgState.path[pgState.path.length - 1].x === x && pgState.path[pgState.path.length - 1].y === y;
          dotsSvg += `<circle cx="${cx}" cy="${cy}" r="${isCur ? 7 : 3.8}" fill="${isCur ? '#174E86' : '#64748B'}"/>`;
          if (pgState.mode === 'goodcnt') {
            const sv = semValAt(x, y);
            dotsSvg += `<text x="${cx + 7}" y="${cy - 5}" font-size="10" font-family="JetBrains Mono,monospace" font-weight="${sv < 0 ? '700' : '400'}" fill="${sv < 0 ? '#991B1B' : '#475569'}">${sv}</text>`;
          }
        }
      }
    }

    // Trajectory path
    let pathSvg = '';
    if (pgState.mode !== 'quiz' && pgState.path.length > 1) {
      const pts = pgState.path.map(p => `${px(p.x)},${py(p.y)}`).join(' ');
      pathSvg = `<polyline points="${pts}" fill="none" stroke="${pgState.hitUnsafe ? '#B91C1C' : '#174E86'}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    }

    // Axes & labels
    const xLabels = cfg.insts.map((inst, i) => `<text x="${px(i) + stepPx / 2}" y="${oy + 22}" text-anchor="middle" font-size="12" font-family="JetBrains Mono,monospace" font-weight="700" fill="${inst.includes('(') ? '#B91C1C' : '#171A21'}">${inst}${inst.includes('(') ? '' : '₁'}</text>`).join('');
    const yLabels = cfg.insts.map((inst, i) => `<text x="${ox - 12}" y="${py(i) - stepPx / 2 + 4}" text-anchor="end" font-size="12" font-family="JetBrains Mono,monospace" font-weight="700" fill="${inst.includes('(') ? '#B91C1C' : '#171A21'}">${inst}${inst.includes('(') ? '' : '₂'}</text>`).join('');

    const cur = pgState.path[pgState.path.length - 1];
    const finished = cur.x === N && cur.y === N;

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <span class="badge badge-hot">第 12 章 · 必考画图/读图（⚠️ 区别于第 8 章进程图）</span>
            <h2 class="card-title" style="margin-top:6px;">进度图（Progress Graph）：临界区、不安全区与禁止区</h2>
          </div>
          <div class="btn-row">
            <button class="btn btn-sm ${pgState.mode === 'badcnt' ? 'btn-primary' : ''}" data-pgmode="badcnt">无锁 badcnt</button>
            <button class="btn btn-sm ${pgState.mode === 'goodcnt' ? 'btn-primary' : ''}" data-pgmode="goodcnt">加锁 goodcnt</button>
            <button class="btn btn-sm ${pgState.mode === 'quiz' ? 'btn-amber' : ''}" data-pgmode="quiz">画图自测挑战</button>
          </div>
        </div>

        <div class="pg-layout">
          <div class="pg-svg-wrap">
            <svg viewBox="0 0 ${svgW} ${svgH}" width="${svgW}" height="${svgH}">
              <line x1="${ox}" y1="${oy}" x2="${ox + N * stepPx + 20}" y2="${oy}" stroke="#171A21" stroke-width="1.8"/>
              <line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy - N * stepPx - 18}" stroke="#171A21" stroke-width="1.8"/>
              <text x="${ox + N * stepPx + 22}" y="${oy + 4}" font-size="11.5" font-weight="700" fill="#174E86">T1</text>
              <text x="${ox}" y="${oy - N * stepPx - 22}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#174E86">T2</text>
              ${regionsSvg}
              ${xLabels}
              ${yLabels}
              ${pathSvg}
              ${dotsSvg}
            </svg>
          </div>

          <div>
            <h3 style="margin:0 0 8px;font-size:15px;">${cfg.title}</h3>
            ${pgState.mode !== 'quiz' ? `
              <div class="btn-row" style="margin-bottom:10px;">
                <button class="btn btn-primary btn-sm" id="pg-step-x" ${cur.x >= N ? 'disabled' : ''}>→ 推进 Thread 1 (${cur.x < N ? cfg.insts[cur.x] : '完成'})</button>
                <button class="btn btn-primary btn-sm" id="pg-step-y" ${cur.y >= N ? 'disabled' : ''}>↑ 推进 Thread 2 (${cur.y < N ? cfg.insts[cur.y] : '完成'})</button>
                <button class="btn btn-sm" id="pg-reset">重置轨迹</button>
              </div>
              <div class="reg-panel">
                <div class="reg-card"><div class="reg-name">共享 cnt</div><div class="reg-val">${pgState.cnt}</div></div>
                <div class="reg-card"><div class="reg-name">%rdx1 (T1)</div><div class="reg-val">${pgState.rdx1}</div></div>
                <div class="reg-card"><div class="reg-name">%rdx2 (T2)</div><div class="reg-val">${pgState.rdx2}</div></div>
              </div>
              ${pgState.mode === 'goodcnt' ? `<div style="font-size:13px;margin-bottom:8px;">当前信号量 <code style="font-weight:700;">s = ${pgState.sem}</code>（不变性：s ≥ 0）</div>` : ''}
              ${pgState.blockedMsg ? `<div class="callout callout-danger">${pgState.blockedMsg}</div>` : ''}
              ${pgState.hitUnsafe ? `<div class="callout callout-danger">⚠️ 轨迹已闯入【不安全区】！两线程交错读写 cnt，最终结果将会丢失一次自增！</div>` : ''}
              ${finished ? `<div class="callout ${pgState.cnt === 2 ? 'callout-ok' : 'callout-danger'}"><strong>执行完毕！</strong> 最终 <code>cnt = ${pgState.cnt}</code>（期望为 2）→ ${pgState.cnt === 2 ? '✅ 这是一条安全轨迹！' : '❌ 竞争发生，发生数据丢失！'}</div>` : ''}
              <div style="font-size:13px;color:var(--ink-secondary);margin-top:10px;">
                <strong>实战演示建议：</strong>在无锁模式下依次点击 <code>T1(H) → T1(L) → T1(U) → T2(H) → T2(L) → T1(S) → T2(U) → T2(S)</code>，即可复现课件 Slide 11 的错误交错，亲眼看到 <code>cnt</code> 变成 1！
              </div>
            ` : `
              <p style="font-size:13.5px;color:var(--ink-secondary);margin-top:0;">
                请点击左侧格点，选中 <code>goodcnt</code>（初值 <code>s=1</code>）中所有使得信号量 <strong><code>s &lt; 0</code>（即禁止区）</strong> 的状态点（提示：当两线程都执行了 <code>P(s)</code> 且都尚未执行 <code>V(s)</code> 时，<code>s = -1</code>）。
              </p>
              <div style="font-size:13px;margin-bottom:10px;">当前已选格点数：<strong>${pgState.selectedDots.size}</strong></div>
              <div class="btn-row">
                <button class="btn btn-primary btn-sm" id="pg-check-quiz">校验禁止区</button>
                <button class="btn btn-sm" id="pg-reset">清空重画</button>
              </div>
              ${pgState.quizResult !== null ? `
                <div class="callout ${pgState.quizResult.perfect ? 'callout-ok' : 'callout-warn'}" style="margin-top:12px;">
                  ${pgState.quizResult.msg}
                </div>
              ` : ''}
            `}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-pgmode]').forEach(b => {
      b.onclick = () => { resetPg(b.dataset.pgmode); renderProgressGraphLab(container); };
    });
    container.querySelector('#pg-reset').onclick = () => { resetPg(); renderProgressGraphLab(container); };
    if (pgState.mode !== 'quiz') {
      container.querySelector('#pg-step-x').onclick = () => { stepPg('x'); renderProgressGraphLab(container); };
      container.querySelector('#pg-step-y').onclick = () => { stepPg('y'); renderProgressGraphLab(container); };
    } else {
      container.querySelectorAll('.pg-dot').forEach(dot => {
        dot.onclick = () => {
          const k = dot.dataset.dot;
          if (pgState.selectedDots.has(k)) pgState.selectedDots.delete(k);
          else pgState.selectedDots.add(k);
          pgState.quizResult = null;
          renderProgressGraphLab(container);
        };
      });
      container.querySelector('#pg-check-quiz').onclick = () => {
        let hit = 0, extra = 0;
        pgState.selectedDots.forEach(k => {
          const [x, y] = k.split(',').map(Number);
          if (x >= 2 && x <= 5 && y >= 2 && y <= 5) hit++;
          else extra++;
        });
        const perfect = hit === 16 && extra === 0;
        pgState.quizResult = {
          perfect,
          msg: perfect
            ? '🎉 100% 精准！你准确找出了全部 16 个禁止区状态点（x∈[2..5], y∈[2..5]，s = -1），它严密包围了内部不安全区！'
            : `命中 ${hit}/16 个正确禁止区格点，误选 ${extra} 个（图中绿色=选对，深红=误选，浅红=漏选）。规律：P(s) 之后到 V(s) 之前的 4 个纵/横坐标交集即 s=-1 禁止区！`
        };
        renderProgressGraphLab(container);
      };
    }
  }

  /* ========================================================================
     LAB 5: Ch 11 Socket 5-Step Flow + Ch 12 Producer-Consumer Deadlock Stepper
     ======================================================================== */
  const SOCKET_STEPS = [
    { title: 'Step 1 · 启动服务器（open_listenfd）', detail: '服务器依次调用 getaddrinfo(NULL, port, AI_PASSIVE) → socket() → setsockopt(SO_REUSEADDR) → bind() → listen()，创建监听描述符 listenfd (fd=3) 并阻塞在 accept()。', client: '未启动', server: 'listenfd(3) 就绪，阻塞在 accept()' },
    { title: 'Step 2 · 客户端发起连接（open_clientfd）', detail: '客户端调用 getaddrinfo(host, port) → socket() 得 clientfd(3) → connect() 向服务器发起 TCP 三次握手，并由内核分配临时端口。', client: 'connect() 发起握手', server: '内核接收请求入监听队列' },
    { title: 'Step 3 · 建立连接与描述符分离', detail: '服务器 accept() 返回全新的【已连接描述符 connfd(4)】，listenfd(3) 保持不变继续监听；客户端 connect() 返回，建立套接字对 (cliIP:cliPort, srvIP:srvPort)。', client: 'clientfd(3) 已连通', server: 'listenfd(3) 监听 · connfd(4) 服务本连接' },
    { title: 'Step 4 · 全双工数据交换（RIO 包）', detail: '客户端用 rio_writen 发送请求并用 rio_readlineb 等回显；服务器用 rio_readlineb 读文本行并 rio_writen 写回（自动应对网络短计数！）。', client: 'rio_writen ⇄ rio_readlineb', server: 'rio_readlineb ⇄ rio_writen' },
    { title: 'Step 5 · 断开连接与 EOF 触发', detail: '客户端关闭 clientfd → 服务器端 rio_readlineb 返回 0（EOF）→ 服务器调用 close(connfd) 释放连接并回到 accept() 等待下一位客户端。', client: 'close(clientfd) 发送 EOF', server: '收 EOF → close(connfd)，回 accept()' }
  ];

  let netSyncState = {
    sockStep: 0,
    pcOrder: 'correct', // 'correct' | 'swapped'
    pcCapacity: 2,
    pcBuf: ['A', 'B'],  // start full to demonstrate deadlock immediately!
    pcMutex: 1,
    pcSlots: 0,
    pcItems: 2,
    pcProdState: 'ready', // ready | holding_mutex | blocked_slots | blocked_mutex
    pcConsState: 'ready', // ready | blocked_mutex | blocked_items
    pcLog: ['初始演示态：缓冲区容量 n=2 且【已满】（slots=0, items=2, mutex=1）。对比两种加锁顺序下生产者与消费者的表现！']
  };

  function resetPc(order) {
    if (order) netSyncState.pcOrder = order;
    netSyncState.pcBuf = ['A', 'B'];
    netSyncState.pcMutex = 1;
    netSyncState.pcSlots = 0;
    netSyncState.pcItems = 2;
    netSyncState.pcProdState = 'ready';
    netSyncState.pcConsState = 'ready';
    netSyncState.pcLog = [
      netSyncState.pcOrder === 'correct'
        ? '✅ 正确顺序 [先 P(slots) 再 P(mutex)]：当前缓冲满（slots=0, items=2, mutex=1）。试试先点生产者，再点消费者！'
        : '❌ 错误交换顺序 [先 P(mutex) 再 P(slots)]：当前缓冲满（slots=0, items=2, mutex=1）。先点“生产者尝试插入”，再点“消费者尝试取出”，见证死锁！'
    ];
  }

  function actProducer() {
    const s = netSyncState;
    if (s.pcProdState.startsWith('blocked')) {
      s.pcLog.unshift('生产者当前仍处于阻塞态，无法推进！');
      return;
    }
    if (s.pcOrder === 'correct') {
      if (s.pcSlots === 0) {
        s.pcProdState = 'blocked_slots';
        s.pcLog.unshift('生产者执行 P(slots)：因 slots=0 挂起等待（注意：此时【并未持有 mutex】，mutex 仍为 1！）。现在点消费者即可顺利消费并唤醒生产者！');
      } else {
        const item = String.fromCharCode(65 + Math.floor(Math.random() * 26));
        s.pcSlots--;
        s.pcBuf.push(item);
        s.pcItems++;
        s.pcLog.unshift(`✅ 生产者顺利执行 P(slots)→P(mutex)→放入 '${item}'→V(mutex)→V(items)！（slots=${s.pcSlots}, items=${s.pcItems}）`);
        if (s.pcConsState === 'blocked_items') {
          s.pcConsState = 'ready';
          s.pcLog.unshift('🔔 V(items) 唤醒了等待中的消费者！');
        }
      }
    } else {
      // Swapped: P(mutex) FIRST, then P(slots)!
      if (s.pcMutex === 0) {
        s.pcProdState = 'blocked_mutex';
        s.pcLog.unshift('🚨 生产者尝试 P(mutex) 被阻塞！');
      } else if (s.pcSlots === 0) {
        s.pcMutex = 0;
        s.pcProdState = 'blocked_slots';
        s.pcLog.unshift('⚠️ 生产者先执行 P(mutex) 成功把 mutex 锁成 0，紧接着执行 P(slots) 发现 slots=0 于是【抱着 mutex 锁睡着了】！');
      } else {
        const item = String.fromCharCode(65 + Math.floor(Math.random() * 26));
        s.pcSlots--;
        s.pcBuf.push(item);
        s.pcItems++;
        s.pcLog.unshift(`生产者侥幸在缓冲未满时放入 '${item}'（slots=${s.pcSlots}, items=${s.pcItems}）。填满后再试必触发死锁！`);
      }
    }
  }

  function actConsumer() {
    const s = netSyncState;
    if (s.pcConsState.startsWith('blocked')) {
      s.pcLog.unshift('消费者当前已阻塞，无法推进！');
      return;
    }
    if (s.pcOrder === 'correct') {
      if (s.pcItems === 0) {
        s.pcConsState = 'blocked_items';
        s.pcLog.unshift('消费者执行 P(items)：因 items=0 挂起等待（未占 mutex）。');
      } else {
        const got = s.pcBuf.shift();
        s.pcItems--;
        s.pcSlots++;
        s.pcLog.unshift(`✅ 消费者顺利执行 P(items)→P(mutex)→取出 '${got}'→V(mutex)→V(slots)！（slots=${s.pcSlots}, items=${s.pcItems}）`);
        if (s.pcProdState === 'blocked_slots') {
          s.pcProdState = 'ready';
          s.pcLog.unshift('🔔 V(slots) 成功唤醒了之前等待空位的生产者！完全无死锁！');
        }
      }
    } else {
      if (s.pcMutex === 0) {
        s.pcConsState = 'blocked_mutex';
        s.pcLog.unshift('💀 【死锁达成！】消费者虽然看到 items>0，但在 P(mutex) 处被生产者抱着的锁永久卡死！生产者等消费者的 V(slots)，消费者等生产者的 V(mutex)——双方循环等待，彻底死锁！');
      } else if (s.pcItems === 0) {
        s.pcMutex = 0;
        s.pcConsState = 'blocked_items';
        s.pcLog.unshift('⚠️ 消费者先拿走了 mutex(=0) 又因 items=0 阻塞——下一次生产者必死锁！');
      } else {
        const got = s.pcBuf.shift();
        s.pcItems--;
        s.pcSlots++;
        s.pcLog.unshift(`消费者取出 '${got}'（slots=${s.pcSlots}, items=${s.pcItems}）。`);
      }
    }
  }

  function renderNetSyncLab(container) {
    const st = SOCKET_STEPS[netSyncState.sockStep];
    const isDeadlock = netSyncState.pcProdState.startsWith('blocked') && netSyncState.pcConsState.startsWith('blocked');

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <span class="badge badge-code">第 11 章 · Socket 交互状态机</span>
            <h2 class="card-title" style="margin-top:6px;">TCP 客户端 / 服务器五步建立与连接分离演示</h2>
          </div>
          <div class="btn-row">
            <button class="btn btn-sm" id="sock-prev" ${netSyncState.sockStep === 0 ? 'disabled' : ''}>← 上一步</button>
            <button class="btn btn-sm btn-primary" id="sock-next" ${netSyncState.sockStep === SOCKET_STEPS.length - 1 ? 'disabled' : ''}>下一步 →</button>
          </div>
        </div>

        <div class="grid-5" style="margin-bottom:14px;">
          ${SOCKET_STEPS.map((s, idx) => `
            <button class="chip-btn ${idx === netSyncState.sockStep ? 'active' : ''}" data-sockstep="${idx}" style="border-radius:8px;padding:8px;text-align:center;">
              Step ${idx + 1}
            </button>
          `).join('')}
        </div>

        <div style="background:var(--bg-inset);border:1px solid var(--border);border-radius:10px;padding:16px;">
          <div style="font-weight:700;font-size:15px;color:var(--primary);margin-bottom:6px;">${st.title}</div>
          <p style="margin:0 0 12px;font-size:14px;">${st.detail}</p>
          <div class="grid-2">
            <div style="background:var(--bg-surface);border:1px solid var(--border);border-radius:8px;padding:10px 12px;">
              <div style="font-size:11.5px;color:var(--ink-muted);font-weight:700;">Client 状态</div>
              <div class="mono" style="font-size:13px;font-weight:700;color:var(--primary);margin-top:3px;">${st.client}</div>
            </div>
            <div style="background:var(--bg-surface);border:1px solid var(--border);border-radius:8px;padding:10px 12px;">
              <div style="font-size:11.5px;color:var(--ink-muted);font-weight:700;">Server 状态</div>
              <div class="mono" style="font-size:13px;font-weight:700;color:var(--emerald);margin-top:3px;">${st.server}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <span class="badge badge-hot">第 12 章 · 老师唯一重点强调的同步死锁考点</span>
            <h2 class="card-title" style="margin-top:6px;">生产者-消费者（sbuf）：交换两个 P 操作顺序为何死锁？</h2>
          </div>
          <div class="btn-row">
            <button class="btn btn-sm ${netSyncState.pcOrder === 'correct' ? 'btn-primary' : ''}" id="pc-mode-ok">✅ 正确顺序 (先计数后互斥)</button>
            <button class="btn btn-sm ${netSyncState.pcOrder === 'swapped' ? 'btn-amber' : ''}" id="pc-mode-bad">❌ 交换顺序 (先互斥后计数)</button>
          </div>
        </div>

        <div class="grid-2" style="align-items:start;">
          <div>
            <div class="reg-panel">
              <div class="reg-card"><div class="reg-name">mutex</div><div class="reg-val" style="color:${netSyncState.pcMutex ? 'var(--emerald)' : 'var(--crimson)'}">${netSyncState.pcMutex}</div></div>
              <div class="reg-card"><div class="reg-name">slots (空位)</div><div class="reg-val">${netSyncState.pcSlots}</div></div>
              <div class="reg-card"><div class="reg-name">items (货物)</div><div class="reg-val">${netSyncState.pcItems}</div></div>
            </div>

            <div style="margin:10px 0;font-size:13px;">
              <strong>共享缓冲队列（容量 ${netSyncState.pcCapacity}）：</strong>
              <span class="mono" style="padding:3px 8px;background:var(--bg-subtle);border-radius:6px;">[ ${netSyncState.pcBuf.length ? netSyncState.pcBuf.join(' , ') : '空'} ]</span>
            </div>

            <div class="btn-row" style="margin-top:12px;">
              <button class="btn btn-primary btn-sm" id="pc-prod">生产者尝试 insert()</button>
              <button class="btn btn-primary btn-sm" id="pc-cons">消费者尝试 remove()</button>
              <button class="btn btn-sm" id="pc-reset">重置满缓冲场景</button>
            </div>

            ${isDeadlock ? `<div class="callout callout-danger" style="margin-top:12px;"><strong>💀 死锁警报：</strong>生产者与消费者均永久阻塞（mutex=0, slots=0），没有任何线程能唤醒对方！这就是为什么两个 P 操作顺序绝对不能交换！</div>` : ''}
          </div>

          <div class="fd-box">
            <h4>步进执行日志</h4>
            <div style="max-height:220px;overflow-y:auto;font-size:12.5px;display:flex;flex-direction:column;gap:6px;">
              ${netSyncState.pcLog.map((l, idx) => `<div style="padding:7px 9px;border-radius:6px;background:${idx === 0 ? 'var(--amber-soft)' : 'var(--bg-surface)'};border:1px solid var(--border);">${l}</div>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#sock-prev').onclick = () => { netSyncState.sockStep = Math.max(0, netSyncState.sockStep - 1); renderNetSyncLab(container); };
    container.querySelector('#sock-next').onclick = () => { netSyncState.sockStep = Math.min(SOCKET_STEPS.length - 1, netSyncState.sockStep + 1); renderNetSyncLab(container); };
    container.querySelectorAll('[data-sockstep]').forEach(b => {
      b.onclick = () => { netSyncState.sockStep = parseInt(b.dataset.sockstep, 10); renderNetSyncLab(container); };
    });
    container.querySelector('#pc-mode-ok').onclick = () => { resetPc('correct'); renderNetSyncLab(container); };
    container.querySelector('#pc-mode-bad').onclick = () => { resetPc('swapped'); renderNetSyncLab(container); };
    container.querySelector('#pc-prod').onclick = () => { actProducer(); renderNetSyncLab(container); };
    container.querySelector('#pc-cons').onclick = () => { actConsumer(); renderNetSyncLab(container); };
    container.querySelector('#pc-reset').onclick = () => { resetPc(); renderNetSyncLab(container); };
  }

  return {
    setVMLabConfig(va, dataType = 'byte', mode = 'demo') {
      vmState.va = va;
      vmState.dataType = dataType;
      vmState.mode = mode;
      vmState.step = 5;
      vmState.examChecked = false;
      vmState.inputs = {};
    },
    list: [
      { id: 'vm-translate', name: 'Lab 1 · TLB+页表+Cache 翻译', ch: 'Ch 9 明牌必考', render: renderVMLab },
      { id: 'fork-graph', name: 'Lab 2 · fork() 进程图裁判', ch: 'Ch 8 进程控制', render: renderForkLab },
      { id: 'fd-table', name: 'Lab 3 · 描述符表 & 打开文件表', ch: 'Ch 10 往年大题', render: renderFdLab },
      { id: 'progress-graph', name: 'Lab 4 · 进度图 & 禁止区绘制', ch: 'Ch 12 必考画图', render: renderProgressGraphLab },
      { id: 'net-sync', name: 'Lab 5 · Socket & 生产者-消费者死锁', ch: 'Ch 11 & 12', render: renderNetSyncLab }
    ]
  };
})();
