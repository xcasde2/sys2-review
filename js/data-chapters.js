/* ==========================================================================
   Structured Course Knowledge Data — CS:APP Ch 8–12 (系统基础 2)
   Grounded strictly in 《系统2期末考试复习重点梳理.md》 + 12 份课堂 PPT
   ========================================================================== */

window.SYS2_DATA = window.SYS2_DATA || {};

window.SYS2_DATA.examMeta = {
  examDate: '1 月 9 日（1 月 8 日下午答疑）',
  duration: '120 分钟',
  supplies: '答题卡填涂 + 主观作答，务必带 2B 铅笔',
  questionSplit: '单选约 20 道（每章 ~4 道）· 填空约 10 道（每章 ~2 道）· 综合大题 5 道（每章 1 道）',
  chapterWeight: '第 8–12 章完全平均分布，每章约占 20%（无一章可跳过）',
  totalScoreFormula: '智慧树章节作业 20% + 实验 40%（评测 70% + 报告 30%，10 号晚截止）+ 期末考试 40%',
  principles: [
    '不考卷面手写编程，也不要求死背函数参数原型；但会考大量代码阅读与代码分析题，必须看懂课件与实验核心代码。',
    '实验内容会直接进考题（尤其是 Shell 实验信号回收、动态内存实验、Proxy 代理实验 HTTP 协议）。',
    '复习资料优先级：课堂 PPT（唯一范围基准） > 智慧树章节作业（主观题思路贴近） > 实验代码 > 教材与录屏。',
    '所有章节权重均等（每章 20%），知识点分散、覆盖面广，先抓紧 5 道必考大题框架，再扫清易混概念与代码细节。'
  ],
  exclusions: [
    { chapter: '全局', item: 'PPT 未覆盖的内容，以及 PPT 有但课上未讲的内容，均不考。' },
    { chapter: '第 8 章', item: '非本地跳转（setjmp / longjmp，未讲，不考）。' },
    { chapter: '第 9 章', item: '分段管理中的实模式（只考保护模式）、垃圾回收 GC（Mark & Sweep 等未讲，不考）；多级页表不考复杂多层计算；动态内存不考过细实现细节。' },
    { chapter: '第 10 章', item: 'RIO 内部实现代码不要求背诵（一般了解，给出能看懂即可）。' },
    { chapter: '第 12 章', item: '基于事件的并发（I/O 多路复用 select / epoll，未讲，不考）；死锁只需了解概念与成因。' }
  ],
  confusions: [
    {
      id: 'c1',
      pair: '进度图 (Ch 12) vs 进程图 (Ch 8)',
      short: '完全是两码事，千万别混！',
      detail: '【进程图 (Process Graph, Ch 8)】是有向无环图（DAG），用来分析多次调用 fork() 后的语句执行偏序与可行/不可行输出序列；【进度图 (Progress Graph, Ch 12)】是二维笛卡尔坐标系，用来分析双线程并发交错轨迹，并在图上画出临界区、不安全区与信号量构造的禁止区。'
    },
    {
      id: 'c2',
      pair: 'sem_wait vs sem_post',
      short: '切勿按首字母 p 猜反！',
      detail: 'P 操作 = sem_wait(&s)（测试并减 1，若 s=0 则阻塞等待）；V 操作 = sem_post(&s)（加 1 并唤醒等待线程）。老师特别提醒不要因为 post 以 p 开头就误以为是 P 操作！'
    },
    {
      id: 'c3',
      pair: 'TLB（快表）vs 多级页表',
      short: '一个提速，一个省内存！',
      detail: '【TLB】位于 MMU 附近，缓存常用 PTE，用于【加速地址翻译】（命中可省去查页表的物理访存）；【多级页表】是为了【减少页表自身占用的内存空间】（48位地址单级页表需 512GB），它并不能加速地址翻译，反而未命中 TLB 时要查多级页表。'
    },
    {
      id: 'c4',
      pair: '并行 (Parallelism) vs 并发 (Concurrency)',
      short: '并行 ⇒ 并发，反之不成立',
      detail: '【并发】指单位时间内多个程序交替推进、逻辑流在时间段上重叠（单核通过时间片轮转即可并发）；【并行】指同一时刻有多条指令在多核上同时执行。并行一定是并发，并发不一定是并行。'
    },
    {
      id: 'c5',
      pair: '线程 (Thread) vs 进程 (Process)',
      short: '调度基本单位 vs 资源分配基本单位',
      detail: '【线程】是 CPU 调度的基本单位（独享 TID、栈、寄存器上下文）；【进程】是操作系统资源分配的基本单位（拥有打开的文件描述符表、地址空间、信号处理函数）。某线程打开的文件归进程所有，线程结束不会自动关闭它。'
    },
    {
      id: 'c6',
      pair: 'stdin / stdout vs stderr',
      short: '有缓冲 vs 无缓冲（经典输出顺序题！）',
      detail: 'stdin 与 stdout 在标准 I/O 层带有用户态缓冲区（遇 \\n、缓冲区满、fflush 或进程正常退出时刷新）；stderr 无缓冲区，写入立即输出。因此 fprintf(stdout,"hello "); fprintf(stderr,"world!"); 会先输出 world! 再输出 hello ！'
    }
  ],
  bigFiveLabs: [
    {
      labId: 'vm-translate',
      ch: '第 9 章 · 明牌必考大题',
      title: 'TLB + 页表 + Cache 联合地址翻译',
      desc: '100% 复刻课件 14-bit VA / 12-bit PA 真实硬件表，支持分步动画查表与考场填空自动判分。'
    },
    {
      labId: 'fork-graph',
      ch: '第 8 章 · 进程控制核心',
      title: 'fork() 进程图与可行输出序列裁判',
      desc: '覆盖 fork2 / fork4 / fork5 / fork9 课件源码，点击 DAG 节点模拟拓扑排序并检验可行/不可行解。'
    },
    {
      labId: 'fd-table',
      ch: '第 10 章 · 往年高频大题',
      title: '文件描述符表 + 打开文件表互动沙盒',
      desc: '直观演练 open、fork、dup2、read、close 对文件游标与引用计数 refcnt 的影响。'
    },
    {
      labId: 'progress-graph',
      ch: '第 12 章 · 必考画图/读图',
      title: '进度图：临界区 / 禁止区与轨道路演',
      desc: '单步控制 Thread 1/2 演练 badcnt 竞争与 goodcnt 互斥禁止区，并附画图格点自测挑战。'
    },
    {
      labId: 'net-sync',
      ch: '第 11 & 12 章 · 综合联动',
      title: 'Socket 五步状态机 & 生产者-消费者死锁演示',
      desc: '演练 listenfd/connfd 交互流，对比交换 P(slots) 与 P(mutex) 顺序如何瞬间触发死锁。'
    }
  ]
};

/* ---------- Inline Crisp SVG Diagrams ---------- */
const SVGS = {
  etbr: `
    <svg viewBox="0 0 760 175" width="760" height="175" aria-label="ETBR异常表硬件跳转流程图">
      <defs>
        <marker id="arr-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#174E86"/>
        </marker>
      </defs>
      <rect x="10" y="20" width="145" height="62" rx="8" fill="#FEF3E2" stroke="#D97706" stroke-width="1.5"/>
      <text x="82" y="47" text-anchor="middle" font-size="13" font-weight="700" fill="#92400E">异常事件发生</text>
      <text x="82" y="67" text-anchor="middle" font-size="11.5" fill="#B45309">唯一异常号 k</text>

      <rect x="10" y="102" width="145" height="52" rx="8" fill="#EBF2F9" stroke="#174E86" stroke-width="1.5"/>
      <text x="82" y="125" text-anchor="middle" font-size="12.5" font-weight="700" fill="#174E86">ETBR 基址寄存器</text>
      <text x="82" y="143" text-anchor="middle" font-size="11" fill="#485060">异常表首地址</text>

      <circle cx="212" cy="88" r="18" fill="#FFFFFF" stroke="#174E86" stroke-width="2"/>
      <text x="212" y="93" text-anchor="middle" font-size="17" font-weight="700" fill="#174E86">+</text>

      <line x1="155" y1="51" x2="195" y2="79" stroke="#174E86" stroke-width="1.8" marker-end="url(#arr-b)"/>
      <line x1="155" y1="128" x2="195" y2="97" stroke="#174E86" stroke-width="1.8" marker-end="url(#arr-b)"/>

      <rect x="268" y="22" width="170" height="132" rx="8" fill="#FFFFFF" stroke="#174E86" stroke-width="1.5"/>
      <rect x="268" y="22" width="170" height="28" rx="8" fill="#174E86"/>
      <text x="353" y="40" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">异常表 (Exception Table)</text>
      <text x="353" y="68" text-anchor="middle" font-size="11.5" fill="#707887">表项 0 · 1 · 2 · ...</text>
      <rect x="280" y="76" width="146" height="30" rx="4" fill="#FEF3E2" stroke="#D97706"/>
      <text x="353" y="95" text-anchor="middle" font-size="12" font-weight="700" fill="#92400E">表项 k：处理函数入口地址</text>
      <text x="353" y="132" text-anchor="middle" font-size="11.5" fill="#707887">... · 表项 n-1</text>

      <line x1="230" y1="88" x2="266" y2="88" stroke="#174E86" stroke-width="1.8" marker-end="url(#arr-b)"/>

      <rect x="486" y="44" width="260" height="88" rx="8" fill="#E9F7EF" stroke="#157A45" stroke-width="1.6"/>
      <text x="616" y="72" text-anchor="middle" font-size="13.5" font-weight="700" fill="#14532D">硬件自动跳转至异常处理程序 k</text>
      <text x="616" y="94" text-anchor="middle" font-size="11.5" fill="#157A45">用户态 → 内核态（唯一提权途径）</text>
      <text x="616" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#B91C1C">⚡ 查表到跳转入口全程纯硬件实现，无软件参与</text>

      <line x1="438" y1="91" x2="484" y2="91" stroke="#174E86" stroke-width="1.8" marker-end="url(#arr-b)"/>
    </svg>
  `,
  procState: `
    <svg viewBox="0 0 740 215" width="740" height="215" aria-label="进程四态与用户三态转换图">
      <defs>
        <marker id="arr-s" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#485060"/>
        </marker>
      </defs>
      <rect x="20" y="16" width="380" height="106" rx="10" fill="#EBF2F9" stroke="#6B9ED4" stroke-dasharray="6 4"/>
      <text x="36" y="36" font-size="11.5" font-weight="700" fill="#174E86">用户视角“运行态” = 系统视角（就绪 + 运行）</text>

      <rect x="44" y="54" width="110" height="48" rx="8" fill="#FFFFFF" stroke="#174E86" stroke-width="1.8"/>
      <text x="99" y="83" text-anchor="middle" font-size="14" font-weight="700" fill="#174E86">就绪 Ready</text>

      <rect x="262" y="54" width="118" height="48" rx="8" fill="#174E86"/>
      <text x="321" y="83" text-anchor="middle" font-size="14" font-weight="700" fill="#FFFFFF">运行 Running</text>

      <rect x="150" y="148" width="136" height="48" rx="8" fill="#FEF3E2" stroke="#D97706" stroke-width="1.8"/>
      <text x="218" y="177" text-anchor="middle" font-size="14" font-weight="700" fill="#92400E">阻塞 Blocked</text>

      <rect x="520" y="54" width="160" height="48" rx="8" fill="#FEECEC" stroke="#B91C1C" stroke-width="1.8"/>
      <text x="600" y="75" text-anchor="middle" font-size="13.5" font-weight="700" fill="#991B1B">终止 Terminated</text>
      <text x="600" y="93" text-anchor="middle" font-size="10.5" fill="#B91C1C">未回收前即僵尸进程</text>

      <path d="M 154 68 Q 208 50 260 68" fill="none" stroke="#485060" stroke-width="1.6" marker-end="url(#arr-s)"/>
      <text x="208" y="53" text-anchor="middle" font-size="11" fill="#485060">获得时间片调度</text>

      <path d="M 262 88 Q 208 106 156 88" fill="none" stroke="#485060" stroke-width="1.6" marker-end="url(#arr-s)"/>
      <text x="208" y="111" text-anchor="middle" font-size="11" fill="#485060">时间片耗尽</text>

      <path d="M 321 102 Q 320 158 288 168" fill="none" stroke="#485060" stroke-width="1.6" marker-end="url(#arr-s)"/>
      <text x="382" y="146" text-anchor="middle" font-size="11" fill="#485060">等待 sleep / pause / I/O / wait</text>

      <path d="M 150 168 Q 99 158 99 104" fill="none" stroke="#485060" stroke-width="1.6" marker-end="url(#arr-s)"/>
      <text x="78" y="150" text-anchor="middle" font-size="11" fill="#485060">等待条件满足</text>

      <line x1="380" y1="78" x2="518" y2="78" stroke="#B91C1C" stroke-width="1.8" marker-end="url(#arr-s)"/>
      <text x="449" y="70" text-anchor="middle" font-size="11" fill="#991B1B">exit / main返回 / 信号</text>
    </svg>
  `,
  vmPipeline: `
    <svg viewBox="0 0 780 215" width="780" height="215" aria-label="保护模式分段与分页加TLB和Cache全链路图">
      <defs>
        <marker id="arr-v" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#174E86"/>
        </marker>
      </defs>
      <!-- Stage 1: Segmentation -->
      <rect x="8" y="12" width="232" height="190" rx="10" fill="#FEF3E2" stroke="#E3A04A"/>
      <text x="124" y="32" text-anchor="middle" font-size="12.5" font-weight="700" fill="#92400E">阶段 1：保护模式分段管理</text>
      <rect x="22" y="44" width="204" height="36" rx="6" fill="#FFFFFF" stroke="#D97706"/>
      <text x="124" y="66" text-anchor="middle" font-size="11.5" fill="#171A21">段选择符 × 8 + GDTR → GDT</text>
      <rect x="22" y="96" width="204" height="40" rx="6" fill="#FFFFFF" stroke="#D97706"/>
      <text x="124" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400E">段描述符(基址/限界/权限)</text>
      <text x="124" y="129" text-anchor="middle" font-size="10.5" fill="#485060">段基地址 + 有效地址 = 线性地址</text>
      <line x1="124" y1="80" x2="124" y2="94" stroke="#174E86" stroke-width="1.5" marker-end="url(#arr-v)"/>
      <text x="124" y="182" text-anchor="middle" font-size="11" fill="#B91C1C">🚫 实模式不考，只考保护模式</text>

      <!-- Arrow to Stage 2 -->
      <line x1="240" y1="115" x2="270" y2="115" stroke="#174E86" stroke-width="2" marker-end="url(#arr-v)"/>
      <text x="255" y="106" text-anchor="middle" font-size="10.5" font-weight="700" fill="#174E86">VA</text>

      <!-- Stage 2: Paging + TLB -->
      <rect x="272" y="12" width="250" height="190" rx="10" fill="#EBF2F9" stroke="#6B9ED4"/>
      <text x="397" y="32" text-anchor="middle" font-size="12.5" font-weight="700" fill="#174E86">阶段 2：MMU 分页 (TLB + 页表)</text>
      <rect x="286" y="44" width="222" height="32" rx="6" fill="#FFFFFF" stroke="#174E86"/>
      <text x="397" y="64" text-anchor="middle" font-size="11.5" font-family="JetBrains Mono,monospace" fill="#174E86">VA = VPN(TLBT|TLBI) + VPO</text>

      <rect x="286" y="90" width="102" height="48" rx="6" fill="#E9F7EF" stroke="#157A45"/>
      <text x="337" y="111" text-anchor="middle" font-size="12" font-weight="700" fill="#14532D">查 TLB</text>
      <text x="337" y="127" text-anchor="middle" font-size="10.5" fill="#157A45">命中直接得 PPN</text>

      <rect x="406" y="90" width="102" height="48" rx="6" fill="#FFFFFF" stroke="#174E86"/>
      <text x="457" y="111" text-anchor="middle" font-size="12" font-weight="700" fill="#174E86">查主存页表</text>
      <text x="457" y="127" text-anchor="middle" font-size="10.5" fill="#485060">PTBR + VPN</text>

      <line x1="388" y1="114" x2="404" y2="114" stroke="#B91C1C" stroke-width="1.5" marker-end="url(#arr-v)"/>
      <text x="397" y="156" text-anchor="middle" font-size="11" fill="#485060">PTE.v=0 → 缺页故障（调页并重执行指令）</text>
      <text x="397" y="182" text-anchor="middle" font-size="11" font-weight="700" fill="#174E86">拼接 PPN + PPO(VPO) → PA</text>

      <!-- Arrow to Stage 3 -->
      <line x1="522" y1="115" x2="552" y2="115" stroke="#174E86" stroke-width="2" marker-end="url(#arr-v)"/>
      <text x="537" y="106" text-anchor="middle" font-size="10.5" font-weight="700" fill="#157A45">PA</text>

      <!-- Stage 3: Cache & Memory -->
      <rect x="554" y="12" width="218" height="190" rx="10" fill="#E9F7EF" stroke="#5BB985"/>
      <text x="663" y="32" text-anchor="middle" font-size="12.5" font-weight="700" fill="#14532D">阶段 3：物理寻址 Cache</text>
      <rect x="568" y="44" width="190" height="32" rx="6" fill="#FFFFFF" stroke="#157A45"/>
      <text x="663" y="64" text-anchor="middle" font-size="11.5" font-family="JetBrains Mono,monospace" fill="#14532D">PA = CT | CI | CO</text>

      <rect x="568" y="90" width="190" height="44" rx="6" fill="#FFFFFF" stroke="#157A45"/>
      <text x="663" y="109" text-anchor="middle" font-size="12" font-weight="700" fill="#14532D">高速缓存 Cache</text>
      <text x="663" y="125" text-anchor="middle" font-size="10.5" fill="#485060">CI 选组 → 比对 CT &amp; Valid → CO 取字节</text>

      <rect x="568" y="152" width="190" height="34" rx="6" fill="#F1F4F8" stroke="#64748B"/>
      <text x="663" y="173" text-anchor="middle" font-size="11.5" fill="#334155">Cache 未命中 → 访物理主存 (Mem)</text>
      <line x1="663" y1="134" x2="663" y2="150" stroke="#485060" stroke-width="1.5" marker-end="url(#arr-v)"/>
    </svg>
  `,
  fdTwoLevel: `
    <svg viewBox="0 0 760 210" width="760" height="210" aria-label="进程文件描述符表与内核打开文件表结构图">
      <defs>
        <marker id="arr-f" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#174E86"/>
        </marker>
      </defs>
      <!-- Process A -->
      <rect x="12" y="14" width="188" height="90" rx="8" fill="#FFFFFF" stroke="#174E86" stroke-width="1.5"/>
      <text x="106" y="34" text-anchor="middle" font-size="12" font-weight="700" fill="#174E86">进程 A 描述符表（私有）</text>
      <rect x="26" y="44" width="160" height="22" rx="4" fill="#EBF2F9"/>
      <text x="106" y="59" text-anchor="middle" font-size="11.5" font-family="JetBrains Mono,monospace">fd 3 (open)</text>
      <rect x="26" y="72" width="160" height="22" rx="4" fill="#FEF3E2"/>
      <text x="106" y="87" text-anchor="middle" font-size="11.5" font-family="JetBrains Mono,monospace">fd 4 ← dup2(3, 4)</text>

      <!-- Process B -->
      <rect x="12" y="120" width="188" height="72" rx="8" fill="#FFFFFF" stroke="#157A45" stroke-width="1.5"/>
      <text x="106" y="140" text-anchor="middle" font-size="12" font-weight="700" fill="#14532D">子进程 B 描述符表（fork）</text>
      <rect x="26" y="152" width="160" height="24" rx="4" fill="#E9F7EF"/>
      <text x="106" y="168" text-anchor="middle" font-size="11.5" font-family="JetBrains Mono,monospace">fd 3 (继承指针)</text>

      <!-- Open File Table -->
      <rect x="268" y="34" width="240" height="140" rx="8" fill="#FEF3E2" stroke="#D97706" stroke-width="1.6"/>
      <text x="388" y="56" text-anchor="middle" font-size="12.5" font-weight="700" fill="#92400E">内核打开文件表（全系统唯一）</text>
      <rect x="284" y="70" width="208" height="86" rx="6" fill="#FFFFFF" stroke="#D97706"/>
      <text x="388" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="#171A21">表项 #A</text>
      <text x="388" y="112" text-anchor="middle" font-size="11.5" font-family="JetBrains Mono,monospace" fill="#174E86">file_pos = k (共享游标)</text>
      <text x="388" y="132" text-anchor="middle" font-size="11.5" font-family="JetBrains Mono,monospace" fill="#B91C1C">refcnt = 3 (减至0才释放!)</text>

      <!-- v-node table -->
      <rect x="562" y="54" width="184" height="100" rx="8" fill="#F1F4F8" stroke="#64748B" stroke-width="1.5"/>
      <text x="654" y="76" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">v-node 表（全系统共享）</text>
      <text x="654" y="100" text-anchor="middle" font-size="11.5" fill="#485060">文件元数据 (stat)</text>
      <text x="654" y="120" text-anchor="middle" font-size="11" fill="#485060">权限 · 大小 · 类型 · 数据块</text>

      <line x1="186" y1="55" x2="282" y2="96" stroke="#174E86" stroke-width="1.7" marker-end="url(#arr-f)"/>
      <line x1="186" y1="83" x2="282" y2="112" stroke="#D97706" stroke-width="1.7" marker-end="url(#arr-f)"/>
      <line x1="186" y1="164" x2="282" y2="128" stroke="#157A45" stroke-width="1.7" marker-end="url(#arr-f)"/>
      <line x1="492" y1="112" x2="560" y2="112" stroke="#485060" stroke-width="1.7" marker-end="url(#arr-f)"/>
    </svg>
  `,
  socketFlow: `
    <svg viewBox="0 0 760 245" width="760" height="245" aria-label="Socket客户端与服务器交互流程图">
      <defs>
        <marker id="arr-k" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#174E86"/>
        </marker>
      </defs>
      <text x="155" y="22" text-anchor="middle" font-size="14" font-weight="800" fill="#174E86">客户端 (Client)</text>
      <text x="585" y="22" text-anchor="middle" font-size="14" font-weight="800" fill="#14532D">服务器端 (Server)</text>

      <!-- Client boxes -->
      <rect x="65" y="34" width="180" height="32" rx="6" fill="#EBF2F9" stroke="#174E86"/>
      <text x="155" y="54" text-anchor="middle" font-size="12" font-family="JetBrains Mono,monospace" font-weight="700">getaddrinfo()</text>
      <rect x="65" y="76" width="180" height="32" rx="6" fill="#EBF2F9" stroke="#174E86"/>
      <text x="155" y="96" text-anchor="middle" font-size="12" font-family="JetBrains Mono,monospace" font-weight="700">socket() → clientfd</text>
      <rect x="65" y="128" width="180" height="34" rx="6" fill="#FEF3E2" stroke="#D97706" stroke-width="1.6"/>
      <text x="155" y="149" text-anchor="middle" font-size="12" font-family="JetBrains Mono,monospace" font-weight="700" fill="#92400E">connect()</text>
      <rect x="65" y="176" width="180" height="28" rx="6" fill="#FFFFFF" stroke="#485060"/>
      <text x="155" y="194" text-anchor="middle" font-size="11.5" font-family="JetBrains Mono,monospace">rio_writen / readlineb</text>
      <rect x="65" y="212" width="180" height="26" rx="6" fill="#FEECEC" stroke="#B91C1C"/>
      <text x="155" y="229" text-anchor="middle" font-size="11.5" font-family="JetBrains Mono,monospace" fill="#991B1B">close(clientfd) → 发 EOF</text>

      <!-- Server boxes -->
      <rect x="495" y="34" width="180" height="28" rx="6" fill="#E9F7EF" stroke="#157A45"/>
      <text x="585" y="52" text-anchor="middle" font-size="12" font-family="JetBrains Mono,monospace" font-weight="700">getaddrinfo()</text>
      <rect x="495" y="68" width="180" height="28" rx="6" fill="#E9F7EF" stroke="#157A45"/>
      <text x="585" y="86" text-anchor="middle" font-size="12" font-family="JetBrains Mono,monospace" font-weight="700">socket() → listenfd</text>
      <rect x="495" y="102" width="180" height="26" rx="6" fill="#E9F7EF" stroke="#157A45"/>
      <text x="585" y="119" text-anchor="middle" font-size="11.5" font-family="JetBrains Mono,monospace" font-weight="700">bind() → listen()</text>
      <rect x="495" y="136" width="180" height="32" rx="6" fill="#FEF3E2" stroke="#D97706" stroke-width="1.6"/>
      <text x="585" y="156" text-anchor="middle" font-size="12" font-family="JetBrains Mono,monospace" font-weight="700" fill="#92400E">accept() → connfd</text>
      <rect x="495" y="176" width="180" height="28" rx="6" fill="#FFFFFF" stroke="#485060"/>
      <text x="585" y="194" text-anchor="middle" font-size="11.5" font-family="JetBrains Mono,monospace">rio_readlineb / writen</text>
      <rect x="495" y="212" width="180" height="26" rx="6" fill="#FEECEC" stroke="#B91C1C"/>
      <text x="585" y="229" text-anchor="middle" font-size="11.5" font-family="JetBrains Mono,monospace" fill="#991B1B">读到 EOF → close(connfd)</text>

      <!-- Brackets -->
      <path d="M 54 34 L 44 34 L 44 162 L 54 162" fill="none" stroke="#174E86" stroke-width="1.5"/>
      <text x="24" y="104" text-anchor="middle" font-size="10.5" font-family="JetBrains Mono,monospace" fill="#174E86" transform="rotate(-90 24 104)">open_clientfd</text>
      <path d="M 686 34 L 696 34 L 696 128 L 686 128" fill="none" stroke="#157A45" stroke-width="1.5"/>
      <text x="716" y="84" text-anchor="middle" font-size="10.5" font-family="JetBrains Mono,monospace" fill="#14532D" transform="rotate(90 716 84)">open_listenfd</text>

      <!-- Horizontal Interactions -->
      <line x1="245" y1="146" x2="493" y2="152" stroke="#D97706" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#arr-k)"/>
      <text x="370" y="140" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400E">TCP 连接请求 (三次握手)</text>

      <line x1="245" y1="186" x2="493" y2="186" stroke="#174E86" stroke-width="1.6" marker-end="url(#arr-k)"/>
      <line x1="495" y1="196" x2="247" y2="196" stroke="#157A45" stroke-width="1.6" marker-end="url(#arr-k)"/>
      <text x="370" y="180" text-anchor="middle" font-size="11" fill="#485060">全双工字节流交换</text>

      <line x1="245" y1="225" x2="493" y2="225" stroke="#B91C1C" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#arr-k)"/>
    </svg>
  `
};

/* ---------- Chapters 8–12 Detailed Knowledge Base ---------- */
window.SYS2_DATA.chapters = [
  {
    id: 'ch8',
    num: '第 8 章',
    title: '异常控制流（ECF）',
    slides: '02. 异常 · 03. 进程控制 · 04. 信号',
    weight: '20%',
    summary: '涵盖处理器四类异常与 ETBR 硬件跳转机制、进程抽象与四态/三态模型、fork 进程图分析、僵尸进程回收以及信号屏蔽与 Shell 实验代码分析。',
    skipNote: '🚫 本章明确不考：非本地跳转（setjmp / longjmp，未讲，不考）。',
    relatedLab: 'fork-graph',
    topics: [
      {
        id: 'ch8-t1',
        title: '1. 控制流、异常控制流与四层次实现机制',
        tags: [{ type: 'neutral', text: '基础必背' }],
        bullets: [
          '<strong>控制流</strong>：CPU 从开机到停机顺序加载执行的指令序列。普通跳转（jump/branch）与过程调用（call/ret）只能响应<strong>程序状态</strong>变化。',
          '<strong>异常控制流（ECF）</strong>：因<strong>系统状态发生变化</strong>（外设数据到达、除零、Ctrl-C、定时器超时、缺页等）导致的控制流突变。',
          '<strong>四种实现机制与层次</strong>：① <strong>处理器异常</strong>（硬件为主 + OS 辅助，<code>hw + os</code>）；② <strong>上下文切换</strong>（OS 为主 + 硬件定时器支持，<code>os + hw</code>）；③ <strong>信号</strong>（纯操作系统层，<code>os</code>）；④ <s>非本地跳转</s>（C 运行时库 <code>app</code> — 🚫 明确不考）。'
        ]
      },
      {
        id: 'ch8-t2',
        title: '2. 处理器异常：ETBR 硬件跳转与四类异常对比',
        tags: [{ type: 'hot', text: '🔥 必考三要素' }],
        callout: {
          type: 'warn',
          label: '老师连强调两遍的核心结论',
          text: '异常到达后，通过「异常表基地址寄存器（ETBR）首地址 + 异常号 k」查异常表，取出异常处理函数入口地址并跳转——这整个过程【完全由硬件实现，没有任何软件参与】！'
        },
        diagram: SVGS.etbr,
        diagramCaption: '图 8-1：处理器异常硬件查表与内核态跳转链路（对应课件 02. 异常 Slide 8）',
        table: {
          headers: ['异常类型', '同步/异步', '产生原因', '处理流程（返回去向）', '典型应用场景'],
          rows: [
            ['<strong>中断 (Interrupt)</strong>', '<strong>异步</strong>', '处理器外部 I/O 设备电信号触发中断引脚', '返回到<strong>当前指令的下一条指令 (I_next)</strong>', '定时器中断（时间片调度）、键盘 Ctrl-C、磁盘/网卡就绪'],
            ['<strong>陷阱 (Trap / 软中断)</strong>', '<strong>同步</strong>', '执行某条指令<strong>有意</strong>引发（如 <code>syscall</code>）', '与中断一致，返回到<strong>下一条指令 (I_next)</strong>', '<strong>系统调用</strong>（用户态→内核态）、断点调试'],
            ['<strong>故障 (Fault)</strong>', '<strong>同步</strong>', '执行指令引发的非有意、<strong>可能恢复</strong>的错误', '若修复成功→<strong>重新执行引起故障的当前指令 (I_current)</strong>；无法修复→<strong>终止</strong>', '<strong>缺页故障</strong>（可恢复）、保护故障/段错误（不可恢复，发 SIGSEGV）'],
            ['<strong>终止 (Abort)</strong>', '<strong>同步</strong>', '非有意、<strong>不可恢复</strong>的致命硬件错误', '<strong>不返回</strong>原进程，直接终止当前程序', '非法指令、奇偶校验错、机器检查异常']
          ]
        },
        bullets: [
          '<strong>用户模式 vs 内核模式</strong>：通过 CPU 模式位控制。用户态不能执行特权指令，也不能直接引用内核地址空间代码/数据（强行访问触发保护故障）。',
          '<strong>唯一提权途径</strong>：用户态进入内核态的<strong>唯一方式</strong>是<strong>处理器级异常</strong>（因此系统调用必须借由陷阱异常 <code>syscall</code> 提权，%rax 存系统调用号，参数放 %rdi/%rsi/%rdx/%r10/%r8/%r9）。'
        ]
      },
      {
        id: 'ch8-t3',
        title: '3. 进程抽象、上下文切换与并发/并行辨析',
        tags: [{ type: 'hot', text: '🔥 必考概念' }],
        bullets: [
          '<strong>进程定义</strong>：一个<strong>正在运行的程序的实例</strong>（动态概念，区别于静态的“程序”；同一程序可对应多个运行实例）。',
          '<strong>进程的两大核心抽象（极重要）</strong>：① <strong>独立的逻辑控制流</strong>（看似独占 CPU）→ 由<strong>上下文切换</strong>实现；② <strong>私有的地址空间</strong>（看似独占内存）→ 由<strong>虚拟存储器</strong>保障。',
          '<strong>内核不是独立进程</strong>：内核代码作为现有进程上下文的一部分运行，靠<strong>定时器中断</strong>夺回控制权，保存当前寄存器至内存，调度并加载下一进程上下文与地址空间，中断返回时直接切往新进程。',
          '<strong>并发 vs 并行</strong>：<strong>并发</strong>是单位时间内多程序交替运行、逻辑流时间段重叠；<strong>并行</strong>是同一时刻多核同时执行多条指令。关系：<strong>并行 ⇒ 并发，并发 ⇏ 并行</strong>。'
        ]
      },
      {
        id: 'ch8-t4',
        title: '4. 进程状态转换、僵尸进程回收与 fork / execve',
        tags: [{ type: 'hot', text: '🔥 必考大题' }, { type: 'code', text: '👀 看懂代码' }],
        diagram: SVGS.procState,
        diagramCaption: '图 8-2：进程系统视角 4 态 vs 用户视角 3 态对应关系（课件 03. 进程控制 Slide 10）',
        bullets: [
          '<strong>状态对应</strong>：用户视角 3 态（运行、停止、终止）vs 系统视角 4 态（运行、就绪、阻塞、终止）；<strong>用户视角的“运行” = 系统视角的“运行 + 就绪”</strong>。',
          '<strong>进程树层次</strong>：Linux 首个用户进程是 <strong>1 号进程（<code>init</code>）</strong>，其余用户进程均为其子孙（<code>pstree</code> 可查看；Windows 无进程层次）。',
          '<strong>僵尸进程（Zombie / defunct）</strong>：进程已终止但尚未被父进程回收，仍占用退出状态与内核表资源。父进程调用 <code>wait</code> / <code>waitpid</code> 回收后才彻底释放（若子进程未结束，父进程阻塞）；若父进程先终止，孤儿子进程由 <strong><code>init</code>（PID 1）</strong>收养回收。长时间运行的 Shell 和服务器必须显式回收子进程。',
          '<strong><code>fork()</code> 核心语义</strong>：<strong>调用一次，返回两次</strong>（子进程返回 0，父进程返回子进程 PID）。子进程获得父进程虚拟地址空间相同但<strong>独立</strong>的副本、相同的已打开文件描述符表副本（共享打开文件表项）以及信号处理方式，仅 PID 不同。父子并发执行，顺序不可预测。',
          '<strong><code>execve(filename, argv, envp)</code>（借鸡生蛋）</strong>：覆盖当前进程的代码、数据和栈，<strong>保留 PID、已打开文件和信号上下文</strong>；成功永不返回，仅出错时返回 -1。',
          '<strong><code>sleep(secs)</code> 与 <code>pause()</code></strong>：<code>sleep</code> 休眠指定秒数（正常返回 0，被信号打断返回剩余秒数）；<code>pause</code> 一直挂起直到收到信号（返回 -1，errno=EINTR）。',
          '<strong>进程图（Process Graph）</strong>：DAG 顶点为语句、边为偏序关系；所有顶点的<strong>拓扑排序</strong>即为可行的执行序列。请在「必考实验台 → Lab 2」练熟 <code>fork2 / fork4 / fork5 / fork9</code>！'
        ]
      },
      {
        id: 'ch8-t5',
        title: '5. 信号机制（不排队 / 阻塞）与 Shell 实验并发同步',
        tags: [{ type: 'hot', text: '🔥 必考代码分析' }, { type: 'code', text: '👀 Shell实验' }],
        bullets: [
          '<strong>信号本质与“不排队”</strong>：内核为每个进程维护 <code>pending</code>（挂起）与 <code>blocked</code>（阻塞）两个位向量。发送信号 k 即置 <code>pending[k]=1</code>，接收时清零。<strong>同类型未决信号最多存 1 个，绝不排队</strong>，连续发多次会被丢弃——因此<strong>不能用信号来计数</strong>，<code>SIGCHLD</code> 处理程序必须用 <code>while ((pid = waitpid(...)) > 0)</code> 循环回收！',
          '<strong>信号接收算法</strong>：内核从异常处理返回进程 p 前，计算 <code>pnb = pending & ~blocked</code>，依次选择最小非零位 k 强制接收。',
          '<strong>信号屏蔽（阻塞）</strong>：使用 <code>sigprocmask(SIG_BLOCK/SIG_UNBLOCK/SIG_SETMASK, ...)</code> 配合 <code>sigemptyset / sigfillset / sigaddset / sigdelset</code>。屏蔽只是<strong>推迟接收</strong>，解除后仍处理；<strong><code>SIGKILL</code>(9) 与 <code>SIGSTOP</code> 不可屏蔽、不可忽略、不可捕获</strong>。',
          '<strong>常见信号</strong>：<code>SIGINT</code>(2, Ctrl-C 向前台进程组发, 默认终止)、<code>SIGKILL</code>(9, 必杀)、<code>SIGSEGV</code>(11, 段错误)、<code>SIGALRM</code>(14, 定时器)、<code>SIGTERM</code>(15, 终止请求)、<code>SIGCHLD</code>(17, 子进程停止/终止, 默认忽略)、<code>SIGTSTP</code>(20, Ctrl-Z 暂停)、<code>SIGCONT</code>(18, 继续运行)。',
          '<strong>编写安全信号处理程序 6 原则</strong>：① 保持简短；② 只调用<strong>异步信号安全函数</strong>（<code>write/_exit/waitpid/kill/sleep</code> 安全；<code>printf/sprintf/malloc/exit</code> <strong>不安全</strong>！）；③ 进入/退出保存并恢复 <code>errno</code>；④ 访问共享数据结构前临时阻塞所有信号；⑤ 全局变量加 <code>volatile</code>；⑥ 标志位用 <code>volatile sig_atomic_t</code>。',
          '<strong>Shell 经典 Bug 演进（必考代码阅读）</strong>：<code>procmask1.c</code> 在 <code>fork</code> 后才阻塞信号，子进程可能先结束触发 <code>deletejob</code> 早于父进程 <code>addjob</code>；<code>procmask2.c</code> 修正为在 <strong><code>fork</code> 前先阻塞 <code>SIGCHLD</code></strong>，子进程 <code>execve</code> 前解除阻塞，父进程 <code>addjob</code> 后再解除阻塞；<code>sigsuspend(&prev)</code> 则原子地解除阻塞并休眠，彻底消除忙等与竞态。'
        ]
      }
    ]
  },
  {
    id: 'ch9',
    num: '第 9 章',
    title: '虚拟存储器（VM）',
    slides: '05. 虚拟内存 · 06. 地址翻译 · 07. 动态内存分配',
    weight: '20%',
    summary: '全卷头号“明牌必考大题”所在章节：保护模式先分段后分页、分页三大作用、TLB + 页表 + Cache 联合地址翻译、多级页表、mmap 与 COW、动态内存分配三大链表与边界标记合并。',
    skipNote: '🚫 本章明确不考：实模式、垃圾回收（GC）；多级页表不考复杂多层计算；动态内存不考过细实现细节。',
    relatedLab: 'vm-translate',
    topics: [
      {
        id: 'ch9-t1',
        title: '1. 虚拟寻址与 x86 保护模式两级转换（先分段、后分页）',
        tags: [{ type: 'hot', text: '🔥 脑中必有全流程' }],
        diagram: SVGS.vmPipeline,
        diagramCaption: '图 9-1：x86 保护模式“分段 → 分页(TLB+页表) → Cache/主存”完整地址变换路径',
        bullets: [
          '<strong>核心意义</strong>：在 CPU 与物理内存间加入 MMU 间接层（<code>VA → MMU → PA → 内存</code>），为每个进程提供私有线性地址空间，隔离保护内存、防止野指针破坏其他进程。',
          '<strong>保护模式分段管理（段寄存器 + 有效地址 → 线性地址）</strong>：① 取段寄存器中的<strong>段选择符 × 8</strong>（每个描述符占 8 字节）+ <strong>全局描述符表寄存器（GDTR）</strong>在 GDT 中定位<strong>段描述符</strong>；② 段描述符含<strong>段基地址、限界、权限位</strong>；③ <strong>段基地址 + 有效地址 = 线性地址</strong>。（🚫 实模式不考）',
          '<strong>分页管理（线性地址 → 物理地址）</strong>：页大小约 <strong>4KB ~ 4MB</strong>（磁盘比 DRAM 慢约 100,000 倍，缺页惩罚巨大故页很大）。每进程独立拥有页表，首地址存于 <strong>PTBR（x86 为 CR3）</strong>。',
          '<strong>PTE 页表项与缺页处理</strong>：PTE 含有效位 <code>v</code>、PPN（或磁盘地址）与权限位。<code>v=1</code> 为<strong>页命中</strong>；<code>v=0</code> 触发<strong>缺页故障异常</strong> → 检查地址合法性（非法则发 SIGSEGV 段错误终止；合法则换出牺牲页[若脏页写回磁盘]、从磁盘调入目标页并更新 PTE）→ 返回并<strong>重新执行触发故障的那条指令</strong>。'
        ]
      },
      {
        id: 'ch9-t2',
        title: '2. 分页管理的三大核心作用',
        tags: [{ type: 'hot', text: '🔥 高频简答/选择' }],
        bullets: [
          '<strong>作用一：作为磁盘的缓存（DRAM Cache）</strong>：因缺页惩罚极大，采用<strong>大页（4KB~4MB）</strong>、<strong>全相联</strong>（任意 VP 可放任意 PP）、<strong>软件实现的复杂替换算法</strong>、<strong>回写（Write-back）</strong>而非直写。程序活跃虚拟页集合称<strong>工作集</strong>；所有进程工作集之和 > 主存容量时发生<strong>抖动（Thrashing）</strong>，性能崩溃。',
          '<strong>作用二：简化内存管理</strong>：① <strong>内存共享</strong>（多进程不同虚拟页映射到同一物理页，如只读共享库 <code>libc.so</code>）；② <strong>简化分配</strong>（进程视图连续线性，物理页可离散分布）；③ <strong>简化链接与加载</strong>（<code>execve</code> 时<strong>不做任何内存数据复制</strong>，仅建 PTE 标记无效并跳入口，靠缺页按需调页加载）。',
          '<strong>作用三：实现内存保护</strong>：在 PTE 扩展 <code>SUP / READ / WRITE / EXEC</code> 权限位，MMU 在每次地址翻译时检查权限（如拦截用户态访问内核页或写入只读代码页，触发保护故障）。'
        ]
      },
      {
        id: 'ch9-t3',
        title: '3. 🔥 TLB + 页表 + Cache 联合地址翻译 & 多级页表',
        tags: [{ type: 'hot', text: '🔥 全卷头号明牌必考大题' }],
        callout: {
          type: 'danger',
          label: '明牌必考大题警告（必须 100% 拿满分）',
          text: '老师原话：“地址翻译（TLB + 页表）与上学期高速缓存（Cache）结合的综合大题基本必考，等于明牌了！” 关键铁律：Cache 位于 MMU 与主存之间，必须先由 VA(VPN+VPO) 经 TLB/页表译出 PA(PPN+PPO)，再用 PA 拆成 CT/CI/CO 查 Cache！立即前往「必考实验台 → Lab 1」把课件 0x03D4、0x0020 与全部变式刷到闭眼全对！'
        },
        bullets: [
          '<strong>基本符号拆分</strong>：虚拟地址 <code>n</code> 位 = <code>VPN</code>（高 <code>n-p</code> 位）+ <code>VPO</code>（低 <code>p</code> 位，页大小 <code>P=2^p</code>）。<strong>VPO 直接等于 PPO</strong>，无需翻译。',
          '<strong>TLB（快表，组相联）</strong>：位于 MMU 中的小型硬件缓存，直接缓存 PTE。无 TLB 时访存需 2 次物理访问（先取 PTE 再取数据），TLB 命中省去 1 次访存！将 VPN 拆为 <strong>TLBT（高位标记）+ TLBI（低位组索引，T=2^t 组）</strong>，查对应 Set 中 <code>Valid==1 && Tag==TLBT</code> 的行。',
          '<strong>Cache 联考</strong>：拿到 <code>PPN</code> 后拼出物理地址 <code>PA = PPN || PPO</code>，再将 PA 拆成 <strong>CT（缓存标记）| CI（缓存组索引）| CO（块内字节偏移）</strong>，查对应组中 <code>Valid==1 && Tag==CT</code>，命中按 CO 取字节 <code>B[CO]</code>，未命中则需访主存（Mem）。',
          '<strong>Core i7 VIPT 提速技巧（理解）</strong>：当 CI+CO 完全落在 12 位 VPO 内（即索引位不经翻译）时，可在地址翻译的同时并行索引 L1 Cache，译出 PPN 后再比对 CT（虚拟索引、物理标记）。',
          '<strong>多级页表（🔥 必考辨析）</strong>：48 位地址空间 + 4KB 页 + 8B PTE 若用单级页表需 <code>2^36 × 8B = 512GB</code>！采用多级页表是<strong>为了减少页表自身占用的内存空间</strong>（未分配区无需建下级页表），<strong>绝对不是为了加速地址翻译</strong>！'
        ]
      },
      {
        id: 'ch9-t4',
        title: '4. 内存映射（mmap）与写时复制（COW）',
        tags: [{ type: 'code', text: '👀 必看懂 mmap 代码' }, { type: 'hot', text: '🔥 高频概念' }],
        bullets: [
          '<strong>内存映射对象</strong>：将虚拟内存区域与磁盘对象关联初始化——可以是①<strong>常规文件</strong>（如可执行文件）；②<strong>匿名文件</strong>（首次缺页分配全 0 物理页即需求零页，写入变脏页后与内核交换空间交互）。',
          '<strong><code>mmap(start, len, prot, flags, fd, offset)</code></strong>：两大用途：① 申请匿名虚拟内存区（<code>MAP_ANONYMOUS</code>）；② 将文件 <code>fd</code> 从 <code>offset</code> 起 <code>len</code> 字节映射到进程虚拟地址空间（如 <code>mmapcopy.c</code> 与 Tiny Web <code>serve_static</code>）。需熟悉 <code>PROT_READ/PROT_WRITE</code>、<code>MAP_PRIVATE/MAP_SHARED</code>。',
          '<strong>写时复制（Copy-on-Write, COW）</strong>：用于<strong>优化加速 <code>fork()</code></strong>。<code>fork</code> 时只复制 <code>mm_struct</code>、<code>vm_area_struct</code> 与页表，并将父子双方页面标记为<strong>只读 + 私有 COW</strong>，暂不复制物理页；直到任意一方写入触发<strong>保护故障</strong>，内核才真正复制出一份可读写新页，更新 PTE 并重启写指令。'
        ]
      },
      {
        id: 'ch9-t5',
        title: '5. 动态内存分配（堆管理）核心思想与 C 内存错误',
        tags: [{ type: 'neutral', text: '掌握基本思想' }],
        table: {
          headers: ['空闲链表类型', '组织方式', '分配时间复杂度', '核心特点'],
          rows: [
            ['<strong>隐式空闲链表</strong>', '用块头部（大小 + 低位分配标志 <code>a</code>）串联所有块', '<code>O(所有块数)</code>', '实现最简单；靠边界标记（脚部）实现 O(1) 双向合并'],
            ['<strong>显式空闲链表</strong>', '利用空闲块有效载荷存 <code>prev / next</code> 双向指针，仅串空闲块', '<code>O(空闲块数)</code>', '内存较满时快很多；释放可用 LIFO（O(1) 但碎片略多）或按地址序（碎片低）'],
            ['<strong>分离空闲链表</strong>', '按大小类（通常 2 的幂）维护多条独立显式空闲链表', '<code>O(log n)</code> 级', '吞吐量高、利用率好；分离链表的首次适配近似全堆最佳适配']
          ]
        },
        bullets: [
          '<strong>性能指标与碎片</strong>：吞吐量 vs 峰值内存利用率 <code>U_k = max(P_i) / H_k</code>。<strong>内部碎片</strong>（块大小 > 有效载荷：头部/脚部开销、对齐填充、大块分给小请求）；<strong>外部碎片</strong>（空闲总和够但无单个足够大的连续空闲块，取决于未来请求序列）。',
          '<strong>四个核心设计要素</strong>：① <strong>数据结构</strong>（头部 Header + <strong>边界标记 Footer</strong>，对齐使低位恒 0 可复用存分配位 <code>a</code>）；② <strong>搜索策略</strong>（首次适配 First Fit / 下次适配 Next Fit / 最佳适配 Best Fit）；③ <strong>分割空闲块</strong>；④ <strong>合并空闲块</strong>（立即合并 vs 延迟合并；借助脚部边界标记可分前后块已分配/空闲 <strong>4 种情况</strong>实现 <code>O(1)</code> 常数时间双向合并，消除假碎片）。',
          '<strong>经典 C 内存错误（易进代码找茬题）</strong>：<code>scanf("%d", val)</code> 漏 <code>&</code>；<code>malloc</code> 未清零直接累加（需 <code>calloc</code>）；指针数组写成 <code>N*sizeof(int)</code> 而非 <code>sizeof(int*)</code>；<code>int*</code> 步进错写 <code>p += sizeof(int)</code>；<code>*size--</code> 运算符优先级错误（应 <code>(*size)--</code>）；返回栈局部变量地址；重复释放 / 释放后使用 / 内存泄漏。（🚫 垃圾回收 GC 不考）'
        ]
      }
    ]
  },
  {
    id: 'ch10',
    num: '第 10 章',
    title: '系统级 I/O',
    slides: '08. 用户空间IO',
    weight: '20%',
    summary: '掌握 Linux 文件基础与 Unix I/O、短计数（Short Count）成因、标准 I/O 缓冲与三种 I/O 选型、stat 元数据，以及本章最难的大题考点：两级文件表（描述符表 + 打开文件表）在 open / fork / dup2 下的共享与重定向。',
    skipNote: '🚫 本章明确略过：RIO 内部实现代码不需要背诵（一般了解，给出能看懂即可）。',
    relatedLab: 'fd-table',
    topics: [
      {
        id: 'ch10-t1',
        title: '1. Linux 文件、目录基础概念与 Unix I/O',
        tags: [{ type: 'neutral', text: '基础必考' }],
        bullets: [
          '<strong>一切皆文件</strong>：Linux 文件是 <code>m</code> 个字节的序列，磁盘、终端、内核映像、网络套接字都被统一抽象为文件。',
          '<strong>文件分类</strong>：普通文件（应用程序分为文本文件与二进制文件，<strong>内核不区分</strong>；Linux 行尾 <code>\\n</code>，Windows/HTTP 行尾 <code>\\r\\n</code>）、目录（含 <code>.</code> 自身与 <code>..</code> 父目录链接）、套接字、命名管道（FIFO）、符号链接、字符/块设备。路径分绝对路径（<code>/</code> 开头）与相对路径（相对于进程 <code>cwd</code>）。',
          '<strong>进程初始三个描述符</strong>：<code>0 = stdin</code>（标准输入）、<code>1 = stdout</code>（标准输出）、<code>2 = stderr</code>（标准错误）。',
          '<strong>Unix I/O 核心系统调用</strong>：<code>open</code>（返回最小未用 fd，出错 -1）、<code>close</code>、<code>read</code>（返回实际读字节数，0 表示 EOF，-1 出错）、<code>write</code>、<code>lseek</code>（修改当前文件游标位置）。'
        ]
      },
      {
        id: 'ch10-t2',
        title: '2. 🔥 短计数 / 不足值（Short Count）与 RIO 包',
        tags: [{ type: 'hot', text: '🔥 本章最重要考点之一' }],
        callout: {
          type: 'warn',
          label: '核心定性',
          text: '短计数（read/write 实际传送字节数 < 请求字节数）绝对【不是错误】！编写可靠系统程序（尤其是网络程序）必须循环处理短计数。'
        },
        bullets: [
          '<strong>何时会出现短计数？</strong>① 读文件时遇到 <strong>EOF</strong>；② 从<strong>终端</strong>读取文本行（每次最多返回一行）；③ 读写<strong>网络套接字（Socket）</strong>或管道（受内核缓冲与网络延迟影响，大量出现）。',
          '<strong>何时不会出现短计数？</strong>从本地磁盘文件读取（未遇 EOF 时）以及向本地磁盘文件写入时，几乎不会出现短计数。',
          '<strong>RIO（健壮 I/O 包）</strong>：封装 Unix I/O 自动处理短计数与 <code>EINTR</code> 中断重启。分两类：① 无缓冲二进制 <code>rio_readn</code>（仅遇 EOF 短计数）与 <code>rio_writen</code>（永不短计数）；② 带内部缓冲区 <code>rio_t</code> 的 <code>rio_readlineb</code> / <code>rio_readnb</code>（线程安全，二者可交错，但<strong>不可与 <code>rio_readn</code> 交错使用</strong>）。（了解用法与看懂代码即可，不需背诵内部实现）'
        ]
      },
      {
        id: 'ch10-t3',
        title: '3. 标准 I/O 缓冲机制、文件元数据与三种 I/O 对比',
        tags: [{ type: 'hot', text: '🔥 必看对比页' }, { type: 'code', text: '👀 缓冲输出预测' }],
        table: {
          headers: ['I/O 类型', '缓冲与安全特性', '推荐应用场景', '不推荐 / 限制'],
          rows: [
            ['<strong>标准 I/O</strong> (<code>fopen/printf/fgets</code>)', '带用户态缓冲区，合并小读写减少系统调用；自动处理短计数；<strong>非异步信号安全</strong>', '<strong>普通磁盘文件与终端操作（优先使用）</strong>', '<strong>严禁用于网络套接字</strong>（流限制冲突）；无元数据接口；不可在信号处理函数中用'],
            ['<strong>RIO 包</strong> (<code>rio_readlineb/writen</code>)', '妥善处理短计数与带缓冲行读取；带缓冲版本线程安全', '<strong>网络编程（套接字通信）</strong>', '非标准 C 库（教材封装）'],
            ['<strong>Unix I/O</strong> (<code>open/read/write/stat</code>)', '直接系统调用，开销最低；<strong>异步信号安全</strong>；提供元数据', '<strong>信号处理程序</strong>、读取文件元数据（<code>stat/fstat</code>）、底层精细控制', '需自行处理短计数与缓冲，易出错']
          ]
        },
        bullets: [
          '<strong>缓冲机制差异</strong>：<code>stdin</code> 与 <code>stdout</code> <strong>有缓冲区</strong>；<code>stderr</code> <strong>无缓冲区</strong>。',
          '<strong><code>stdout</code> 刷新条件（必记）</strong>：① 遇到换行符 <code>\\n</code>；② 缓冲区满；③ 显式调用 <code>fflush(stdout)</code>；④ 调用 <code>exit()</code> 或 <code>main</code> 正常返回。',
          '<strong>经典课件题</strong>：<code>fprintf(stdout, "hello "); fprintf(stderr, "world!");</code> → 先立刻输出无缓冲的 <code>world!</code>，程序结束刷新 stdout 再输出 <code>hello </code>，结果是 <strong><code>world!hello </code></strong>！',
          '<strong>文件元数据</strong>：通过 <code>stat(path, &st)</code> / <code>fstat(fd, &st)</code> 获取 <code>st_size</code>、<code>st_mode</code>（宏 <code>S_ISREG</code> / <code>S_ISDIR</code> / <code>S_IRUSR</code>）、修改时间等——<strong>仅 Unix I/O 层提供</strong>，标准 I/O 不提供。'
        ]
      },
      {
        id: 'ch10-t4',
        title: '4. 🔥 文件共享与 I/O 重定向（第十章最难、考过大题！）',
        tags: [{ type: 'hot', text: '🔥 往年真题大题' }],
        diagram: SVGS.fdTwoLevel,
        diagramCaption: '图 10-1：进程私有描述符表 → 全系统唯一打开文件表（游标 + refcnt）→ v-node 表',
        bullets: [
          '<strong>内核三级结构（重点记前两级）</strong>：① <strong>描述符表</strong>（每个进程独立一张，fd 指向打开文件表项）；② <strong>打开文件表</strong>（<strong>全系统唯一</strong>，表项存<strong>当前文件游标</strong>与<strong>引用计数 <code>refcnt</code></strong>）；③ <strong>v-node 表</strong>（全系统共享，存文件元数据）。',
          '<strong>场景 1：同一进程两次 <code>open</code> 同一文件</strong> → 在打开文件表中创建<strong>两个独立表项</strong>，各自拥有独立的文件游标（<code>refcnt</code> 均为 1），读写互不干扰！',
          '<strong>场景 2：<code>fork()</code> 进程间共享</strong> → 子进程复制父进程描述符表，指针指向<strong>同一个打开文件表表项</strong>，该表项 <strong><code>refcnt++</code></strong>，父子<strong>共享同一个文件游标</strong>（子进程读 1 字节，父进程游标同步前进 1 字节！）。',
          '<strong>场景 3：<code>dup2(oldfd, newfd)</code> 重定向</strong> → 若 <code>newfd</code> 已打开先关闭之（原表项 <code>refcnt--</code>），再令 <code>newfd</code> 指向 <code>oldfd</code> 指向的打开文件表项，目标表项 <strong><code>refcnt++</code></strong>。Shell 重定向 <code>ls > foo.txt</code> 就是在子进程 <code>execve</code> 前执行 <code>dup2(fd, 1)</code>！',
          '<strong>彻底关闭条件</strong>：只有当打开文件表表项的 <strong><code>refcnt</code> 减为 0</strong> 时，内核才删除该表项，文件/网络连接才算彻底关闭（这也是并发服务器 <code>echoserverp.c</code> 父进程必须 <code>Close(connfd)</code> 的根本原因！）。'
        ]
      }
    ]
  },
  {
    id: 'ch11',
    num: '第 11 章',
    title: '网络编程',
    slides: '10. 网络 · 11. 套接字',
    weight: '20%',
    summary: '涵盖 C/S 模型、Hub/Bridge/Router 与 MAC/IP 地址、TCP/IP 五层协议栈、DNS 多对多映射、Socket 客户端/服务器交互大流程图与源码、HTTP 协议格式、代理服务器及 Tiny Web 静/动态服务。',
    skipNote: '💡 提示：因做过 Proxy 代理实验，HTTP 请求/响应格式及 Socket 代码阅读是必考重点，不要求死背结构体定义细节。',
    relatedLab: 'net-sync',
    topics: [
      {
        id: 'ch11-t1',
        title: '1. C/S 模型、网络设备与 MAC / IP 地址',
        tags: [{ type: 'neutral', text: '基础了解' }],
        bullets: [
          '<strong>C/S 模型</strong>：Client 主动发 <code>request</code> → Server 操作自身管理的 <code>resource</code> → 返回 <code>response</code>。注意：客户端和服务器都是<strong>进程</strong>，既可运行在不同主机，也可在同一主机上。',
          '<strong>三类组网设备</strong>：① <strong>Hub（集线器）</strong>：物理层广播，把一个端口收到的位原样复制到所有其他端口；② <strong>Bridge（桥接器/交换机）</strong>：链路层设备，学习各端口对应的 <strong>MAC 地址</strong>，在同一局域网内有选择地转发帧；③ <strong>Router（路由器）</strong>：网络层设备，连接多个不兼容的局域网/广域网，依据 <strong>IP 地址</strong>跨网络跳传数据包。',
          '<strong>两类地址对比</strong>：<strong>MAC 地址</strong>（48 位，标识网卡端口，负责<strong>同一局域网内</strong>转发）；<strong>IP 地址</strong>（<strong>IPv4 为 32 位</strong>，<strong>IPv6 为 128 位</strong>；采用<strong>网络字节序 = 大端序</strong>存储，点分十进制表示，负责<strong>跨局域网</strong>转发；私有 IP 段：<code>10.0.0.0/8</code>、<code>172.16.0.0/12</code>、<code>192.168.0.0/16</code>）。'
        ]
      },
      {
        id: 'ch11-t2',
        title: '2. TCP/IP 五层协议栈与 DNS 域名系统',
        tags: [{ type: 'hot', text: '🔥 高频选择/填空' }],
        table: {
          headers: ['层次', '核心职责', '典型协议 / 地址'],
          rows: [
            ['<strong>5. 应用层</strong>', '在传输层之上解决具体业务应用交互', '<strong>HTTP</strong>、<strong>DNS</strong>、SMTP、SSH'],
            ['<strong>4. 传输层</strong>', '跨网络<strong>进程到进程（端到端）</strong>传输，靠 16 位端口号区分进程', '<strong>TCP（可靠字节流）</strong>、<strong>UDP（不可靠数据报）</strong>'],
            ['<strong>3. 网络层</strong>', '解决<strong>跨局域网</strong>的主机到主机数据包路由转发', '<strong>IP（IPv4 / IPv6）</strong>'],
            ['<strong>2. 链路层</strong>', '<strong>同一局域网内</strong>相邻设备间的“一跳”帧传输', '以太网（48 位 MAC 地址）'],
            ['<strong>1. 物理层</strong>', '电信号、光信号等物理介质位流传输', '双绞线、光纤等物理标准']
          ]
        },
        bullets: [
          '<strong>DNS 域名解析</strong>：属于<strong>应用层协议</strong>，维护全球分布式数据库，实现 <strong>IP 地址 ↔ 域名</strong> 的双向解析。',
          '<strong>关键关系</strong>：IP 与域名是 <strong>多对多</strong> 关系（如 <code>www.baidu.com</code> 映射多个 IP，多个域名也可映射同一 IP，甚至有效域名可不映射 IP）；<code>localhost</code> 恒映射回环地址 <code>127.0.0.1</code>。'
        ]
      },
      {
        id: 'ch11-t3',
        title: '3. 🔥 套接字（Socket）接口流程图与核心函数',
        tags: [{ type: 'hot', text: '🔥 流程图+看懂代码' }, { type: 'code', text: '👀 open_clientfd/listenfd' }],
        diagram: SVGS.socketFlow,
        diagramCaption: '图 11-1：TCP 客户端/服务器套接字完整交互大流程图（课件 11. 套接字 Slide 6 & 24）',
        bullets: [
          '<strong>互联网连接三特性</strong>：点对点、全双工、可靠字节流。一个连接由<strong>套接字对</strong> <code>(cliaddr:cliport, servaddr:servport)</code> 唯一标识。客户端端口由内核自动分配（临时端口），服务器常用知名端口（80 HTTP、22 SSH、25 SMTP、7 Echo）。',
          '<strong>调用顺序（必记！）</strong>：客户端 <code>getaddrinfo → socket → connect</code>（封装为 <code>open_clientfd</code>）；服务器 <code>getaddrinfo → socket → bind → listen</code>（封装为 <code>open_listenfd</code>）→ 循环 <code>accept</code>。',
          '<strong>各函数核心职责</strong>：<code>getaddrinfo</code>（主机名/端口 → <code>addrinfo</code> 链表，<strong>可重入、协议无关</strong>，需 <code>freeaddrinfo</code> 释放）；<code>socket</code>（创建主动套接字描述符）；<code>bind</code>（绑定本地地址端口）；<code>listen</code>（将主动套接字转为监听套接字）；<code>accept</code>（阻塞等待连接并返回新的已连接描述符 <code>connfd</code>）；<code>connect</code>（客户端发起 TCP 握手）。',
          '<strong>🔥 监听描述符 vs 已连接描述符</strong>：<code>listenfd</code> 一次创建贯穿服务器整个生命周期，只接收连接请求；<code>connfd</code> 每次 <code>accept</code> 新建一个，仅服务该客户端直到关闭。<strong>区分两者的意义</strong>：实现<strong>并发服务器</strong>（主控继续在 <code>listenfd</code> 等待新连接，子进程/线程独立用 <code>connfd</code> 服务当前客户端）。'
        ]
      },
      {
        id: 'ch11-t4',
        title: '4. Web 服务：URL、HTTP 协议、代理与静/动态内容',
        tags: [{ type: 'hot', text: '🔥 Proxy实验必考' }, { type: 'code', text: '👀 tiny.c' }],
        bullets: [
          '<strong>URL 组成</strong>：如 <code>http://www.cmu.edu:80/index.html</code> → <strong>协议</strong>（<code>http</code>）+ <strong>域名</strong>（<code>www.cmu.edu</code>）+ <strong>端口</strong>（<code>80</code>）+ <strong>资源路径后缀</strong>（<code>/index.html</code>；最小后缀 <code>/</code> 扩展为默认首页）。',
          '<strong>HTTP 请求格式</strong>：请求行 <code>&lt;method&gt; &lt;uri&gt; &lt;version&gt;\\r\\n</code>（如 <code>GET / HTTP/1.1</code>；发给代理时 URI 通常是完整 URL，发给源服务器通常是路径后缀）+ 零或多个请求头 <code>Name: Value\\r\\n</code>（HTTP/1.1 必带 <code>Host:</code>）+ <strong>空行 <code>\\r\\n</code></strong> 结束头部。',
          '<strong>HTTP 响应格式</strong>：响应行 <code>&lt;version&gt; &lt;status code&gt; &lt;status msg&gt;\\r\\n</code>（200 OK / 301 Moved / 404 Not Found）+ 响应头（<code>Content-Type</code> MIME 类型、<code>Content-Length</code> 字节数等）+ <strong>空行 <code>\\r\\n</code></strong> + 响应主体。',
          '<strong>代理服务器（Proxy）</strong>：位于客户端与源服务器之间的中间人——<strong>对客户端表现像服务器，对源服务器表现像客户端</strong>（用于缓存、过滤、日志、匿名化）。',
          '<strong>静态内容 vs 动态内容（Tiny Web）</strong>：① <strong>静态服务</strong>（<code>serve_static</code>）直接打开磁盘文件，用 <code>Mmap</code> 映射到内存后 <code>Rio_writen</code> 发给客户端；② <strong>动态服务</strong>（<code>serve_dynamic</code>，URI 含 <code>cgi-bin</code>）通过 <code>Fork</code> 创建子进程，将 <code>?</code> 后参数写入环境变量 <code>QUERY_STRING</code>，用 <code>Dup2(fd, STDOUT_FILENO)</code> 将标准输出重定向到已连接套接字，再 <code>Execve</code> 运行 CGI 程序！'
        ]
      }
    ]
  },
  {
    id: 'ch12',
    num: '第 12 章',
    title: '并发编程与同步',
    slides: '12. 并发编程 · 13. 同步 · 14. 同步：进阶',
    weight: '20%',
    summary: '涵盖进程 vs 线程本质区别、pthread join/detach 与并发服务器、共享变量判定、进度图（临界区与禁止区）、信号量 PV 操作、生产者-消费者（P 顺序不可换！）、读者-写者、预线程化及线程安全判定。',
    skipNote: '🚫 本章明确不考：基于事件的并发（I/O 多路复用 select / epoll，未讲，不考）；死锁只需了解概念。',
    relatedLab: 'progress-graph',
    topics: [
      {
        id: 'ch12-t1',
        title: '1. 基于进程的并发 vs 线程本质与 Pthreads',
        tags: [{ type: 'hot', text: '🔥 必考核心定位' }, { type: 'code', text: '👀 echoservert.c' }],
        callout: {
          type: 'ok',
          label: '老师反复强调的根本定位',
          text: '【线程】是 CPU 调度的基本单位；【进程】是操作系统资源分配的基本单位。同一进程内某线程打开的文件或注册的信号处理函数归进程所有，该线程终止不会自动关闭文件，其他对等线程可直接使用。'
        },
        bullets: [
          '<strong>基于进程的并发（<code>echoserverp.c</code>）</strong>：每次 <code>accept</code> 后 <code>fork</code> 子进程服务。<strong>优点</strong>：地址空间隔离清晰，不易意外共享；<strong>缺点</strong>：进程创建/回收开销大（约线程 2 倍），进程间共享数据复杂（需 IPC）。⚠️ 关键代码点：<strong>父进程必须 <code>Close(connfd)</code></strong>（否则 <code>refcnt</code> 不归零连接泄漏），子进程 <code>Close(listenfd)</code>，并装 <code>SIGCHLD</code> 回收僵尸。',
          '<strong>线程的独享与共享</strong>：<strong>独享</strong>：线程上下文（TID、通用寄存器、PC、SP、条件码）与<strong>独立的栈</strong>（注意操作上线程栈不受硬件保护，可被指针跨线程读写）；<strong>共享</strong>：代码段、全局变量、局部静态变量、堆、共享库、打开的文件描述符表、信号处理函数。',
          '<strong>对等线程池（无父子层次）</strong>：只有<strong>主线程</strong>与<strong>对等线程</strong>，对等线程彼此完全平等。主线程唯一特殊之处：主线程调用 <code>exit()</code> 或从 <code>main</code> 返回会终止整个进程及其全部对等线程（而 <code>pthread_exit</code> 只结束当前线程）。',
          '<strong>可连接（Joinable）vs 分离（Detached）</strong>：线程默认是可连接的，必须由其他线程调用 <code>pthread_join(tid, ...)</code> 回收资源；调用 <code>pthread_detach(pthread_self())</code> 后转为分离线程，结束时内核自动回收资源（并发服务器 <code>echoservert.c</code> 必用，且主线程必须用 <code>Malloc(sizeof(int))</code> 独立传 <code>connfd</code> 指针避免竞争！）。'
        ]
      },
      {
        id: 'ch12-t2',
        title: '2. 共享变量判定与 🔥 进度图（Progress Graph）',
        tags: [{ type: 'hot', text: '🔥 必考画图/读图' }],
        bullets: [
          '<strong>共享变量严格定义</strong>：变量 <code>x</code> 是共享的 ⇔ <strong>多个线程引用了 <code>x</code> 的至少一个实例</strong>。全局变量和局部 <code>static</code> 变量全进程只有 1 个实例；普通局部变量每个线程栈有 1 个实例，但若把局部变量地址交给全局变量（如 <code>sharing.c</code> 中 <code>ptr = msgs</code>），该栈数组 <code>msgs</code> 依然是<strong>共享变量</strong>！',
          '<strong><code>badcnt.c</code> 竞争根源</strong>：C 语句 <code>cnt++</code> 对应三条汇编指令 <code>L(Load) → U(Update) → S(Store)</code>，构成临界区。两线程 <code>L1, L2, U1, U2, S1, S2</code> 交错后结果丢失一次自增，得 <code>1</code> 而非 <code>2</code>。',
          '<strong>进度图规则（⚠️ 严防与 Ch 8 进程图混淆！）</strong>：二维坐标系中横轴为 Thread 1 指令、纵轴为 Thread 2 指令，轨迹从原点出发<strong>只能向右或向上移动</strong>。两线程同时处于临界区（<code>L, U, S</code>）形成的矩形内部为<strong>不安全区</strong>；用初始值为 1 的互斥信号量 <code>P(s)/V(s)</code> 包裹临界区后，所有满足 <code>s &lt; 0</code>（即 <code>s = -1</code>）的状态集合构成<strong>禁止区</strong>，由信号量不变性 <code>s ≥ 0</code> 保证任何轨迹无法进入禁止区，从而完全包围不安全区！'
        ]
      },
      {
        id: 'ch12-t3',
        title: '3. 🔥 信号量 PV 操作、生产者-消费者、读者-写者与预线程化',
        tags: [{ type: 'hot', text: '🔥 必考考点 + 代码' }, { type: 'code', text: '👀 sbuf.c / rw1.c' }],
        callout: {
          type: 'danger',
          label: '两大易错雷区（必背！）',
          text: '① 库函数映射：P 操作 = sem_wait(&s)，V 操作 = sem_post(&s)，初始化 = sem_init(&s, 0, val)（切勿把 post 当 P 操作！）。② 生产者-消费者中，两个 P 操作绝对不能交换顺序！必须先 P(计数信号量 slots/items)，再 P(互斥锁 mutex)——交换顺序会直接死锁！'
        },
        bullets: [
          '<strong>两类信号量</strong>：① <strong>二进制信号量（互斥锁 Mutex）</strong>：初值 1，取值恒 0 或 1，用于保护临界区互斥访问；② <strong>计数型信号量</strong>：初值 <code>n</code> 或 <code>0</code>，统计可用资源（空槽位 <code>slots</code> / 已存货物 <code>items</code>）数量。',
          '<strong>生产者-消费者（<code>sbuf.c</code>）</strong>：初值 <code>mutex=1, slots=n, items=0</code>。插入：<code>P(slots) → P(mutex) → 放入 → V(mutex) → V(items)</code>；取出：<code>P(items) → P(mutex) → 取出 → V(mutex) → V(slots)</code>。<strong>为何不可先 P(mutex) 再 P(slots)？</strong>若缓冲区已满（<code>slots=0</code>），生产者先锁住 <code>mutex</code> 后在 <code>P(slots)</code> 阻塞，此时消费者也因拿不到 <code>mutex</code> 而无法取出元素调用 <code>V(slots)</code>，双方永久死锁！',
          '<strong>读者-写者问题（<code>rw1.c</code> 读者优先）</strong>：<code>readcnt=0, mutex=1, w=1</code>。多个读者可并发读，写者必须独占。读者进入时 <code>P(mutex); readcnt++; if(readcnt==1) P(w); V(mutex);</code>（首个读者锁写者）；退出时 <code>P(mutex); readcnt--; if(readcnt==0) V(w); V(mutex);</code>（最后读者放写者）。缺点：读者源源不断时写者可能<strong>饥饿</strong>。',
          '<strong>预线程化（Prethreading, <code>echoservert_pre.c</code>）</strong>：生产者-消费者模型的典型实战——主线程不断 <code>accept</code> 把 <code>connfd</code> 塞入 <code>sbuf</code>，预先创建好的一组工作者线程池不断 <code>sbuf_remove</code> 取出服务，消除每个请求临时创建/销毁线程的开销（并用 <code>Pthread_once</code> 保证共享计数器互斥锁仅初始化一次）。'
        ]
      },
      {
        id: 'ch12-t4',
        title: '4. 🔥 线程安全函数判定、可重入函数与死锁概念',
        tags: [{ type: 'hot', text: '🔥 必考代码判定' }],
        table: {
          headers: ['线程不安全函数类型', '典型例子', '修复方法'],
          rows: [
            ['<strong>类型 1：未保护共享变量</strong>', '未加锁的 <code>cnt++</code>', '用信号量 <code>P(mutex)/V(mutex)</code> 保护临界区（代价：降低性能）'],
            ['<strong>类型 2：多次调用间保持状态</strong>', '<code>rand()</code> / <code>srand()</code>（依赖 <code>static next</code>）', '<strong>唯一修复方法：改写为可重入函数</strong>（如 <code>rand_r(int *nextp)</code>，状态由调用者传参维护）'],
            ['<strong>类型 3：返回指向静态变量的指针</strong>', '<code>ctime</code>, <code>asctime</code>, <code>localtime</code>, <code>gethostbyname</code>, <code>inet_ntoa</code>', '① 改写为调用者传结果缓冲地址（<code>_r</code> 版）；② <strong>加锁并复制（lock-and-copy）</strong>如 <code>ctime_ts</code>'],
            ['<strong>类型 4：调用线程不安全函数</strong>', '内部调用了类型 1/2/3 函数的函数', '改用线程安全/可重入版本，或对类型 1/3 加锁封装']
          ]
        },
        bullets: [
          '<strong>可重入函数（Reentrant）</strong>：被多个线程调用时<strong>不访问任何共享变量</strong>的函数。可重入函数是线程安全函数的<strong>真子集</strong>，无需任何同步锁，性能高于加锁的线程安全函数。',
          '<strong>辨析</strong>：标准 C 库函数（<code>malloc/free/printf/scanf</code>）都是<strong>线程安全</strong>的，但它们<strong>不是异步信号安全</strong>的！',
          '<strong>竞争条件（<code>race.c</code>）</strong>：主线程循环把 <code>&amp;i</code> 传给 <code>Pthread_create</code>，与对等线程解引用 <code>*vargp</code> 发生竞争导致拿错 ID；用 <code>Malloc(sizeof(int))</code> 为每个线程独立分配堆内存并由对等线程 <code>Free</code> 即可消除。',
          '<strong>死锁（了解概念）</strong>：双方各自持有部分资源并互相等待对方释放，形成<strong>循环等待</strong>，导致程序<strong>永久阻塞、无法前进</strong>（⚠️ 死锁<strong>不是程序崩溃</strong>）。加锁顺序一致（如所有线程都先 <code>P(s0)</code> 再 <code>P(s1)</code>）即可避免死锁。'
        ]
      }
    ]
  }
];
