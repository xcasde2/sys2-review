/* ==========================================================================
   Main Application Controller — 系统基础 2 期末互动复习平台
   Views: overview | chapters | labs | code | quiz (practice + 120-min mock)
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'sys2_review_progress_v1';

  const DATA = window.SYS2_DATA;
  const LABS = window.SYS2_LABS.list;

  // Persistent state
  let progress = loadProgress();

  // Ephemeral UI state
  const state = {
    view: 'overview',
    activeChapter: 'ch8',
    activeLab: 'vm-translate',
    activeCodeId: DATA.codeStudies[0].id,
    codeClozeMode: false,
    activeCodeLine: null,
    revealedClozes: new Set(),
    revealedCodeQs: new Set(),
    revealedConfusions: new Set(),

    // Quiz filter state
    quizSource: 'all', // 'all' | 'hw' | 'exam'
    quizChapter: 'all',
    quizType: 'all',
    quizOnlyWrong: false,
    quizStudyMode: false, // show answers immediately (背题模式)
    draftFill: {},
    draftMulti: {},       // qId -> number[]
    draftMultiFill: {},   // qId -> { b1: '', ... }
    revealedBig: new Set(),

    // Mock Exam mode (strictly 20 MCQ + 10 Fill + 5 Big, 4+2+1 per chapter!)
    mockActive: false,
    mockSubmitted: false,
    mockQuestions: [],
    mockAnswers: {},
    mockBigSelf: {},
    mockSecondsLeft: 120 * 60,
    mockTimerId: null
  };

  function defaultProgress() {
    return {
      masteredTopics: {},   // topicId: true
      quizAnswered: {},     // qId: { correct: bool, userVal: any }
      wrongBook: {}         // qId: true
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...defaultProgress(), ...parsed };
      }
    } catch (e) {}
    return defaultProgress();
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {}
    updateStatsUI();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function totalTopicCount() {
    return DATA.chapters.reduce((acc, ch) => acc + ch.topics.length, 0);
  }

  function updateStatsUI() {
    const totalTopics = totalTopicCount();
    const masteredCount = Object.keys(progress.masteredTopics).filter(k => progress.masteredTopics[k]).length;

    const answeredEntries = Object.values(progress.quizAnswered);
    const totalAns = answeredEntries.length;
    const correctAns = answeredEntries.filter(a => a.correct).length;
    const wrongCount = Object.keys(progress.wrongBook).filter(k => progress.wrongBook[k]).length;

    const topicPct = totalTopics ? Math.round((masteredCount / totalTopics) * 100) : 0;
    const quizPct = DATA.questions.length ? Math.round((correctAns / DATA.questions.length) * 100) : 0;
    const overallPct = Math.round(topicPct * 0.5 + quizPct * 0.5);

    const elMastered = document.getElementById('stat-mastered');
    const elAcc = document.getElementById('stat-quiz-acc');
    const elWrong = document.getElementById('stat-wrong');
    const elBar = document.getElementById('sidebar-progress-fill');
    const elChip = document.getElementById('global-progress-text');

    if (elMastered) elMastered.textContent = `${masteredCount} / ${totalTopics}`;
    if (elAcc) elAcc.textContent = totalAns ? `${Math.round((correctAns / totalAns) * 100)}%` : '—';
    if (elWrong) elWrong.textContent = String(wrongCount);
    if (elBar) elBar.style.width = `${overallPct}%`;
    if (elChip) elChip.textContent = `掌握 ${overallPct}%`;
  }

  /* ---------- Navigation & Drawer ---------- */
  function setView(view, opts = {}) {
    state.view = view;
    if (opts.chapter) state.activeChapter = opts.chapter;
    if (opts.lab) state.activeLab = opts.lab;
    if (opts.codeId) {
      state.activeCodeId = opts.codeId;
      state.activeCodeLine = null;
      state.revealedClozes = new Set();
    }
    if (opts.quizSource !== undefined) state.quizSource = opts.quizSource;
    if (opts.quizChapter !== undefined) state.quizChapter = opts.quizChapter;
    if (opts.quizType !== undefined) state.quizType = opts.quizType;

    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });

    closeMobileDrawer();
    renderSidebar();
    renderMain();

    if (opts.scrollToId) {
      setTimeout(() => {
        const target = document.getElementById(opts.scrollToId);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  function closeMobileDrawer() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('drawer-backdrop').classList.add('hidden');
  }

  /* ---------- Sidebar Rendering ---------- */
  function renderSidebar() {
    const el = document.getElementById('sidebar-content');
    if (state.view === 'overview') {
      el.innerHTML = `
        <div class="sidebar-group-title">考试全景导航</div>
        <button class="sidebar-item active" data-jump-anchor="sec-blueprint"><span>考试蓝图与题型权重</span><span class="sidebar-item-meta">20%×5</span></button>
        <button class="sidebar-item" data-jump-anchor="sec-principles"><span>复习铁律与避坑清单</span><span class="sidebar-item-meta">🚫必看</span></button>
        <button class="sidebar-item" data-jump-anchor="sec-confusions"><span>6 组高频易混速辨</span><span class="sidebar-item-meta">自测</span></button>
        <button class="sidebar-item" data-jump-anchor="sec-labs-entry"><span>五大必考大题直达</span><span class="sidebar-item-meta">5 Labs</span></button>
        <div class="sidebar-group-title">直达各章知识</div>
        ${DATA.chapters.map(ch => {
          const done = ch.topics.filter(t => progress.masteredTopics[t.id]).length;
          return `<button class="sidebar-item" data-goto-ch="${ch.id}">
            <span>${ch.num} ${ch.title.split('（')[0]}</span>
            <span class="sidebar-item-meta">${done}/${ch.topics.length}</span>
          </button>`;
        }).join('')}
      `;
      el.querySelectorAll('[data-jump-anchor]').forEach(b => {
        b.onclick = () => {
          closeMobileDrawer();
          const t = document.getElementById(b.dataset.jumpAnchor);
          if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };
      });
      el.querySelectorAll('[data-goto-ch]').forEach(b => {
        b.onclick = () => setView('chapters', { chapter: b.dataset.gotoCh });
      });
    } else if (state.view === 'chapters') {
      el.innerHTML = `
        <div class="sidebar-group-title">五章知识精讲（各占 20%）</div>
        ${DATA.chapters.map(ch => {
          const done = ch.topics.filter(t => progress.masteredTopics[t.id]).length;
          const active = ch.id === state.activeChapter;
          return `
            <button class="sidebar-item ${active ? 'active' : ''}" data-ch="${ch.id}">
              <span>${ch.num} · ${ch.title.split('（')[0]}</span>
              <span class="sidebar-item-meta">${done}/${ch.topics.length}</span>
            </button>
            ${active ? ch.topics.map(t => `
              <button class="sidebar-item" style="padding-left:20px;font-size:12.5px;" data-topic-jump="${t.id}">
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${progress.masteredTopics[t.id] ? '✓ ' : '· '}${t.title}</span>
              </button>
            `).join('') : ''}
          `;
        }).join('')}
      `;
      el.querySelectorAll('[data-ch]').forEach(b => {
        b.onclick = () => setView('chapters', { chapter: b.dataset.ch });
      });
      el.querySelectorAll('[data-topic-jump]').forEach(b => {
        b.onclick = () => {
          closeMobileDrawer();
          const t = document.getElementById(b.dataset.topicJump);
          if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };
      });
    } else if (state.view === 'labs') {
      el.innerHTML = `
        <div class="sidebar-group-title">五大必考交互实验台</div>
        ${LABS.map(lab => `
          <button class="sidebar-item ${lab.id === state.activeLab ? 'active' : ''}" data-lab="${lab.id}">
            <span>${lab.name}</span>
            <span class="sidebar-item-meta">${lab.ch.split(' ')[0]} ${lab.ch.split(' ')[1] || ''}</span>
          </button>
        `).join('')}
      `;
      el.querySelectorAll('[data-lab]').forEach(b => {
        b.onclick = () => setView('labs', { lab: b.dataset.lab });
      });
    } else if (state.view === 'code') {
      el.innerHTML = `
        <div class="sidebar-group-title">课件与实验 ${DATA.codeStudies.length} 篇核心源码</div>
        ${DATA.codeStudies.map(cs => `
          <button class="sidebar-item ${cs.id === state.activeCodeId ? 'active' : ''}" data-codeid="${cs.id}">
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${cs.hot ? '🔥 ' : ''}${cs.title.split('：')[0]}</span>
            <span class="sidebar-item-meta">${cs.chapter.replace('ch', 'Ch')}</span>
          </button>
        `).join('')}
      `;
      el.querySelectorAll('[data-codeid]').forEach(b => {
        b.onclick = () => setView('code', { codeId: b.dataset.codeid });
      });
    } else if (state.view === 'quiz') {
      const wrongCount = Object.keys(progress.wrongBook).filter(k => progress.wrongBook[k]).length;
      const hwCount = DATA.questions.filter(q => q.source === 'hw').length;
      el.innerHTML = `
        <div class="sidebar-group-title">刷题模式</div>
        <button class="sidebar-item ${!state.mockActive && !state.quizOnlyWrong && state.quizSource === 'hw' ? 'active' : ''}" id="sb-quiz-hw">
          <span>🔥 平时作业原题</span><span class="sidebar-item-meta">${hwCount}题</span>
        </button>
        <button class="sidebar-item ${!state.mockActive && !state.quizOnlyWrong && state.quizSource === 'all' ? 'active' : ''}" id="sb-quiz-all">
          <span>全部题库（作业+模拟）</span><span class="sidebar-item-meta">${DATA.questions.length}题</span>
        </button>
        <button class="sidebar-item ${!state.mockActive && state.quizOnlyWrong ? 'active' : ''}" id="sb-quiz-wrong">
          <span>我的错题本</span><span class="sidebar-item-meta">${wrongCount}题</span>
        </button>
        <button class="sidebar-item ${state.mockActive ? 'active' : ''}" id="sb-quiz-mock">
          <span>⏱ 120 分钟期末模拟卷</span><span class="sidebar-item-meta">35题</span>
        </button>
        <div class="sidebar-group-title">按章节速刷</div>
        ${DATA.chapters.map(ch => {
          const qs = DATA.questions.filter(q => q.chapter === ch.id && (state.quizSource === 'all' || q.source === state.quizSource));
          const done = qs.filter(q => progress.quizAnswered[q.id]?.correct).length;
          return `<button class="sidebar-item ${!state.mockActive && state.quizChapter === ch.id ? 'active' : ''}" data-qch="${ch.id}">
            <span>${ch.num} ${ch.title.split('（')[0]}</span>
            <span class="sidebar-item-meta">${done}/${qs.length}</span>
          </button>`;
        }).join('')}
      `;
      el.querySelector('#sb-quiz-hw').onclick = () => { stopMockIfNeeded(); state.quizOnlyWrong = false; state.quizSource = 'hw'; state.quizChapter = 'all'; state.quizType = 'all'; renderSidebar(); renderMain(); closeMobileDrawer(); };
      el.querySelector('#sb-quiz-all').onclick = () => { stopMockIfNeeded(); state.quizOnlyWrong = false; state.quizSource = 'all'; state.quizChapter = 'all'; state.quizType = 'all'; renderSidebar(); renderMain(); closeMobileDrawer(); };
      el.querySelector('#sb-quiz-wrong').onclick = () => { stopMockIfNeeded(); state.quizOnlyWrong = true; state.quizSource = 'all'; state.quizChapter = 'all'; renderSidebar(); renderMain(); closeMobileDrawer(); };
      el.querySelector('#sb-quiz-mock').onclick = () => { startMockExam(); closeMobileDrawer(); };
      el.querySelectorAll('[data-qch]').forEach(b => {
        b.onclick = () => { stopMockIfNeeded(); state.quizOnlyWrong = false; state.quizChapter = b.dataset.qch; renderSidebar(); renderMain(); closeMobileDrawer(); };
      });
    }
  }

  /* ---------- Main View Dispatcher ---------- */
  function renderMain() {
    const main = document.getElementById('main-content');
    if (state.view === 'overview') renderOverview(main);
    else if (state.view === 'chapters') renderChapter(main);
    else if (state.view === 'labs') renderLabs(main);
    else if (state.view === 'code') renderCodeStudy(main);
    else if (state.view === 'quiz') renderQuiz(main);
  }

  /* ---------- VIEW 1: Overview ---------- */
  function renderOverview(main) {
    const m = DATA.examMeta;
    const hwCount = DATA.questions.filter(q => q.source === 'hw').length;
    main.innerHTML = `
      <div class="page-header">
        <div class="page-kicker">Tianjin University · CS:APP Ch 8–12 Final Review</div>
        <h1>系统基础 2 期末考试交互式复习平台</h1>
        <p class="page-subtitle">结合 12 份课堂课件 PDF、《系统2期末考试复习重点梳理》以及 5 章平时练习原题（${hwCount} 题）构建：覆盖全部必考知识与代码分析，剔除明确不考范围，并内置 5 个必考大题交互实验台与 120 分钟全真模拟卷。</p>
      </div>

      <section id="sec-blueprint">
        <div class="exam-blueprint">
          <div class="blueprint-stat">
            <div class="label">考试时间 & 答疑</div>
            <div class="value">1 月 9 日</div>
            <div class="hint">时长 120 分钟 · 1月8日下午答疑</div>
          </div>
          <div class="blueprint-stat">
            <div class="label">卷面题型结构</div>
            <div class="value">20 + 10 + 5</div>
            <div class="hint">单选20 · 填空10 · 综合大题5</div>
          </div>
          <div class="blueprint-stat">
            <div class="label">章节分值权重</div>
            <div class="value">每章 20%</div>
            <div class="hint">Ch 8–12 完全平均，无一章可跳</div>
          </div>
          <div class="blueprint-stat">
            <div class="label">总评与考场提醒</div>
            <div class="value">期末占 40%</div>
            <div class="hint">作业20%+实验40% · 务必带 2B 铅笔</div>
          </div>
        </div>

        <div class="card weight-bar-card">
          <div class="card-header" style="margin-bottom:4px;flex-wrap:wrap;">
            <h2 class="card-title">五章 20% 均分全景（点击任意章进入精讲）</h2>
            <div class="btn-row">
              <button class="btn btn-amber btn-sm" id="ov-open-hw">🔥 刷 5 章平时作业原题 (${hwCount} 题)</button>
              <button class="btn btn-primary btn-sm" id="ov-start-mock">开始 120 分钟全真模拟卷</button>
            </div>
          </div>
          <div class="chapter-weight-bar">
            ${DATA.chapters.map(ch => {
              const mastered = ch.topics.filter(t => progress.masteredTopics[t.id]).length;
              return `
                <button class="chapter-weight-seg" data-open-ch="${ch.id}">
                  <div class="ch-num">${ch.num} · ${ch.weight}</div>
                  <div class="ch-name">${ch.title}</div>
                  <div class="ch-meta">4单选 + 2填空 + 1大题</div>
                  <div class="ch-meta" style="color:var(--emerald);font-weight:600;margin-top:4px;">已掌握 ${mastered}/${ch.topics.length} 节</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </section>

      <section id="sec-principles" class="grid-2">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">核心复习铁律（老师反复强调）</h2>
            <span class="badge badge-code">命题风格</span>
          </div>
          <ul class="bullet-list">
            ${m.principles.map(p => `<li>${p}</li>`).join('')}
          </ul>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">明确“不考 / 略过”避坑清单</h2>
            <span class="badge badge-skip">🚫 省时必看</span>
          </div>
          <ul class="bullet-list">
            ${m.exclusions.map(ex => `<li><strong>${ex.chapter}：</strong>${ex.item}</li>`).join('')}
          </ul>
        </div>
      </section>

      <section id="sec-labs-entry">
        <h2 class="section-heading">五大必考大题交互实验台 <span class="badge badge-hot">动手练到满分</span></h2>
        <div class="grid-3">
          ${m.bigFiveLabs.map(item => `
            <button class="lab-shortcut" data-open-lab="${item.labId}">
              <div>
                <span class="badge ${item.labId === 'vm-translate' ? 'badge-skip' : 'badge-hot'}">${item.ch}</span>
                <h3>${item.title}</h3>
                <p>${item.desc}</p>
              </div>
              <div style="font-size:12.5px;font-weight:700;color:var(--primary);">进入交互实验台 →</div>
            </button>
          `).join('')}
          <button class="lab-shortcut" id="ov-open-code">
            <div>
              <span class="badge badge-code">全卷代码阅读题</span>
              <h3>${DATA.codeStudies.length} 篇课件与实验核心源码精读</h3>
              <p>覆盖 Shell procmask2、mmapcopy、rio_readn、tiny.c、echoservert、sbuf、rw1、sharing.c，支持一键「遮挡考眼」自测。</p>
            </div>
            <div style="font-size:12.5px;font-weight:700;color:var(--primary);">进入代码精读 →</div>
          </button>
        </div>
      </section>

      <section id="sec-confusions">
        <h2 class="section-heading">6 组高频易混概念速辨 <span class="badge badge-neutral">点击卡片翻转检验</span></h2>
        <div class="grid-2">
          ${m.confusions.map(c => {
            const open = state.revealedConfusions.has(c.id);
            return `
              <div class="confusion-card" data-conf="${c.id}">
                <div class="confusion-pair">
                  <span>${c.pair}</span>
                  <span class="badge ${open ? 'badge-ok' : 'badge-hot'}">${open ? '已展开' : '点击自测'}</span>
                </div>
                <div style="font-size:12.5px;color:var(--ink-muted);margin-top:4px;">${c.short}</div>
                ${open ? `<div class="confusion-answer">${c.detail}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;

    main.querySelector('#ov-open-hw').onclick = () => {
      stopMockIfNeeded();
      state.quizOnlyWrong = false;
      setView('quiz', { quizSource: 'hw', quizChapter: 'all', quizType: 'all' });
    };
    main.querySelector('#ov-start-mock').onclick = () => { setView('quiz'); startMockExam(); };
    main.querySelector('#ov-open-code').onclick = () => setView('code');
    main.querySelectorAll('[data-open-ch]').forEach(b => {
      b.onclick = () => setView('chapters', { chapter: b.dataset.openCh });
    });
    main.querySelectorAll('[data-open-lab]').forEach(b => {
      b.onclick = () => setView('labs', { lab: b.dataset.openLab });
    });
    main.querySelectorAll('[data-conf]').forEach(card => {
      card.onclick = () => {
        const id = card.dataset.conf;
        if (state.revealedConfusions.has(id)) state.revealedConfusions.delete(id);
        else state.revealedConfusions.add(id);
        renderOverview(main);
      };
    });
  }

  /* ---------- VIEW 2: Chapters Knowledge ---------- */
  function renderChapter(main) {
    const ch = DATA.chapters.find(c => c.id === state.activeChapter) || DATA.chapters[0];
    const masteredInCh = ch.topics.filter(t => progress.masteredTopics[t.id]).length;

    main.innerHTML = `
      <div class="page-header">
        <div class="page-kicker">${ch.num} · 考试占比 ${ch.weight} · 对应课件：${ch.slides}</div>
        <h1>${ch.num}：${ch.title}</h1>
        <p class="page-subtitle">${ch.summary}</p>
        <div class="btn-row" style="margin-top:14px;">
          <button class="btn btn-primary btn-sm" id="ch-goto-lab">打开本章对应交互实验台 →</button>
          <button class="btn btn-sm" id="ch-goto-quiz">刷本章专项题库 (${DATA.questions.filter(q => q.chapter === ch.id).length} 题)</button>
          <span class="badge badge-ok" style="margin-left:auto;">本章已掌握 ${masteredInCh} / ${ch.topics.length} 节</span>
        </div>
      </div>

      <div class="callout callout-danger" style="margin-top:0;">
        <strong>范围提醒：</strong>${ch.skipNote}
      </div>

      ${ch.topics.map(t => {
        const isDone = !!progress.masteredTopics[t.id];
        return `
          <article class="topic-card ${isDone ? 'mastered' : ''}" id="${t.id}">
            <div class="topic-head">
              <div class="topic-title-wrap">
                <div class="topic-title-row">
                  <h2 class="topic-title">${t.title}</h2>
                  ${(t.tags || []).map(tag => `<span class="badge badge-${tag.type}">${tag.text}</span>`).join('')}
                </div>
              </div>
              <button class="mastery-toggle ${isDone ? 'done' : ''}" data-master="${t.id}">
                ${isDone ? '✓ 已掌握' : '○ 标记掌握'}
              </button>
            </div>

            ${t.callout ? `
              <div class="callout callout-${t.callout.type}">
                <strong class="callout-label">${t.callout.label}</strong>
                ${t.callout.text}
              </div>
            ` : ''}

            ${t.diagram ? `
              <div class="diagram-box">
                ${t.diagram}
                ${t.diagramCaption ? `<div class="diagram-caption">${t.diagramCaption}</div>` : ''}
              </div>
            ` : ''}

            ${t.table ? `
              <div class="table-wrap">
                <table class="data-table">
                  <thead><tr>${t.table.headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
                  <tbody>${t.table.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
                </table>
              </div>
            ` : ''}

            <ul class="bullet-list">
              ${t.bullets.map(b => `<li>${b}</li>`).join('')}
            </ul>
          </article>
        `;
      }).join('')}
    `;

    main.querySelector('#ch-goto-lab').onclick = () => setView('labs', { lab: ch.relatedLab });
    main.querySelector('#ch-goto-quiz').onclick = () => {
      stopMockIfNeeded();
      state.quizOnlyWrong = false;
      setView('quiz', { quizChapter: ch.id, quizType: 'all' });
    };
    main.querySelectorAll('[data-master]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.master;
        progress.masteredTopics[id] = !progress.masteredTopics[id];
        saveProgress();
        renderSidebar();
        renderChapter(main);
      };
    });
  }

  /* ---------- VIEW 3: Interactive Labs ---------- */
  function renderLabs(main) {
    const active = LABS.find(l => l.id === state.activeLab) || LABS[0];
    main.innerHTML = `
      <div class="page-header">
        <div class="page-kicker">Interactive Exam Simulators · 五章必考大题实操</div>
        <h1>必考大题交互实验台</h1>
        <p class="page-subtitle">针对每章最难、分值最高的主观大题打造的可交互演练工具——动手指查表、走拓扑、调 fd 指针、画禁止区，彻底消灭考场低级失误。</p>
      </div>

      <div class="lab-tabs">
        ${LABS.map(l => `<button class="lab-pill ${l.id === active.id ? 'active' : ''}" data-labtab="${l.id}">${l.name}</button>`).join('')}
      </div>
      <div id="lab-mount"></div>
    `;

    main.querySelectorAll('[data-labtab]').forEach(b => {
      b.onclick = () => setView('labs', { lab: b.dataset.labtab });
    });

    active.render(main.querySelector('#lab-mount'));
  }

  /* ---------- VIEW 4: Annotated Code Walkthroughs ---------- */
  function renderCodeStudy(main) {
    const cs = DATA.codeStudies.find(c => c.id === state.activeCodeId) || DATA.codeStudies[0];
    const annByLine = {};
    cs.annotations.forEach(a => { annByLine[a.line] = a; });

    function formatLine(rawLine, lineIdx) {
      let html = escapeHtml(rawLine);
      if (state.codeClozeMode && cs.clozes && cs.clozes.length) {
        cs.clozes.forEach((tok, tIdx) => {
          const escTok = escapeHtml(tok);
          const cid = `${cs.id}-${lineIdx}-${tIdx}`;
          const rev = state.revealedClozes.has(cid);
          if (html.includes(escTok)) {
            html = html.split(escTok).join(`<span class="cloze-mask ${rev ? 'revealed' : ''}" data-cloze="${cid}" title="点击揭晓考眼">${escTok}</span>`);
          }
        });
      }
      return html;
    }

    main.innerHTML = `
      <div class="page-header">
        <div class="page-kicker">${cs.chapterLabel} · ${cs.source}</div>
        <h1>${cs.title}</h1>
        <p class="page-subtitle">${cs.summary}</p>
        <div class="btn-row" style="margin-top:12px;">
          <button class="btn btn-sm ${state.codeClozeMode ? 'btn-amber' : 'btn-primary'}" id="btn-toggle-cloze">
            ${state.codeClozeMode ? '👁️ 退出“遮挡考眼”模式' : '🎯 开启“遮挡考眼”自测模式'}
          </button>
          ${state.codeClozeMode ? `<button class="btn btn-sm" id="btn-reveal-all-cloze">显示全部考眼</button>` : ''}
          <span style="font-size:12.5px;color:var(--ink-muted);">提示：点击左侧蓝边高亮代码行，可联动聚焦右侧考点解析</span>
        </div>
      </div>

      <div class="code-layout">
        <div class="code-panel">
          <div class="code-panel-bar">
            <span>${cs.source}</span>
            <span>${cs.annotations.length} 处考眼批注</span>
          </div>
          <div class="code-lines">
            ${cs.code.map((line, i) => {
              const ln = i + 1;
              const hasAnn = !!annByLine[ln];
              const isAct = state.activeCodeLine === ln;
              return `
                <div class="code-line ${hasAnn ? 'annotated' : ''} ${isAct ? 'active' : ''}" ${hasAnn ? `data-codeln="${ln}"` : ''}>
                  <span class="code-ln">${ln}</span>
                  <span class="code-txt">${formatLine(line, ln)}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="annotation-sidebar">
          <div style="font-size:13px;font-weight:700;color:var(--ink-secondary);padding:0 2px;">逐行考眼精讲</div>
          ${cs.annotations.map(a => `
            <div class="ann-item ${state.activeCodeLine === a.line ? 'active' : ''}" data-annln="${a.line}">
              <div class="ann-line-tag">第 ${a.line} 行</div>
              <div class="ann-text">${a.text}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card" style="margin-top:20px;">
        <div class="card-header">
          <h2 class="card-title">代码阅读快问（模拟卷面代码分析题）</h2>
          <span class="badge badge-code">点击展开参考解析</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${cs.questions.map((q, idx) => {
            const qKey = `${cs.id}-q${idx}`;
            const open = state.revealedCodeQs.has(qKey);
            return `
              <div style="border:1px solid var(--border);border-radius:10px;padding:14px 16px;background:var(--bg-inset);">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                  <div style="font-weight:600;font-size:14.5px;">Q${idx + 1}. ${q.q}</div>
                  <button class="btn btn-sm" data-codeq="${qKey}">${open ? '收起答案' : '查看解析'}</button>
                </div>
                ${open ? `<div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--border-strong);font-size:13.5px;color:var(--ink-secondary);">${q.a}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    main.querySelector('#btn-toggle-cloze').onclick = () => {
      state.codeClozeMode = !state.codeClozeMode;
      state.revealedClozes = new Set();
      renderCodeStudy(main);
    };
    const revAll = main.querySelector('#btn-reveal-all-cloze');
    if (revAll) {
      revAll.onclick = () => {
        main.querySelectorAll('[data-cloze]').forEach(el => state.revealedClozes.add(el.dataset.cloze));
        renderCodeStudy(main);
      };
    }
    main.querySelectorAll('[data-cloze]').forEach(el => {
      el.onclick = (e) => {
        e.stopPropagation();
        const k = el.dataset.cloze;
        if (state.revealedClozes.has(k)) state.revealedClozes.delete(k);
        else state.revealedClozes.add(k);
        renderCodeStudy(main);
      };
    });
    main.querySelectorAll('[data-codeln], [data-annln]').forEach(el => {
      el.onclick = () => {
        const ln = parseInt(el.dataset.codeln || el.dataset.annln, 10);
        state.activeCodeLine = (state.activeCodeLine === ln) ? null : ln;
        renderCodeStudy(main);
      };
    });
    main.querySelectorAll('[data-codeq]').forEach(btn => {
      btn.onclick = () => {
        const k = btn.dataset.codeq;
        if (state.revealedCodeQs.has(k)) state.revealedCodeQs.delete(k);
        else state.revealedCodeQs.add(k);
        renderCodeStudy(main);
      };
    });
  }

  /* ---------- VIEW 5: Quiz Bank & 120-min Mock Exam ---------- */
  function stopMockIfNeeded() {
    if (state.mockTimerId) {
      clearInterval(state.mockTimerId);
      state.mockTimerId = null;
    }
    state.mockActive = false;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function startMockExam() {
    stopMockIfNeeded();
    // Strictly 20% per chapter: per chapter pick 4 MCQ + 2 Fill + 1 Big = 35 questions!
    const chIds = ['ch8', 'ch9', 'ch10', 'ch11', 'ch12'];
    const mcqs = [], fills = [], bigs = [];
    chIds.forEach(cid => {
      mcqs.push(...shuffle(DATA.questions.filter(q => q.chapter === cid && q.type === 'mcq')).slice(0, 4));
      fills.push(...shuffle(DATA.questions.filter(q => q.chapter === cid && q.type === 'fill')).slice(0, 2));
      bigs.push(...shuffle(DATA.questions.filter(q => q.chapter === cid && q.type === 'big')).slice(0, 1));
    });
    state.mockActive = true;
    state.mockSubmitted = false;
    state.mockQuestions = [...mcqs, ...fills, ...bigs];
    state.mockAnswers = {};
    state.mockBigSelf = {};
    state.mockSecondsLeft = 120 * 60;
    state.mockTimerId = setInterval(() => {
      state.mockSecondsLeft = Math.max(0, state.mockSecondsLeft - 1);
      const tEl = document.getElementById('mock-timer-val');
      if (tEl) tEl.textContent = formatTime(state.mockSecondsLeft);
      if (state.mockSecondsLeft === 0 && !state.mockSubmitted) {
        submitMockExam();
      }
    }, 1000);
    renderSidebar();
    renderMain();
  }

  function formatTime(sec) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function checkFillCorrect(q, raw) {
    const norm = (raw || '').trim().toLowerCase().replace(/\s+/g, '');
    if (!norm) return false;
    return q.answers.some(ans => ans.toLowerCase().replace(/\s+/g, '') === norm);
  }

  function submitMockExam() {
    if (state.mockTimerId) {
      clearInterval(state.mockTimerId);
      state.mockTimerId = null;
    }
    state.mockSubmitted = true;

    let mcqOk = 0, fillOk = 0;
    const chScore = { ch8: { ok: 0, tot: 0 }, ch9: { ok: 0, tot: 0 }, ch10: { ok: 0, tot: 0 }, ch11: { ok: 0, tot: 0 }, ch12: { ok: 0, tot: 0 } };

    state.mockQuestions.forEach(q => {
      if (q.type === 'mcq') {
        chScore[q.chapter].tot++;
        const ok = state.mockAnswers[q.id] === q.answer;
        if (ok) { mcqOk++; chScore[q.chapter].ok++; }
        recordAnswer(q.id, ok, state.mockAnswers[q.id]);
      } else if (q.type === 'fill') {
        chScore[q.chapter].tot++;
        const ok = checkFillCorrect(q, state.mockAnswers[q.id]);
        if (ok) { fillOk++; chScore[q.chapter].ok++; }
        recordAnswer(q.id, ok, state.mockAnswers[q.id]);
      }
    });

    const objScore = mcqOk * 2 + fillOk * 2; // 20*2 + 10*2 = 60分客观题，大题40分自评
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
      <div class="callout ${objScore >= 48 ? 'callout-ok' : 'callout-warn'}" style="margin-top:0;">
        <strong class="callout-label">客观题自动评分：${objScore} / 60 分</strong>
        单选题对 <strong>${mcqOk} / 20</strong>（每题 2 分）· 填空题对 <strong>${fillOk} / 10</strong>（每题 2 分）。剩余 5 道综合大题（共 40 分）请关闭弹窗后对照标准采分点自评！
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>章节</th><th>客观题正确数</th><th>掌握度评估</th></tr></thead>
          <tbody>
            ${DATA.chapters.map(ch => {
              const s = chScore[ch.id];
              const pct = Math.round((s.ok / s.tot) * 100);
              return `<tr>
                <td><strong>${ch.num} ${ch.title.split('（')[0]}</strong></td>
                <td class="mono">${s.ok} / ${s.tot} (${pct}%)</td>
                <td><span class="badge ${pct >= 80 ? 'badge-ok' : (pct >= 50 ? 'badge-hot' : 'badge-skip')}">${pct >= 80 ? '稳健' : (pct >= 50 ? '需查漏' : '重点突破')}</span></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
      <p style="font-size:13px;color:var(--ink-secondary);">所有答错的客观题已自动收入「我的错题本」，方便考前二刷清零！</p>
      <div class="btn-row" style="justify-content:flex-end;">
        <button class="btn btn-primary" id="modal-ok-btn">查看逐题解析与大题采分点</button>
      </div>
    `;
    document.getElementById('modal-overlay').classList.remove('hidden');
    document.getElementById('modal-ok-btn').onclick = () => {
      document.getElementById('modal-overlay').classList.add('hidden');
    };
    renderMain();
  }

  function recordAnswer(qId, correct, userVal) {
    progress.quizAnswered[qId] = { correct, userVal };
    if (correct) delete progress.wrongBook[qId];
    else progress.wrongBook[qId] = true;
    saveProgress();
  }

  function normBlankVal(raw) {
    return (raw || '').trim().toUpperCase().replace(/^0X/, '').replace(/\s+/g, '');
  }

  function checkBlankMatch(blank, raw) {
    const val = normBlankVal(raw);
    if (!val) return false;
    return blank.answers.some(a => normBlankVal(a) === val);
  }

  function renderQuiz(main) {
    if (state.mockActive) {
      renderMockExamView(main);
      return;
    }

    const hwCount = DATA.questions.filter(q => q.source === 'hw').length;
    const examCount = DATA.questions.filter(q => q.source !== 'hw').length;

    const filtered = DATA.questions.filter(q => {
      if (state.quizSource !== 'all') {
        const src = q.source === 'hw' ? 'hw' : 'exam';
        if (src !== state.quizSource) return false;
      }
      if (state.quizChapter !== 'all' && q.chapter !== state.quizChapter) return false;
      if (state.quizType !== 'all') {
        if (state.quizType === 'fill') {
          if (q.type !== 'fill' && q.type !== 'multifill') return false;
        } else if (q.type !== state.quizType) {
          return false;
        }
      }
      if (state.quizOnlyWrong && !progress.wrongBook[q.id]) return false;
      return true;
    });

    const wrongCount = Object.keys(progress.wrongBook).filter(k => progress.wrongBook[k]).length;
    const titleText = state.quizOnlyWrong
      ? '我的错题本'
      : (state.quizSource === 'hw' ? `平时章节作业原题（${hwCount} 题）` : '期末全真题库与专项刷题');

    main.innerHTML = `
      <div class="page-header">
        <div class="page-kicker">Exam-Calibrated Practice Bank · 平时作业 ${hwCount} 题 + 模拟精选 ${examCount} 题</div>
        <h1>${titleText}</h1>
        <p class="page-subtitle">完整收录 5 章平时练习原题（含单选、多选、第 9 章 16 空大端 short 地址翻译大题与第 12 章进度图避死锁题）以及考纲精选模拟题，自动记录错题，支持一键开启 120 分钟 20% 均分全真模拟卷。</p>
      </div>

      <div class="quiz-toolbar" style="flex-direction:column;align-items:stretch;gap:10px;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
          <div class="filter-group">
            <button class="chip-btn ${state.quizSource === 'all' ? 'active' : ''}" data-qsrc="all">全部 (${DATA.questions.length})</button>
            <button class="chip-btn ${state.quizSource === 'hw' ? 'active' : ''}" data-qsrc="hw">🔥 平时作业原题 (${hwCount})</button>
            <button class="chip-btn ${state.quizSource === 'exam' ? 'active' : ''}" data-qsrc="exam">考纲模拟题 (${examCount})</button>
          </div>
          <div class="filter-group">
            <button class="btn btn-sm ${state.quizStudyMode ? 'btn-amber' : ''}" id="btn-study-mode">${state.quizStudyMode ? '📖 背题模式：开' : '📖 答案解析分离'}</button>
            <button class="btn btn-sm ${state.quizOnlyWrong ? 'btn-primary' : ''}" id="btn-wrong-filter">错题本 (${wrongCount})</button>
            <button class="btn btn-primary btn-sm" id="btn-launch-mock">⏱ 开启全真模拟卷</button>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding-top:8px;border-top:1px solid var(--border);">
          <div class="filter-group">
            <button class="chip-btn ${state.quizChapter === 'all' ? 'active' : ''}" data-qchf="all">全部章节</button>
            ${DATA.chapters.map(c => `<button class="chip-btn ${state.quizChapter === c.id ? 'active' : ''}" data-qchf="${c.id}">${c.num}</button>`).join('')}
          </div>
          <div class="filter-group">
            <button class="chip-btn ${state.quizType === 'all' ? 'active' : ''}" data-qtf="all">全题型 (${filtered.length})</button>
            <button class="chip-btn ${state.quizType === 'mcq' ? 'active' : ''}" data-qtf="mcq">单选</button>
            <button class="chip-btn ${state.quizType === 'multi' ? 'active' : ''}" data-qtf="multi">多选</button>
            <button class="chip-btn ${state.quizType === 'fill' ? 'active' : ''}" data-qtf="fill">填空</button>
            <button class="chip-btn ${state.quizType === 'big' ? 'active' : ''}" data-qtf="big">综合大题</button>
          </div>
        </div>
      </div>

      ${filtered.length === 0 ? `
        <div class="card" style="text-align:center;padding:40px 20px;">
          <h3 style="margin:0 0 8px;">当前筛选下暂无题目</h3>
          <p style="color:var(--ink-secondary);margin:0 0 14px;">${state.quizOnlyWrong ? '太棒了，你的错题本已清空！' : '请切换来源、章节或题型筛选条件。'}</p>
          <button class="btn btn-primary btn-sm" id="btn-reset-qfilter">查看全部题库</button>
        </div>
      ` : filtered.map((q, idx) => renderQuestionCard(q, idx + 1, false)).join('')}
    `;

    bindQuizToolbar(main);
    bindQuestionInteractions(main, false);
  }

  function renderMockExamView(main) {
    const answeredObj = state.mockQuestions.filter(q => q.type !== 'big' && state.mockAnswers[q.id] !== undefined && state.mockAnswers[q.id] !== '').length;
    main.innerHTML = `
      <div class="mock-banner">
        <div>
          <div style="font-size:12px;opacity:0.85;">完全仿真 1 月 9 日考卷结构 · Ch 8–12 每章严格占 20%（4单选 + 2填空 + 1大题，含平时作业原题池随机抽题）</div>
          <h1 style="margin:4px 0 0;font-size:21px;">系统基础 2 全真模拟卷（35 题）</h1>
        </div>
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
          <div style="text-align:right;">
            <div style="font-size:11px;opacity:0.8;">剩余时间 · 客观题已答 ${answeredObj}/30</div>
            <div class="mock-timer" id="mock-timer-val">${formatTime(state.mockSecondsLeft)}</div>
          </div>
          ${!state.mockSubmitted
            ? `<button class="btn btn-amber" id="btn-submit-mock">交卷并自动评分</button>`
            : `<button class="btn btn-amber" id="btn-retry-mock">重新抽卷再测</button>`}
          <button class="btn btn-sm" style="color:#171A21;" id="btn-exit-mock">退出模考</button>
        </div>
      </div>

      <h2 class="section-heading">一、单项选择题（共 20 题，每题 2 分，共 40 分）</h2>
      ${state.mockQuestions.slice(0, 20).map((q, i) => renderQuestionCard(q, i + 1, true)).join('')}

      <h2 class="section-heading">二、填空题（共 10 题，每题 2 分，共 20 分）</h2>
      ${state.mockQuestions.slice(20, 30).map((q, i) => renderQuestionCard(q, i + 1, true)).join('')}

      <h2 class="section-heading">三、简答与综合大题（共 5 题，每章 1 题，共 40 分）</h2>
      ${state.mockQuestions.slice(30, 35).map((q, i) => renderQuestionCard(q, i + 1, true)).join('')}
    `;

    const subBtn = main.querySelector('#btn-submit-mock');
    if (subBtn) subBtn.onclick = submitMockExam;
    const retBtn = main.querySelector('#btn-retry-mock');
    if (retBtn) retBtn.onclick = startMockExam;
    main.querySelector('#btn-exit-mock').onclick = () => { stopMockIfNeeded(); renderSidebar(); renderMain(); };

    bindQuestionInteractions(main, true);
  }

  function renderQuestionCard(q, displayNum, isMock) {
    const chLabel = DATA.chapters.find(c => c.id === q.chapter)?.num || q.chapter;
    const typeMap = { mcq: '单选', multi: '多选', fill: '填空', multifill: '16空综合填空', big: '综合大题' };
    const typeLabel = typeMap[q.type] || '题目';

    const rec = isMock
      ? (state.mockSubmitted ? { userVal: state.mockAnswers[q.id], correct: q.type === 'mcq' ? state.mockAnswers[q.id] === q.answer : checkFillCorrect(q, state.mockAnswers[q.id]) } : null)
      : progress.quizAnswered[q.id];

    const showExplain = isMock ? state.mockSubmitted : (state.quizStudyMode || !!rec || state.revealedBig.has(q.id));
    const currentSel = isMock ? state.mockAnswers[q.id] : rec?.userVal;

    let bodyHtml = '';
    if (q.type === 'mcq') {
      bodyHtml = `
        <div class="q-options">
          ${q.options.map((opt, oIdx) => {
            const keyChar = String.fromCharCode(65 + oIdx);
            const cleanOpt = opt.replace(/^[A-D]\.\s*/, '');
            let cls = '';
            if (showExplain) {
              if (oIdx === q.answer) cls = 'correct';
              else if (currentSel === oIdx) cls = 'wrong';
            } else if (currentSel === oIdx) {
              cls = 'selected';
            }
            return `
              <button class="q-option ${cls}" data-qopt="${q.id}" data-oidx="${oIdx}" ${isMock && state.mockSubmitted ? 'disabled' : ''}>
                <span class="q-opt-key">${keyChar}</span>
                <span>${escapeHtml(cleanOpt)}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (q.type === 'multi') {
      const picked = state.draftMulti[q.id] ?? (Array.isArray(rec?.userVal) ? rec.userVal : []);
      bodyHtml = `
        <div class="q-options">
          ${q.options.map((opt, oIdx) => {
            const keyChar = String.fromCharCode(65 + oIdx);
            const cleanOpt = opt.replace(/^[A-D]\.\s*/, '');
            const isPicked = picked.includes(oIdx);
            const isCorrectOpt = q.answer.includes(oIdx);
            let cls = '';
            if (showExplain) {
              if (isCorrectOpt && isPicked) cls = 'correct';
              else if (!isCorrectOpt && isPicked) cls = 'wrong';
              else if (isCorrectOpt) cls = 'correct';
            } else if (isPicked) {
              cls = 'selected';
            }
            return `
              <button class="q-option ${cls}" data-qmulti="${q.id}" data-oidx="${oIdx}">
                <span class="q-opt-key" style="border-radius:4px;">${isPicked ? '✓' : keyChar}</span>
                <span><strong>${keyChar}.</strong> ${escapeHtml(cleanOpt)}</span>
              </button>
            `;
          }).join('')}
        </div>
        <div class="btn-row" style="margin-top:10px;">
          <button class="btn btn-primary btn-sm" data-qmulti-check="${q.id}">提交多选答案</button>
          <span style="font-size:12.5px;color:var(--ink-muted);">多选题：选中全部正确项后点击提交</span>
        </div>
      `;
    } else if (q.type === 'fill') {
      const val = isMock ? (state.mockAnswers[q.id] || '') : (state.draftFill[q.id] ?? rec?.userVal ?? '');
      bodyHtml = `
        <div class="q-fill-row">
          <input class="q-fill-input mono" data-qfill="${q.id}" value="${escapeHtml(val)}" placeholder="在此输入答案..." ${isMock && state.mockSubmitted ? 'disabled' : ''} />
          ${!isMock ? `<button class="btn btn-primary btn-sm" data-qfill-check="${q.id}">核对答案</button>` : ''}
        </div>
      `;
    } else if (q.type === 'multifill') {
      const vals = state.draftMultiFill[q.id] || (rec && typeof rec.userVal === 'object' ? rec.userVal : {});
      const checked = !!rec;
      let okCount = 0;
      const fieldsHtml = q.blanks.map(b => {
        const v = vals[b.key] || '';
        let cls = '';
        if (checked) {
          const ok = checkBlankMatch(b, v);
          if (ok) okCount++;
          cls = ok ? 'is-correct' : 'is-wrong';
        }
        return `
          <div class="vm-field">
            <label for="mf-${q.id}-${b.key}">${escapeHtml(b.label)}</label>
            <input id="mf-${q.id}-${b.key}" class="${cls}" data-qmf="${q.id}" data-bkey="${b.key}" value="${escapeHtml(v)}" placeholder="${state.quizStudyMode ? b.display : ''}" />
            ${(checked && cls === 'is-wrong') || state.quizStudyMode ? `<small style="color:${state.quizStudyMode && !checked ? 'var(--emerald)' : 'var(--crimson)'};font-family:var(--font-mono);font-size:11px;">正解: ${escapeHtml(b.display)}</small>` : ''}
          </div>
        `;
      }).join('');
      bodyHtml = `
        <div style="background:var(--bg-inset);border:1px solid var(--border);border-radius:10px;padding:14px;margin:10px 0;">
          <div class="btn-row" style="margin-bottom:10px;justify-content:space-between;">
            <span style="font-size:12.5px;color:var(--ink-secondary);">对照 Lab 1 三张完全一致的硬件原表逐空填写（不写 0x）：</span>
            ${q.labJump ? `<button class="btn btn-amber btn-sm" data-labjump="${q.id}">🔬 打开 Lab 1 原表与 0x036A 大端 short 演示 →</button>` : ''}
          </div>
          <div class="vm-inputs-grid">${fieldsHtml}</div>
          <div class="btn-row">
            <button class="btn btn-primary btn-sm" data-qmf-check="${q.id}">一键批改 16 空</button>
            <button class="btn btn-sm" data-qmf-clear="${q.id}">清空重填</button>
            ${checked ? `<span class="badge ${okCount === q.blanks.length ? 'badge-ok' : 'badge-hot'}">得分：${okCount} / ${q.blanks.length} 空</span>` : ''}
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="btn-row">
          <button class="btn btn-sm ${showExplain ? '' : 'btn-primary'}" data-qbig-toggle="${q.id}">${showExplain ? '收起标准采分点' : '展开参考答案与采分点'}</button>
          ${!isMock ? `
            <button class="btn btn-sm ${rec?.correct ? 'btn-primary' : ''}" data-qbig-mark="${q.id}" data-ok="true">✓ 已掌握</button>
            <button class="btn btn-sm ${rec && !rec.correct ? 'btn-amber' : ''}" data-qbig-mark="${q.id}" data-ok="false">加入错题本重练</button>
          ` : ''}
        </div>
      `;
    }

    let explainHtml = '';
    if (showExplain) {
      if (q.type === 'big') {
        explainHtml = `
          <div class="q-explain">
            <div class="q-explain-title" style="color:var(--primary);">📋 标准参考答案与采分点</div>
            <ul class="bullet-list" style="margin:4px 0 0;">
              ${q.rubric.map(r => `<li>${escapeHtml(r)}</li>`).join('')}
            </ul>
          </div>
        `;
      } else {
        const statusStr = rec
          ? (rec.correct ? '<span style="color:var(--emerald);">✅ 回答正确！</span>' : '<span style="color:var(--crimson);">❌ 回答有误（已收录错题本）</span>')
          : '<span style="color:var(--primary);">📖 参考解析</span>';
        let ansStr = '';
        if (q.type === 'mcq') ansStr = `正确答案：${String.fromCharCode(65 + q.answer)}`;
        else if (q.type === 'multi') ansStr = `正确答案：${q.answer.map(i => String.fromCharCode(65 + i)).join('、')}`;
        else if (q.type === 'multifill') ansStr = `16 空标准答案：${q.blanks.map(b => b.display).join(' / ')}`;
        else ansStr = `参考答案：${q.displayAnswer}`;
        explainHtml = `
          <div class="q-explain">
            <div class="q-explain-title">${statusStr} <span class="badge badge-ok" style="white-space:normal;">${escapeHtml(ansStr)}</span></div>
            <div>${escapeHtml(q.explain)}</div>
          </div>
        `;
      }
    }

    return `
      <div class="q-card" id="card-${q.id}">
        <div class="q-meta">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="badge badge-code">${chLabel}</span>
            <span class="badge badge-neutral">${typeLabel} #${displayNum}</span>
            ${q.source === 'hw' ? `<span class="badge badge-ok">📝 ${escapeHtml(q.hwLabel || '平时作业原题')}</span>` : ''}
            ${q.hot ? '<span class="badge badge-hot">🔥 高频必考</span>' : ''}
          </div>
          ${!isMock && progress.wrongBook[q.id] ? '<span class="badge badge-skip">错题本中</span>' : ''}
        </div>
        <p class="q-stem" style="white-space:pre-line;">${escapeHtml(q.stem)}</p>
        ${q.svg ? `<div class="diagram-box" style="margin:10px 0 14px;">${q.svg}</div>` : ''}
        ${q.code ? `<pre class="q-code">${escapeHtml(q.code)}</pre>` : ''}
        ${bodyHtml}
        ${explainHtml}
      </div>
    `;
  }

  function bindQuizToolbar(main) {
    main.querySelectorAll('[data-qsrc]').forEach(b => {
      b.onclick = () => { state.quizSource = b.dataset.qsrc; state.quizOnlyWrong = false; renderSidebar(); renderMain(); };
    });
    main.querySelectorAll('[data-qchf]').forEach(b => {
      b.onclick = () => { state.quizChapter = b.dataset.qchf; renderSidebar(); renderMain(); };
    });
    main.querySelectorAll('[data-qtf]').forEach(b => {
      b.onclick = () => { state.quizType = b.dataset.qtf; renderMain(); };
    });
    const sm = main.querySelector('#btn-study-mode');
    if (sm) sm.onclick = () => { state.quizStudyMode = !state.quizStudyMode; renderMain(); };
    const wf = main.querySelector('#btn-wrong-filter');
    if (wf) wf.onclick = () => { state.quizOnlyWrong = !state.quizOnlyWrong; renderSidebar(); renderMain(); };
    const lm = main.querySelector('#btn-launch-mock');
    if (lm) lm.onclick = startMockExam;
    const rf = main.querySelector('#btn-reset-qfilter');
    if (rf) rf.onclick = () => { state.quizSource = 'all'; state.quizChapter = 'all'; state.quizType = 'all'; state.quizOnlyWrong = false; renderSidebar(); renderMain(); };
  }

  function bindQuestionInteractions(main, isMock) {
    main.querySelectorAll('[data-qopt]').forEach(btn => {
      btn.onclick = () => {
        const qId = btn.dataset.qopt;
        const oIdx = parseInt(btn.dataset.oidx, 10);
        if (isMock) {
          state.mockAnswers[qId] = oIdx;
          renderMain();
        } else {
          const q = DATA.questions.find(x => x.id === qId);
          recordAnswer(qId, oIdx === q.answer, oIdx);
          renderSidebar();
          renderMain();
        }
      };
    });

    main.querySelectorAll('[data-qmulti]').forEach(btn => {
      btn.onclick = () => {
        const qId = btn.dataset.qmulti;
        const oIdx = parseInt(btn.dataset.oidx, 10);
        const cur = new Set(state.draftMulti[qId] ?? (Array.isArray(progress.quizAnswered[qId]?.userVal) ? progress.quizAnswered[qId].userVal : []));
        if (cur.has(oIdx)) cur.delete(oIdx);
        else cur.add(oIdx);
        state.draftMulti[qId] = Array.from(cur).sort((a, b) => a - b);
        renderMain();
      };
    });

    main.querySelectorAll('[data-qmulti-check]').forEach(btn => {
      btn.onclick = () => {
        const qId = btn.dataset.qmultiCheck;
        const q = DATA.questions.find(x => x.id === qId);
        const picked = (state.draftMulti[qId] || []).slice().sort((a, b) => a - b);
        const expected = q.answer.slice().sort((a, b) => a - b);
        const ok = picked.length === expected.length && picked.every((v, i) => v === expected[i]);
        recordAnswer(qId, ok, picked);
        renderSidebar();
        renderMain();
      };
    });

    main.querySelectorAll('[data-qfill]').forEach(inp => {
      inp.oninput = () => {
        const qId = inp.dataset.qfill;
        if (isMock) state.mockAnswers[qId] = inp.value;
        else state.draftFill[qId] = inp.value;
      };
    });

    main.querySelectorAll('[data-qfill-check]').forEach(btn => {
      btn.onclick = () => {
        const qId = btn.dataset.qfillCheck;
        const q = DATA.questions.find(x => x.id === qId);
        const inp = main.querySelector(`[data-qfill="${qId}"]`);
        const val = inp ? inp.value.trim() : '';
        state.draftFill[qId] = val;
        recordAnswer(qId, checkFillCorrect(q, val), val);
        renderSidebar();
        renderMain();
      };
    });

    main.querySelectorAll('[data-qmf]').forEach(inp => {
      inp.oninput = () => {
        const qId = inp.dataset.qmf;
        const bkey = inp.dataset.bkey;
        state.draftMultiFill[qId] = state.draftMultiFill[qId] || {};
        state.draftMultiFill[qId][bkey] = inp.value;
      };
    });

    main.querySelectorAll('[data-qmf-check]').forEach(btn => {
      btn.onclick = () => {
        const qId = btn.dataset.qmfCheck;
        const q = DATA.questions.find(x => x.id === qId);
        const vals = {};
        main.querySelectorAll(`[data-qmf="${qId}"]`).forEach(el => { vals[el.dataset.bkey] = el.value.trim(); });
        state.draftMultiFill[qId] = vals;
        const allOk = q.blanks.every(b => checkBlankMatch(b, vals[b.key]));
        recordAnswer(qId, allOk, vals);
        renderSidebar();
        renderMain();
      };
    });

    main.querySelectorAll('[data-qmf-clear]').forEach(btn => {
      btn.onclick = () => {
        const qId = btn.dataset.qmfClear;
        state.draftMultiFill[qId] = {};
        delete progress.quizAnswered[qId];
        delete progress.wrongBook[qId];
        saveProgress();
        renderSidebar();
        renderMain();
      };
    });

    main.querySelectorAll('[data-labjump]').forEach(btn => {
      btn.onclick = () => {
        const q = DATA.questions.find(x => x.id === btn.dataset.labjump);
        if (q && q.labJump) {
          if (window.SYS2_LABS.setVMLabConfig) {
            window.SYS2_LABS.setVMLabConfig(q.labJump.va, q.labJump.dataType, 'demo');
          }
          setView('labs', { lab: q.labJump.lab });
        }
      };
    });

    main.querySelectorAll('[data-qbig-toggle]').forEach(btn => {
      btn.onclick = () => {
        const qId = btn.dataset.qbigToggle;
        if (state.revealedBig.has(qId)) state.revealedBig.delete(qId);
        else state.revealedBig.add(qId);
        renderMain();
      };
    });

    main.querySelectorAll('[data-qbig-mark]').forEach(btn => {
      btn.onclick = () => {
        const qId = btn.dataset.qbigMark;
        const ok = btn.dataset.ok === 'true';
        recordAnswer(qId, ok, ok ? 'mastered' : 'retry');
        renderSidebar();
        renderMain();
      };
    });
  }

  /* ---------- Global Search ---------- */
  function buildSearchIndex() {
    const items = [];
    DATA.chapters.forEach(ch => {
      ch.topics.forEach(t => {
        items.push({
          kind: '知识点',
          title: `${ch.num} · ${t.title}`,
          sub: t.bullets.join(' ').replace(/<[^>]+>/g, ''),
          action: () => setView('chapters', { chapter: ch.id, scrollToId: t.id })
        });
      });
    });
    DATA.codeStudies.forEach(cs => {
      items.push({
        kind: '代码精读',
        title: cs.title,
        sub: cs.summary + ' ' + cs.code.join(' '),
        action: () => setView('code', { codeId: cs.id })
      });
    });
    LABS.forEach(lab => {
      items.push({
        kind: '交互实验台',
        title: lab.name,
        sub: lab.ch,
        action: () => setView('labs', { lab: lab.id })
      });
    });
    DATA.questions.forEach(q => {
      items.push({
        kind: q.source === 'hw' ? '作业原题' : '模拟题库',
        title: q.stem.slice(0, 48),
        sub: (q.explain || (q.rubric || []).join(' ')),
        action: () => {
          stopMockIfNeeded();
          state.quizOnlyWrong = false;
          setView('quiz', {
            quizSource: q.source === 'hw' ? 'hw' : 'all',
            quizChapter: q.chapter,
            quizType: q.type === 'multifill' ? 'fill' : q.type,
            scrollToId: 'card-' + q.id
          });
        }
      });
    });
    return items;
  }

  const searchIndex = buildSearchIndex();

  function setupGlobalControls() {
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.onclick = () => setView(btn.dataset.view);
    });
    document.getElementById('brand-home').onclick = (e) => {
      e.preventDefault();
      setView('overview');
    };
    document.getElementById('menu-toggle').onclick = () => {
      document.getElementById('sidebar').classList.toggle('open');
      document.getElementById('drawer-backdrop').classList.toggle('hidden');
    };
    document.getElementById('drawer-backdrop').onclick = closeMobileDrawer;
    document.getElementById('modal-close').onclick = () => {
      document.getElementById('modal-overlay').classList.add('hidden');
    };
    document.getElementById('btn-reset-progress').onclick = () => {
      if (confirm('确定清空本地保存的知识点掌握度与错题本记录吗？')) {
        progress = defaultProgress();
        saveProgress();
        renderSidebar();
        renderMain();
      }
    };

    const searchInput = document.getElementById('global-search');
    const searchDropdown = document.getElementById('search-results');
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        searchDropdown.classList.add('hidden');
        return;
      }
      const matches = searchIndex.filter(it =>
        it.title.toLowerCase().includes(q) || it.sub.toLowerCase().includes(q)
      ).slice(0, 10);

      if (!matches.length) {
        searchDropdown.innerHTML = `<div style="padding:12px;font-size:13px;color:var(--ink-muted);text-align:center;">未找到与 “${escapeHtml(q)}” 匹配的内容</div>`;
      } else {
        searchDropdown.innerHTML = matches.map((m, i) => `
          <button class="search-item" data-sidx="${i}">
            <div class="search-item-head">
              <span>${escapeHtml(m.title)}</span>
              <span class="badge badge-neutral">${m.kind}</span>
            </div>
            <div class="search-item-sub">${escapeHtml(m.sub.slice(0, 75))}</div>
          </button>
        `).join('');
        searchDropdown.querySelectorAll('.search-item').forEach((btn, i) => {
          btn.onclick = () => {
            searchDropdown.classList.add('hidden');
            searchInput.value = '';
            matches[i].action();
          };
        });
      }
      searchDropdown.classList.remove('hidden');
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-box')) searchDropdown.classList.add('hidden');
    });
  }

  /* ---------- Bootstrap ---------- */
  setupGlobalControls();
  updateStatsUI();
  renderSidebar();
  renderMain();
})();
