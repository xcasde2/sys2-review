/* ==========================================================================
   Uploaded Course Homework Exercises (54 Authentic Questions across Ch 8–12)
   Sources:
     - 异常控制流习题.md (Ch 8: 12 MCQs)
     - 虚拟存储器习题解析.md (Ch 9: 9 MCQs + 2 Multi-Select + 1 16-Blank VM Fill)
     - 系统级IO练习题_题干与解析.md (Ch 10: 10 MCQs)
     - 网络编程复习.md (Ch 11: 10 MCQs)
     - 并发编程与多线程.md (Ch 12: 10 MCQs, incl. SVG deadlock progress graph)
   ========================================================================== */

window.SYS2_DATA = window.SYS2_DATA || {};
window.SYS2_DATA.questions = window.SYS2_DATA.questions || [];

(function () {
  const DEADLOCK_PG_SVG = `
    <svg viewBox="0 0 510 330" width="510" height="330" aria-label="第12章作业第8题：双线程死锁进度图">
      <defs>
        <marker id="hw-pg-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#171A21"/>
        </marker>
      </defs>
      <!-- Axes -->
      <line x1="70" y1="275" x2="430" y2="275" stroke="#171A21" stroke-width="2" marker-end="url(#hw-pg-arr)"/>
      <line x1="70" y1="275" x2="70" y2="22" stroke="#171A21" stroke-width="2" marker-end="url(#hw-pg-arr)"/>
      <text x="436" y="280" font-size="12" font-weight="700" fill="#174E86">Thread 0</text>
      <text x="70" y="15" text-anchor="middle" font-size="12" font-weight="700" fill="#174E86">Thread 1</text>

      <!-- Axis Ticks & Labels (x: 130, 200, 270, 340; y: 220, 165, 110, 55) -->
      <g font-family="JetBrains Mono,monospace" font-size="11.5" font-weight="700" fill="#171A21">
        <line x1="130" y1="275" x2="130" y2="282" stroke="#171A21" stroke-width="1.5"/>
        <text x="102" y="297" text-anchor="middle">P(s₀)</text>
        <line x1="200" y1="275" x2="200" y2="282" stroke="#171A21" stroke-width="1.5"/>
        <text x="165" y="297" text-anchor="middle">P(s₁)</text>
        <line x1="270" y1="275" x2="270" y2="282" stroke="#171A21" stroke-width="1.5"/>
        <text x="235" y="297" text-anchor="middle">V(s₀)</text>
        <line x1="340" y1="275" x2="340" y2="282" stroke="#171A21" stroke-width="1.5"/>
        <text x="305" y="297" text-anchor="middle">V(s₁)</text>

        <line x1="63" y1="220" x2="70" y2="220" stroke="#171A21" stroke-width="1.5"/>
        <text x="58" y="252" text-anchor="end">P(s₁)</text>
        <line x1="63" y1="165" x2="70" y2="165" stroke="#171A21" stroke-width="1.5"/>
        <text x="58" y="197" text-anchor="end">P(s₀)</text>
        <line x1="63" y1="110" x2="70" y2="110" stroke="#171A21" stroke-width="1.5"/>
        <text x="58" y="142" text-anchor="end">V(s₁)</text>
        <line x1="63" y1="55" x2="70" y2="55" stroke="#171A21" stroke-width="1.5"/>
        <text x="58" y="87" text-anchor="end">V(s₀)</text>
      </g>

      <!-- S0 Forbidden Region (x: 130..270, y: 55..165) -->
      <rect x="130" y="55" width="140" height="110" fill="rgba(220, 38, 38, 0.20)" stroke="#DC2626" stroke-width="1"/>
      <text x="200" y="84" text-anchor="middle" font-size="12" font-weight="700" fill="#991B1B">S₀ 的禁止区</text>

      <!-- S1 Forbidden Region (x: 200..340, y: 110..220) -->
      <rect x="200" y="110" width="140" height="110" fill="rgba(220, 38, 38, 0.20)" stroke="#DC2626" stroke-width="1"/>
      <text x="275" y="202" text-anchor="middle" font-size="12" font-weight="700" fill="#991B1B">S₁ 的禁止区</text>

      <!-- Deadlock Region (x: 130..200, y: 165..220) -->
      <rect x="130" y="165" width="70" height="55" fill="rgba(100, 116, 139, 0.35)" stroke="#475569" stroke-width="1.2"/>
      <text x="165" y="198" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1E293B">死锁区</text>
      <circle cx="200" cy="165" r="5" fill="#111827"/>
      <text x="208" y="160" font-size="10.5" font-weight="700" fill="#111827">死锁点</text>

      <!-- Key Waypoints A, X, B, C, E, D, Z -->
      <g font-family="JetBrains Mono,monospace" font-size="12.5" font-weight="800">
        <!-- A (left of X) -->
        <circle cx="96" cy="248" r="5.5" fill="#64748B"/>
        <text x="96" y="238" text-anchor="middle" fill="#475569">A</text>
        <!-- X (current point) -->
        <circle cx="162" cy="248" r="6.5" fill="#D97706" stroke="#FFFFFF" stroke-width="1.5"/>
        <text x="162" y="237" text-anchor="middle" fill="#B45309">X (当前)</text>
        <!-- B (right of X) -->
        <circle cx="255" cy="248" r="5.5" fill="#174E86"/>
        <text x="255" y="238" text-anchor="middle" fill="#174E86">B</text>
        <!-- C (bottom-right past V(s1)) -->
        <circle cx="382" cy="248" r="5.5" fill="#174E86"/>
        <text x="382" y="238" text-anchor="middle" fill="#174E86">C</text>
        <!-- E (left middle) -->
        <circle cx="96" cy="140" r="5.5" fill="#64748B"/>
        <text x="108" y="144" fill="#475569">E</text>
        <!-- D (top left) -->
        <circle cx="96" cy="40" r="5.5" fill="#64748B"/>
        <text x="108" y="44" fill="#475569">D</text>
        <!-- Z (destination top-right) -->
        <circle cx="382" cy="40" r="6.5" fill="#157A45" stroke="#FFFFFF" stroke-width="1.5"/>
        <text x="382" y="28" text-anchor="middle" fill="#14532D">Z (终点)</text>
      </g>

      <!-- Hint dashed guide lines for waypoints -->
      <path d="M 168 248 L 249 248 M 261 248 L 376 248 M 382 242 L 382 47" fill="none" stroke="#174E86" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.55"/>
      <text x="70" y="318" font-size="11" fill="#707887">初始 s₀=s₁=1 · 轨迹只能向右或向上移动，不可进入粉色禁止区与灰色死锁区</text>
    </svg>
  `;

  const homeworkQuestions = [
    /* ==================== CH 8 平时作业（12 单选） ==================== */
    {
      id: 'hw8-1', chapter: 'ch8', type: 'mcq', source: 'hw', hwLabel: '作业原题 #1 (10分)', hot: true,
      stem: '【异常控制流】在下面的代码执行时，哪一种输出序列是可能会出现的？',
      code: 'int main()\n{\n    printf("L0\\n");\n    if (fork() == 0) {\n        printf("L1\\n");\n        if (fork() == 0) {\n            printf("L2\\n");\n        }\n    }\n    printf("Bye\\n");\n    return 0;\n}',
      options: [
        'A. L0 L1 Bye Bye Bye L2',
        'B. L0 Bye L1 L2 Bye Bye',
        'C. L0 Bye L1 Bye Bye L2',
        'D. L0 L2 L1 Bye Bye Bye'
      ],
      answer: 1,
      explain: 'fork() 后父子进程独立调度。父进程可先执行打印 Bye；子进程随后打印 L1 并再次 fork()，孙进程打印 L2，最后两子进程各自打印 Bye，因此 B（L0 Bye L1 L2 Bye Bye）完全可行！核心偏序约束：L1 必先于 L2，且打印 L2 的进程必须在 L2 之后才打印自己的 Bye，因此 3 个 Bye 不可能全出现在 L2 之前（排除 A、C），L2 也不可能先于 L1（排除 D）。'
    },
    {
      id: 'hw8-2', chapter: 'ch8', type: 'mcq', source: 'hw', hwLabel: '作业原题 #2 (8分)', hot: false,
      stem: '【异常控制流】系统调用的返回值，下面说法错误的是：',
      options: [
        'A. 系统调用函数的返回值为非负数时，此时该返回值表示系统调用的执行状态或简单的返回结果',
        'B. 所有的系统调用都有一个 int 型的返回值',
        'C. 系统调用执行错误，返回 -1',
        'D. 系统调用错误时，会设置全局变量 errno。errno 是一个全局变量，它的值表示系统调用执行错误的原因'
      ],
      answer: 1,
      explain: 'B 错误！系统调用的返回类型并不全是 int，例如 read/write 返回 ssize_t（64 位下为 long）、mmap 返回 void* 指针、exit 返回 void 等。A、C、D 符合课件 03. 进程控制给出的 Unix 风格系统调用错误处理规则。'
    },
    {
      id: 'hw8-3', chapter: 'ch8', type: 'mcq', source: 'hw', hwLabel: '作业原题 #3 (8分)', hot: true,
      stem: '【异常控制流】下面哪一种行为会触发陷阱异常？',
      options: [
        'A. 数据奇偶校验错',
        'B. 访问非法地址',
        'C. 磁盘数据就绪',
        'D. 程序断点调试'
      ],
      answer: 3,
      explain: '程序断点调试（如 x86 的 int3 指令）与系统调用一样，属于有意触发的同步陷阱（Trap）异常。A 奇偶校验错属于终止（Abort）；B 访问非法地址属于故障（Fault）；C 磁盘数据就绪属于异步中断（Interrupt）。'
    },
    {
      id: 'hw8-4', chapter: 'ch8', type: 'mcq', source: 'hw', hwLabel: '作业原题 #4 (8分)', hot: true,
      stem: '【异常控制流】关于 fork，下列说法错误的是：',
      options: [
        'A. 子进程获得了和父进程虚拟地址空间相同的副本、获得了父进程打开的文件描述符相同的副本。子进程与父进程完全相同。',
        'B. fork 返回 0，说明当前进程为子进程。如果当前进程为父进程，fork 返回子进程 id',
        'C. fork 成功执行后创建了一个进程',
        'D. 一次调用、两次返回'
      ],
      answer: 0,
      explain: 'A 错误！子进程与父进程并非“完全相同”：子进程拥有【不同于父进程的 PID】，而且其虚拟地址空间是相同但【相互独立】的副本（写时复制），后续各自变量修改互不影响。'
    },
    {
      id: 'hw8-5', chapter: 'ch8', type: 'mcq', source: 'hw', hwLabel: '作业原题 #5 (8分)', hot: true,
      stem: '【异常控制流】关于并发和并行，下列说法错误的是：',
      options: [
        'A. 在时间 t 内，有两个程序执行完成，则这两个程序一定是并发的',
        'B. 多核处理器上可能会同时存在并发和并行的情况',
        'C. 并发是一个在一段时间内的多个进程提供服务，并行是某个时刻多个程序同时执行',
        'D. 并行是并发，但并发不一定并行'
      ],
      answer: 0,
      explain: 'A 错误！两个程序在时间区间 t 内都执行完成，完全可能是【先后顺序执行】的（控制流在时间上毫不重叠），并不能推出它们是并发的。并发要求逻辑控制流在时间上重叠交替推进。'
    },
    {
      id: 'hw8-6', chapter: 'ch8', type: 'mcq', source: 'hw', hwLabel: '作业原题 #6 (8分)', hot: false,
      stem: '【异常控制流】关于 execve，下列说法错误的是：',
      options: [
        'A. 此系统调用用于加载 ELF 程序文件到当前进程中',
        'B. execve 会创建一个进程，并将 ELF 文件加载到该进程中并执行',
        'C. 函数成功执行后不会返回',
        'D. 在 Linux 中，执行一个新的程序通常需要先通过 fork 创建一个新的进程，然后在子进程中通过 execve 加载新的程序'
      ],
      answer: 1,
      explain: 'B 错误！execve 不会创建新进程，而是“借鸡生蛋”用新程序的代码、数据和栈覆盖【当前进程】的映像，原 PID 保持不变。只有 fork 才创建新进程。'
    },
    {
      id: 'hw8-7', chapter: 'ch8', type: 'mcq', source: 'hw', hwLabel: '作业原题 #7 (8分)', hot: false,
      stem: '【异常控制流】关于异常控制流，下列说法正确的是：',
      options: [
        'A. 异常控制流是由于某种系统状态变化所引起的',
        'B. 程序内部执行了跳转指令改变控制流，这就是一种异常控制流的表现形式',
        'C. 程序状态的改变而导致控制流的改变，被称为异常控制流',
        'D. 异常控制流有三种形式：处理器异常、进程上下文切换和信号'
      ],
      answer: 0,
      explain: 'A 正确！课件 02. 异常 Slide 4–5 明确区分：普通跳转/分支/调用响应的是【程序状态】变化（故 B、C 错）；异常控制流（ECF）响应的是【系统状态】变化；且教材共给出四种形式（还包含应用层非本地跳转，故 D 不严谨）。'
    },
    {
      id: 'hw8-8', chapter: 'ch8', type: 'mcq', source: 'hw', hwLabel: '作业原题 #8 (8分)', hot: false,
      stem: '【异常控制流】关于进程回收，下列说法错误的是：',
      options: [
        'A. 进入终止状态的进程不再执行任何指令，但是进程所占用的资源没有释放，此时被称为僵尸进程。',
        'B. 父进程必须要对子进程进行回收，否则将产生内存泄漏，消耗系统资源',
        'C. 进程从 main 函数返回，或者调用 exit 后，进入终止状态。',
        'D. 父进程结束后，如果其子进程没有被回收，则此时会被 1 号进程所回收'
      ],
      answer: 1,
      explain: 'B 错误！根据课件 03. 进程控制 Slide 21：如果父进程终止而不回收子进程，被遗弃的子进程会自动由 1 号 init 进程回收，因此并非所有父进程都“必须”显式回收子进程，仅在长时间运行的进程（如 Shell 和服务器）中才需要显式回收，否则才会不断累积僵尸进程耗尽内核资源。'
    },
    {
      id: 'hw8-9', chapter: 'ch8', type: 'mcq', source: 'hw', hwLabel: '作业原题 #9 (8分)', hot: true,
      stem: '【异常控制流】下面哪一个属于异步异常？',
      options: [
        'A. 中断',
        'B. 陷阱',
        'C. 中止',
        'D. 故障'
      ],
      answer: 0,
      explain: '四类处理器异常中，只有【中断（Interrupt）】是由处理器外部设备/定时器电信号触发的异步异常；陷阱、故障、终止均由执行指令引发，属于同步异常。'
    },
    {
      id: 'hw8-10', chapter: 'ch8', type: 'mcq', source: 'hw', hwLabel: '作业原题 #10 (10分)', hot: true,
      stem: '【异常控制流】进程上下文切换时，哪些不属于进程上下文的内容？',
      options: [
        'A. 状态寄存器',
        'B. 异常表基地址寄存器',
        'C. 通用寄存器的值',
        'D. 程序计数器的值'
      ],
      answer: 1,
      explain: 'B 正确！异常表基地址寄存器（ETBR）指向全系统唯一的内核异常表，属于处理器/内核全局状态，不随单个进程切换而变化；通用寄存器、程序计数器（PC）与状态寄存器（条件码）均属于各进程私有的上下文，切换时必须保存和恢复。'
    },
    {
      id: 'hw8-11', chapter: 'ch8', type: 'mcq', source: 'hw', hwLabel: '作业原题 #11 (8分)', hot: false,
      stem: '【异常控制流】以下哪种事件会触发中断异常？',
      options: [
        'A. 键盘输入',
        'B. 执行非法指令',
        'C. 整数除 0',
        'D. 系统调用指令 syscall'
      ],
      answer: 0,
      explain: '键盘输入来自外部 I/O 设备，通过处理器中断引脚触发异步【中断异常】；非法指令属于终止/故障，整数除 0 属于故障，syscall 属于陷阱。'
    },
    {
      id: 'hw8-12', chapter: 'ch8', type: 'mcq', source: 'hw', hwLabel: '作业原题 #12 (8分)', hot: true,
      stem: '【异常控制流】关于异常处理，下列说法错误的是：',
      options: [
        'A. 异常号是异常表的索引，通过异常号可以找到异常表中存储着对应编号的异常处理函数的入口地址',
        'B. 异常事件到达后，控制流发生改变进入异常处理函数的过程是由软件指令实现的',
        'C. 不同的异常事件到达处理器会产生不同的异常号',
        'D. 异常表基地址寄存器中存储着异常表的入口地址'
      ],
      answer: 1,
      explain: 'B 错误！老师课上连强调两遍：从异常发生、用 ETBR + 异常号查异常表到跳转到异常处理函数入口，【全程完全由硬件实现，没有任何软件参与】！异常处理函数本身的代码才由软件执行。'
    },

    /* ==================== CH 9 平时作业（9 单选 + 2 多选 + 1 综合 16 空） ==================== */
    {
      id: 'hw9-1', chapter: 'ch9', type: 'mcq', source: 'hw', hwLabel: '作业原题 #1', hot: true,
      stem: '【虚拟内存】关于快表（TLB），下列描述正确的是（ ）',
      options: [
        'A. 快表和页表的关系与 Cache 和内存的关系类似',
        'B. 快表访问速度和 Cache 一样',
        'C. 快表访问速度快，所以命中率不高',
        'D. 快表不是硬件结构'
      ],
      answer: 0,
      explain: 'A 正确！TLB 是页表的硬件缓存（MMU 内部高速 SRAM），就像 Cache 是主存的缓存。B 错（TLB 体积更小、位于 MMU 内，速度比普通 L1 Cache 更快）；C 错（因局部性原理 TLB 命中率极高，通常 >90%）；D 错（TLB 正是专用硬件相联缓存）。'
    },
    {
      id: 'hw9-2', chapter: 'ch9', type: 'mcq', source: 'hw', hwLabel: '作业原题 #2', hot: false,
      stem: '【虚拟内存】在空闲链表中不需要的标记位是（ ）',
      options: [
        'A. 边界标记',
        'B. 块大小记录',
        'C. 垃圾回收标记',
        'D. 分配/空闲标记'
      ],
      answer: 2,
      explain: 'C 正确！空闲链表用于显式动态内存分配器（malloc/free），需要块大小、分配/空闲标志位以及脚部边界标记支持合并；“垃圾回收标记”是隐式分配器（Mark & Sweep GC）才使用的标记位。'
    },
    {
      id: 'hw9-3', chapter: 'ch9', type: 'mcq', source: 'hw', hwLabel: '作业原题 #3', hot: true,
      stem: '【虚拟内存】关于缺页故障，以下描述正确的是（ ）',
      options: [
        'A. 从页表中无法确定是否缺页',
        'B. 如果工作集小于主存容量，那么就不会出现缺页故障',
        'C. 缺页的处理方式和高速缓存未命中的处理方式完全一致',
        'D. 缺页故障是同步异常中的一种，可以恢复，恢复后重新执行该指令'
      ],
      answer: 3,
      explain: 'D 正确！缺页是最典型的同步可恢复故障（Fault），OS 调页并更新 PTE 后返回【重新执行引发故障的那条指令】。A 错（PTE 有效位 v=0 即缺页）；B 错（程序冷启动首次访问时仍有必要的强制性缺页）；C 错（Cache 未命中由硬件处理，缺页陷入 OS 内核处理并涉及磁盘 I/O）。'
    },
    {
      id: 'hw9-4', chapter: 'ch9', type: 'mcq', source: 'hw', hwLabel: '作业原题 #4', hot: true,
      stem: '【虚拟内存】下面描述的情况不可能出现的是（ ）',
      options: [
        'A. 页表命中，Cache 未命中',
        'B. 页表命中，Cache 命中',
        'C. 快表命中，Cache 命中',
        'D. 快表命中，页表未命中（缺页）'
      ],
      answer: 3,
      explain: 'D 不可能出现！TLB 只缓存当前已在物理内存中的有效页表项（页面被换出时对应 TLB 表项同步失效），因此【TLB 命中 ⇒ 页表必然命中】，绝不可能在快表命中的同时发生缺页！而 Cache 命中与否独立于 TLB/页表命中。'
    },
    {
      id: 'hw9-5', chapter: 'ch9', type: 'mcq', source: 'hw', hwLabel: '作业原题 #5', hot: true,
      stem: '【虚拟内存】在页表的结构中，不存在下面哪一项（ ）',
      options: [
        'A. 权限位',
        'B. 物理页号',
        'C. 有效位',
        'D. 虚拟页号'
      ],
      answer: 3,
      explain: 'D 正确！页表是以虚拟页号（VPN）为数组下标直接索引的线性数组（PTBR + VPN），就像数组元素不需要存自己的下标一样，PTE 中存的是有效位、权限位与物理页号（PPN），【不存虚拟页号 VPN】！'
    },
    {
      id: 'hw9-6', chapter: 'ch9', type: 'mcq', source: 'hw', hwLabel: '作业原题 #6', hot: true,
      stem: '【虚拟内存】关于内存映射描述有误的是（ ）',
      options: [
        'A. 操作系统为用户程序提供了进行内存映射的系统调用',
        'B. fork 创建进程时，使用写时复制（COW）技术',
        'C. 私有对象采用写时复制技术（COW），遇到写入数据指令的时候，该指令能够直接完成对象数据的复制',
        'D. 两个进程可以映射到同一个共享对象空间'
      ],
      answer: 2,
      explain: 'C 有误！用户态写指令本身无法完成 COW 复制：写入被标为只读的 COW 页面会先触发【保护故障异常】，由【内核异常处理程序】分配新物理页、复制原页内容、改 PTE 为可写，最后返回重启该写指令！'
    },
    {
      id: 'hw9-7', chapter: 'ch9', type: 'mcq', source: 'hw', hwLabel: '作业原题 #7', hot: true,
      stem: '【虚拟内存】虚拟内存的组织中，下面哪一项不是因为巨大的未命中惩罚而设计的（ ）',
      options: [
        'A. 采用全相联结构',
        'B. 采用回写策略',
        'C. 使用较大的页',
        'D. 使用页表'
      ],
      answer: 3,
      explain: 'D 正确！因为磁盘比 DRAM 慢约 100,000 倍、缺页惩罚巨大，虚拟内存专门采用了三项优化：较大的页（4KB~4MB）、全相联放置、回写策略（以及复杂软件替换算法）。而“页表”只是实现地址映射的基础数据结构，不是为缓解未命中惩罚才设计的。'
    },
    {
      id: 'hw9-8', chapter: 'ch9', type: 'mcq', source: 'hw', hwLabel: '作业原题 #8', hot: false,
      stem: '【虚拟内存】对于 C 语言的动态内存分配器，下列说法正确的是（ ）',
      options: [
        'A. 使用 malloc 可以直接申请一片物理内存',
        'B. malloc 返回的指针，指向当前已分配数据块的可使用的有效载荷的起始位置。需要满足内存对齐需求',
        'C. malloc 只会从当前已有的堆空间中选择适当的空闲块并进行分配，不会增加堆空间的总大小',
        'D. free 可以释放掉一个已分配块的某个局部'
      ],
      answer: 1,
      explain: 'B 正确！malloc 返回指向有效载荷（payload，不含块头）起始位置的对齐指针（8B/16B 对齐）。A 错（申请的是虚拟内存）；C 错（堆不够时内部调 sbrk 扩展堆）；D 错（free 必须整块释放且参数必须是 malloc/realloc 返回的指针）。'
    },
    {
      id: 'hw9-9', chapter: 'ch9', type: 'mcq', source: 'hw', hwLabel: '作业原题 #9', hot: true,
      stem: '【虚拟内存】关于虚拟存储器，下面哪一项描述是错误的？（ ）',
      options: [
        'A. 虚拟存储器可以简化程序链接和加载的过程',
        'B. 多级页表可以加快地址翻译的速度',
        'C. 每个进程都有一个专用的页表',
        'D. 存在一个专用寄存器用于保存第一级页表的入口地址，且该地址为物理地址'
      ],
      answer: 1,
      explain: 'B 错误！必考高频陷阱：多级页表是用来【节省页表占用内存空间】的，反而增加了未命中 TLB 时的查表访存次数；真正加快地址翻译的是【TLB 快表】！D 正确（PTBR/CR3 必须存物理地址，否则查页表陷入无限递归）。'
    },
    {
      id: 'hw9-10', chapter: 'ch9', type: 'multi', source: 'hw', hwLabel: '作业原题 #10 · 多选', hot: true,
      stem: '【虚拟内存 · 多选题】下面哪些结构中可能会存储虚拟地址页号（VPN）（ ）',
      options: [
        'A. 虚拟地址',
        'B. TLB（快表）',
        'C. 全局描述符表',
        'D. 多级页表中的顶层页表的页表项中'
      ],
      answer: [0, 1],
      explain: '答案：A、B！需要用 VPN 进行相联比对或组成地址的地方才存 VPN：虚拟地址高位本身就是 VPN（A 对）；TLB 缓存 VPN→PTE 映射，需存 TLBT/VPN 做匹配（B 对）。全局描述符表 GDT 存段描述符（基址/限界/权限，C 错）；页表项存的是下级页表或物理页的 PPN，VPN 仅作为查表下标不存入表项（D 错）。'
    },
    {
      id: 'hw9-11', chapter: 'ch9', type: 'multi', source: 'hw', hwLabel: '作业原题 #11 · 多选', hot: false,
      stem: '【虚拟内存 · 多选题】动态内存分配器吞吐量指标的因素包括（ ）',
      options: [
        'A. 不同的空闲块跟踪策略（隐式空闲链表、显式空闲链表、分离空闲链表）',
        'B. 新请求的块放置策略',
        'C. 堆空间的内存利用率',
        'D. 释放内存后的块合并策略'
      ],
      answer: [0, 1, 3],
      explain: '答案：A、B、D！空闲块组织方式（隐式/显式/分离）、放置策略（First/Next/Best Fit）、分割策略与合并策略（立即/延迟）共同直接决定吞吐量；而“堆空间的内存利用率”（C）是与吞吐量并列且相互权衡（trade-off）的另一项性能指标，不是影响吞吐量的设计因素。'
    },
    {
      id: 'hw9-12', chapter: 'ch9', type: 'multifill', source: 'hw', hwLabel: '🔥 作业原题 #12 · 16空必考大题', hot: true,
      stem: '【虚拟内存 · 16 空综合填空大题（与课件 Slide 19–21 同表！）】系统特性：14-bit 虚拟地址，12-bit 物理地址，64B 页；4 路组相联 16 项 TLB；16 组 1 块 4B 直接映射 Cache；单级页表；处理器采用【大端字节序】。\n(1) 计算 14-bit 虚拟地址与 12-bit 物理地址各字段位长（空1–4）；\n(2) 当处理器加载虚拟地址为 0x036A 的 short（2 字节大端）类型数据时，完成下方全部 16 空填空！（十六进制不用写 0x，命中/未命中请填中文；可点击按钮直达 Lab 1 查看三张完整硬件原表）',
      labJump: { lab: 'vm-translate', va: 0x036A, dataType: 'short' },
      blanks: [
        { key: 'b1', label: '空1 VPN位长', answers: ['8'], display: '8' },
        { key: 'b2', label: '空2 VPO位长', answers: ['6'], display: '6' },
        { key: 'b3', label: '空3 PPN位长', answers: ['6'], display: '6' },
        { key: 'b4', label: '空4 PPO位长', answers: ['6'], display: '6' },
        { key: 'b5', label: '空5 VPN (0x__)', answers: ['0D', 'D'], display: '0D' },
        { key: 'b6', label: '空6 VPO (0x__)', answers: ['2A'], display: '2A' },
        { key: 'b7', label: '空7 TLBI (0x__)', answers: ['01', '1'], display: '01' },
        { key: 'b8', label: '空8 TLBT (0x__)', answers: ['03', '3'], display: '03' },
        { key: 'b9', label: '空9 TLB(命中/未命中)', answers: ['命中', 'Y'], display: '命中' },
        { key: 'b10', label: '空10 PPN (0x__)', answers: ['2D'], display: '2D' },
        { key: 'b11', label: '空11 PA (0x__)', answers: ['B6A', '0B6A'], display: 'B6A' },
        { key: 'b12', label: '空12 CT (0x__)', answers: ['2D'], display: '2D' },
        { key: 'b13', label: '空13 CI (0x__)', answers: ['A', '0A'], display: 'A' },
        { key: 'b14', label: '空14 CO (0x__)', answers: ['2', '02'], display: '2' },
        { key: 'b15', label: '空15 Cache(命中/未命中)', answers: ['命中', 'Y'], display: '命中' },
        { key: 'b16', label: '空16 short数据(0x__)', answers: ['DA3B'], display: 'DA3B' }
      ],
      explain: '全过程解析：① 页 64B=2⁶ ⇒ VPO=PPO=6b，VPN=14-6=8b，PPN=12-6=6b。② 0x036A = 00 0011 01 | 101010 ⇒ VPN=0x0D，VPO=0x2A；4 组 TLB 需 2 位 TLBI=01(0x01)，高 6 位 TLBT=000011(0x03)。③ 查 TLB Set 1 有 Tag=03, Valid=1, PPN=2D ⇒ TLB 命中！④ 拼 PA = PPN(101101) ∥ PPO(101010) = 1011 0110 1010₂ = 0xB6A。⑤ 拆 Cache：CT=0x2D(6b)，CI=1010₂=0xA(4b)，CO=10₂=2(2b) ⇒ 查 Cache 组 A 得 Tag=2D, Valid=1 ⇒ Cache 命中！⑥ 块内 4 字节为 93 15 DA 3B，CO=2 起取 2 字节 short（DA、3B），大端序低地址为高位 ⇒ 最终数据 0xDA3B！'
    },

    /* ==================== CH 10 平时作业（10 单选） ==================== */
    {
      id: 'hw10-1', chapter: 'ch10', type: 'mcq', source: 'hw', hwLabel: '作业原题 #1 (10分)', hot: true,
      stem: '【系统级 I/O】关于下面的 rio_readn 代码，下列说法正确的是（ ）',
      code: 'ssize_t rio_readn(int fd, void *usrbuf, size_t n) {\n    size_t nleft = n;\n    ssize_t nread;\n    char *bufp = usrbuf;\n    while (nleft > 0) {\n        if ((nread = read(fd, bufp, nleft)) < 0) {\n            if (errno == EINTR)\n                nread = 0;\n            else\n                return -1;\n        } else if (nread == 0)\n            break;\n        nleft -= nread;\n        bufp += nread;\n    }\n    return (n - nleft);\n}',
      options: [
        'A. 只有在读到文件结尾时（EOF），函数才会返回',
        'B. rio_readn 函数不会出现短计数问题',
        'C. errno == EINTR 表示由于信号中断了 read 操作，因此本次操作没有读到任何数据，但会继续尝试进行 read 操作',
        'D. 只有 n 个字节的数据全部读取完成时，函数才会返回'
      ],
      answer: 2,
      explain: 'C 正确！errno == EINTR 说明 read 被信号处理程序打断，置 nread=0 后循环会自动重启 read。A、D 错（读满 n 字节、遇到 EOF 或出错 -1 都会返回）；B 错（rio_readn 遇到 EOF 时依然会返回不足值即短计数，只有 rio_writen 永不短计数）。'
    },
    {
      id: 'hw10-2', chapter: 'ch10', type: 'mcq', source: 'hw', hwLabel: '作业原题 #2 (10分)', hot: true,
      stem: '【系统级 I/O】关于 I/O 函数的选择，下面的说法正确的是（ ）',
      options: [
        'A. Unix I/O、RIO 和标准 I/O 可以在操作同一个文件时混合使用',
        'B. 由于支持缓冲区操作，因此对套接字进行操作时最好使用标准 I/O',
        'C. 对磁盘中的文件连续执行写入操作时，使用 Unix I/O 性能最好',
        'D. 在信号处理函数中，向标准输出进行写操作可以使用 Unix I/O 的 write 函数'
      ],
      answer: 3,
      explain: 'D 正确！write 是异步信号安全的，可在信号处理程序中安全输出（printf 不安全）。A 错（不要混用带缓冲和无缓冲 I/O）；B 错（套接字应用 RIO，避免标准 I/O）；C 错（磁盘连续小写入优先用带缓冲的标准 I/O 减少系统调用开销）。'
    },
    {
      id: 'hw10-3', chapter: 'ch10', type: 'mcq', source: 'hw', hwLabel: '作业原题 #3 (10分)', hot: true,
      stem: '【系统级 I/O】关于 Unix I/O 系统调用的短计数问题，下面说法正确的是（ ）',
      options: [
        'A. 实际进行读/写的长度可能小于请求的长度',
        'B. 读/写操作时返回的数据长度不准确',
        'C. 只有当已经完成全部文件内容的读取后，再进行 read 操作的返回值才会为 0',
        'D. 进行读操作时，实际读取的数据长度可能会超出缓冲区的大小'
      ],
      answer: 0,
      explain: 'A 正是短计数（不足值）的定义！B 错（返回值准确反映本次传送的字节数）；C 错（用 lseek 直接跳到末尾再 read 也会返回 0）；D 错（read 最多读入第 3 参数指定长度，绝不越界）。'
    },
    {
      id: 'hw10-4', chapter: 'ch10', type: 'mcq', source: 'hw', hwLabel: '作业原题 #4 (10分)', hot: false,
      stem: '【系统级 I/O】Linux 操作系统中关于文件的定义，下面的说法错误的是（ ）',
      options: [
        'A. 普通文件可以分为文本文件和二进制文件',
        'B. Word 程序编辑的 docx 文件是文本文件',
        'C. JPEG 图像文件是二进制文件',
        'D. Linux 将系统中管理的资源（普通文件、I/O 设备、套接字）都抽象为文件操作进行管理'
      ],
      answer: 1,
      explain: 'B 错误！Word 的 .docx 文件本质上是 ZIP 压缩包格式，属于【二进制文件】，而非只含纯 ASCII/Unicode 字符的文本文件。'
    },
    {
      id: 'hw10-5', chapter: 'ch10', type: 'mcq', source: 'hw', hwLabel: '作业原题 #5 (10分)', hot: true,
      stem: '【系统级 I/O】关于描述符表、打开文件表、v-node 表，下面说法错误的是（ ）',
      options: [
        'A. 每个进程都拥有一个描述符表',
        'B. 打开文件表由操作系统维护，包含目前系统中所有的打开文件信息，由所有进程共享',
        'C. 通过 fork 调用创建一个子进程后，父进程和子进程将会共用同一个描述符表',
        'D. v-node 表由所有进程共享，包含了对应文件的元数据信息'
      ],
      answer: 2,
      explain: 'C 错误！高频文字陷阱：fork 之后父子进程各自拥有【独立的一份描述符表副本】（并非共用同一张描述符表），但表中对应表项指针指向内核【同一个打开文件表表项】（从而共享文件游标，refcnt+1）。'
    },
    {
      id: 'hw10-6', chapter: 'ch10', type: 'mcq', source: 'hw', hwLabel: '作业原题 #6 (10分)', hot: true,
      stem: '【系统级 I/O】在标准 I/O 中，不使用缓冲区的文件是（ ）',
      options: [
        'A. 常规文件',
        'B. 标准输入',
        'C. 标准输出',
        'D. 标准错误'
      ],
      answer: 3,
      explain: 'D 正确！stderr（标准错误）无缓冲，确保错误日志立刻输出不因崩溃丢失；stdin、stdout 和常规文件均带有用户态缓冲区。'
    },
    {
      id: 'hw10-7', chapter: 'ch10', type: 'mcq', source: 'hw', hwLabel: '作业原题 #7 (10分)', hot: true,
      stem: '【系统级 I/O】下面的代码在终端环境下执行期间，共调用了几次 Unix I/O 的 write 函数（ ）',
      code: 'int main()\n{\n    printf("a");\n    printf("b\\n");\n    printf("c");\n    printf("d");\n    fflush(stdout);\n    exit(0);\n}',
      options: [
        'A. 3',
        'B. 2',
        'C. 4',
        'D. 1'
      ],
      answer: 1,
      explain: '答案：B（2 次）！stdout 连接终端默认行缓冲：① printf("a") 入缓冲；② printf("b\\n") 遇换行符 \\n 触发第 1 次 write("ab\\n")；③ printf("c")、printf("d") 入缓冲；④ fflush(stdout) 强制触发第 2 次 write("cd")；⑤ exit(0) 时缓冲区已空，不再调用 write！共 2 次。'
    },
    {
      id: 'hw10-8', chapter: 'ch10', type: 'mcq', source: 'hw', hwLabel: '作业原题 #8 (10分)', hot: false,
      stem: '【系统级 I/O】关于 Unix I/O 中的 read 函数，下面说法错误的是（ ）',
      options: [
        'A. 第一个参数为文件描述符，数据类型为 int',
        'B. 返回值为本次操作实际读取的数据长度',
        'C. 第三个参数为实际读取的数据长度',
        'D. 在 read 时如果遇到文件的结束标志（EOF），则本次操作结束，并返回实际读取的数据'
      ],
      answer: 2,
      explain: 'C 错误！ssize_t read(int fd, void *buf, size_t n) 中，第 3 个参数 n 是【请求读取的最大字节数】，实际读取长度由【返回值】给出（受短计数影响可能小于 n）。'
    },
    {
      id: 'hw10-9', chapter: 'ch10', type: 'mcq', source: 'hw', hwLabel: '作业原题 #9 (10分)', hot: true,
      stem: '【系统级 I/O】关于 I/O 重定向，下面说法错误的是（ ）',
      options: [
        'A. 在父进程中调用 dup2 可以实现对子进程的 I/O 重定向',
        'B. 将进程的标准输入重定向到一个文件后，该进程后续从标准输入中获取的数据将都会来自该文件',
        'C. 标准输入、标准输出和标准错误都可以进行重定向操作',
        'D. 重定向的目标可以是普通文件、套接字、或 I/O 设备'
      ],
      answer: 0,
      explain: 'A 错误！fork 之后父子进程描述符表相互独立，父进程调用 dup2 只能改自己的描述符表，无法影响已创建的子进程。Shell 重定向都是在【fork 后的子进程中、execve 之前】调用 dup2！'
    },
    {
      id: 'hw10-10', chapter: 'ch10', type: 'mcq', source: 'hw', hwLabel: '作业原题 #10 (10分)', hot: false,
      stem: '【系统级 I/O】关于 Linux 文件系统中的目录，下面说法正确的是（ ）',
      options: [
        'A. 空目录中没有任何内容',
        'B. rmdir 命令只能删除空目录',
        'C. 可以使用 mkdir 命令更改当前工作目录',
        'D. "." 表示当前目录的上一级目录'
      ],
      answer: 1,
      explain: 'B 正确！rmdir 只能删除空目录。A 错（空目录至少包含 "." 和 ".." 两项）；C 错（mkdir 创建目录，cd 才更改 cwd）；D 错（"." 是当前目录，".." 才是上一级父目录）。'
    },

    /* ==================== CH 11 平时作业（10 单选） ==================== */
    {
      id: 'hw11-1', chapter: 'ch11', type: 'mcq', source: 'hw', hwLabel: '作业原题 #1', hot: true,
      stem: '【网络编程】关于关闭套接字，下面说法正确的是（ ）',
      options: [
        'A. 关闭套接字必须由客户端主动发起',
        'B. 套接字描述符表示的是一个网络连接，不关闭也不会占用系统资源',
        'C. 当网络一端的套接字关闭后，网络另一端的套接字会主动关闭',
        'D. 当某一方的套接字关闭后，会向另一方的套接字发送一个 EOF'
      ],
      answer: 3,
      explain: 'D 正确！一方调用 close() 发送 FIN 报文，另一方后续调用 read/rio_readlineb 时会收到 0（即 EOF），但另一方仍需显式调用 close() 释放自己的描述符与内核资源（排除 B、C）；客户端与服务器均可主动发起关闭（排除 A）。'
    },
    {
      id: 'hw11-2', chapter: 'ch11', type: 'mcq', source: 'hw', hwLabel: '作业原题 #2', hot: true,
      stem: '【网络编程】在 TCP/IP 协议中，数据传输使用哪种字节序？（ ）',
      options: [
        'A. 大端',
        'B. 用户自行配置',
        'C. 与当前运行协议的计算机处理器的字节序相同',
        'D. 小端'
      ],
      answer: 0,
      explain: 'A 正确！TCP/IP 统一规定网络字节序为【大端字节序】（高位字节存低地址、先发送），x86 主机字节序为小端，需通过 htons/htonl/ntohs/ntohl 转换。'
    },
    {
      id: 'hw11-3', chapter: 'ch11', type: 'mcq', source: 'hw', hwLabel: '作业原题 #3', hot: false,
      stem: '【网络编程】在 TCP/IP 协议中，哪一项用于标识网络中的主机（ ）',
      options: [
        'A. 套接字',
        'B. 物理地址',
        'C. IP 地址',
        'D. 端口'
      ],
      answer: 2,
      explain: '口诀：IP 地址标识互联网中的【主机】（网络层），端口标识主机上的【进程】（传输层），IP + 端口 = 套接字，MAC 物理地址仅在局域网内标识网卡（链路层）。'
    },
    {
      id: 'hw11-4', chapter: 'ch11', type: 'mcq', source: 'hw', hwLabel: '作业原题 #4', hot: false,
      stem: '【网络编程】Web 服务基于以下哪种应用层协议实现（ ）',
      options: [
        'A. TCP',
        'B. UDP',
        'C. IP',
        'D. HTTP'
      ],
      answer: 3,
      explain: 'D 正确！题目问的是【应用层协议】，HTTP（超文本传输协议）属于应用层；TCP、UDP 属于传输层，IP 属于网络层。'
    },
    {
      id: 'hw11-5', chapter: 'ch11', type: 'mcq', source: 'hw', hwLabel: '作业原题 #5', hot: false,
      stem: '【网络编程】关于套接字，下面说法正确的是（ ）',
      options: [
        'A. 套接字必须使用专用读写函数才能进行网络通信',
        'B. 可以使用 open 系统调用创建新的套接字',
        'C. 只能完成单向通信',
        'D. 是一个文件描述符'
      ],
      answer: 3,
      explain: 'D 正确！在应用程序视角中，套接字就是一个文件描述符，可以用普通 Unix I/O（read/write）或 RIO 读写（A 错）；由 socket() 而非 open() 创建（B 错）；TCP 套接字是全双工双向通信的（C 错）。'
    },
    {
      id: 'hw11-6', chapter: 'ch11', type: 'mcq', source: 'hw', hwLabel: '作业原题 #6', hot: true,
      stem: '【网络编程】阅读 TinyWeb 源码，关于其中 CGI 规范实现，下面说法错误的是（ ）',
      options: [
        'A. 服务器进程通过环境变量向子进程传递数据',
        'B. 子进程可以通过 getenv 函数获取环境变量',
        'C. 父进程接收子进程的输出结果，并将结果写入连接描述符中',
        'D. 服务器进程创建子进程负责处理动态生成的数据'
      ],
      answer: 2,
      explain: 'C 错误！在 TinyWeb serve_dynamic 中，父进程并【不接收】子进程输出，而是子进程在 Execve 前调用 Dup2(fd, STDOUT_FILENO) 把标准输出直接重定向到已连接套接字 fd，由 CGI 子进程直接输出给客户端，父进程只负责 Wait(NULL) 回收！'
    },
    {
      id: 'hw11-7', chapter: 'ch11', type: 'mcq', source: 'hw', hwLabel: '作业原题 #7', hot: false,
      stem: '【网络编程】关于客户端-服务器模型，下面说法错误的是（ ）',
      options: [
        'A. 服务器监听用户请求，并为用户提供服务',
        'B. 大多数网络应用都是基于此模型实现',
        'C. 通常客户端为请求的主动发起方',
        'D. 服务器必须运行在远程的网络主机上'
      ],
      answer: 3,
      explain: 'D 错误！课件 10. 网络 Slide 2 明确标注：客户端和服务器都是【进程】而非主机，它们完全可以运行在【同一台主机】上（例如通过 localhost / 127.0.0.1 通信）。'
    },
    {
      id: 'hw11-8', chapter: 'ch11', type: 'mcq', source: 'hw', hwLabel: '作业原题 #8', hot: true,
      stem: '【网络编程】关于 HTTP 协议，下面说法错误的是（ ）',
      options: [
        'A. HTTP 请求中包含了一个请求行和零个或多个请求头',
        'B. HTTP 响应中只包含一个响应行和零个或多个响应头',
        'C. 在一次连接中，由客户端主动发送请求，服务器被动做出响应',
        'D. HTTP 响应中的数据，可以是服务器上的静态资源，也可以是服务器动态生成的数据'
      ],
      answer: 1,
      explain: 'B 错误！HTTP 响应除响应行、零或多个响应头与空行外，还包含【响应主体（Response Body，即 HTML/图像等实际内容）】，说“只包含”遗漏了响应主体。'
    },
    {
      id: 'hw11-9', chapter: 'ch11', type: 'mcq', source: 'hw', hwLabel: '作业原题 #9', hot: true,
      stem: '【网络编程】客户端创建套接字的流程是（ ）',
      options: [
        'A. getaddrinfo → socket → listen → connect',
        'B. getaddrinfo → socket → connect',
        'C. getaddrinfo → socket → bind → listen → accept',
        'D. getaddrinfo → bind → connect'
      ],
      answer: 1,
      explain: 'B 正确！客户端（open_clientfd）：getaddrinfo → socket → connect；服务器（open_listenfd）：getaddrinfo → socket → bind → listen → accept（选项 C）。'
    },
    {
      id: 'hw11-10', chapter: 'ch11', type: 'mcq', source: 'hw', hwLabel: '作业原题 #10', hot: false,
      stem: '【网络编程】DNS 协议的作用是（ ）',
      options: [
        'A. 实现域名与 IP 地址之间的双向解析',
        'B. 提供网络数据报的路由服务',
        'C. 将数据复制到局域网的其他端口上',
        'D. 两个网络适配器之间数据的传输功能'
      ],
      answer: 0,
      explain: 'A 正确！DNS 实现域名 ↔ IP 双向解析（对应 getaddrinfo 与 getnameinfo）。B 是网络层 IP/路由器职责，C 是集线器 Hub，D 是链路层职责。'
    },

    /* ==================== CH 12 平时作业（10 单选，含 SVG 进度图） ==================== */
    {
      id: 'hw12-1', chapter: 'ch12', type: 'mcq', source: 'hw', hwLabel: '作业原题 #1 (10分)', hot: true,
      stem: '【并发与同步】设有 5 个线程共享使用一个设备，如果最多允许有 3 个线程同时使用该设备，则该设备所对应的信号量的初值应是（ ）',
      options: [
        'A. 0',
        'B. 5',
        'C. 1',
        'D. 3'
      ],
      answer: 3,
      explain: 'D 正确！计数信号量的初值等于【最多允许同时使用该资源的线程个数】。初值设为 3，前 3 个线程执行 P 操作后信号量由 3→2→1→0 顺利进入，第 4、5 个线程将被阻塞等待。'
    },
    {
      id: 'hw12-2', chapter: 'ch12', type: 'mcq', source: 'hw', hwLabel: '作业原题 #2 (10分)', hot: true,
      stem: '【并发与同步】以下代码是基于进程的并发 echo 服务，则下列说法错误的是（ ）',
      code: ' 7  Signal(SIGCHLD, sigchld_handler);\n 8  listenfd = Open_listenfd(argv[1]);\n 9  while (1) {\n10      clientlen = sizeof(struct sockaddr_storage);\n11      connfd = Accept(listenfd, (SA *) &clientaddr, &clientlen);\n12      if (Fork() == 0) {\n13          Close(listenfd);\n14          echo(connfd);\n15          Close(connfd);\n16          exit(0);\n17      }\n18      Close(connfd);\n19  }',
      options: [
        'A. 每次有客户端连接时，都会创建一个新的文件描述符，存入 connfd 中。',
        'B. 第 15 行和第 18 行均为 Close(connfd)，原因为父子进程需要分别关闭 connfd。',
        'C. 父进程应该像子进程要执行的代码一样，关闭 listenfd 和 connfd，故应该在第 18 行前加一行：Close(listenfd)',
        'D. 如果删除第 18 行 Close(connfd)，会造成大量文件描述符无法及时关闭，内存泄露。'
      ],
      answer: 2,
      explain: 'C 错误！父进程在 while(1) 中要持续使用 listenfd 调用 Accept() 接收新客户端，【绝不能关闭 listenfd】；只有不负责监听的子进程才应 Close(listenfd)。而父子各自 Close(connfd) 是为了让打开文件表 refcnt 从 2 降回 0，彻底关闭连接。'
    },
    {
      id: 'hw12-3', chapter: 'ch12', type: 'mcq', source: 'hw', hwLabel: '作业原题 #3 (10分)', hot: true,
      stem: '【并发与同步】sem_post() 函数中对信号量 s 执行 s++ 操作，不会出现竞争条件，而普通的线程中循环执行 cnt++ 操作就会出现竞争条件，原因是（ ）',
      options: [
        'A. 变量 cnt 在各个线程中共享，信号量 s 不共享',
        'B. 信号量 s 自己会保护自己，不会出现竞争条件',
        'C. 因为 s++ 没有在循环中执行，而 cnt++ 是在循环中执行的',
        'D. sem_post() 是原子操作，不会被打断'
      ],
      answer: 3,
      explain: 'D 正确！普通 cnt++ 在底层拆成 Load/Update/Store 三条指令易交错引发竞争；而 sem_post()（V 操作）和 sem_wait()（P 操作）的测试与增减由系统保证为不可分割的【原子操作】，不会被其他线程打断。'
    },
    {
      id: 'hw12-4', chapter: 'ch12', type: 'mcq', source: 'hw', hwLabel: '作业原题 #4 (10分)', hot: true,
      stem: '【并发与同步】在下面的多线程代码中（sharing.c），说法错误的是（ ）',
      code: 'char **ptr;\nint main() {\n    long i;\n    pthread_t tid;\n    char *msgs[2] = { "Hello from foo", "Hello from bar" };\n    ptr = msgs;\n    for (i = 0; i < 2; i++)\n        Pthread_create(&tid, NULL, thread, (void *)i);\n    Pthread_exit(NULL);\n}\nvoid *thread(void *vargp) {\n    long myid = (long)vargp;\n    static int cnt = 0;\n    printf("[%ld]: %s (cnt=%d)\\n", myid, ptr[myid], ++cnt);\n    return NULL;\n}',
      options: [
        'A. msgs 所对应的内存单元，在主线程的本地栈上',
        'B. myid 所对应的内存单元，不可以被主线程访问到',
        'C. msgs 所对应的内存单元，不可以被对等线程访问到',
        'D. myid 所对应的内存单元，在对等线程的本地栈上'
      ],
      answer: 2,
      explain: 'C 错误！尽管 msgs 位于主线程栈上，但操作上线程栈不受硬件隔离保护——主线程通过 ptr = msgs 把栈地址暴露给了全局变量，对等线程正通过 ptr[myid] 直接访问到了主线程栈上的 msgs！'
    },
    {
      id: 'hw12-5', chapter: 'ch12', type: 'mcq', source: 'hw', hwLabel: '作业原题 #5 (10分)', hot: true,
      stem: '【并发与同步】以下关于线程安全函数与可重入函数的说法，正确的是（ ）',
      options: [
        'A. 可重入函数一定是线程安全函数',
        'B. 可重入函数一定不是线程安全函数',
        'C. 线程安全函数一定不是可重入函数',
        'D. 线程安全函数一定是可重入函数'
      ],
      answer: 0,
      explain: 'A 正确！可重入函数不访问任何共享数据，是线程安全函数的真子集：可重入 ⇒ 一定线程安全；但加锁的线程安全函数访问了共享变量，不一定可重入。'
    },
    {
      id: 'hw12-6', chapter: 'ch12', type: 'mcq', source: 'hw', hwLabel: '作业原题 #6 (10分)', hot: false,
      stem: '【并发与同步】设与某资源关联的信号量初值为 3，当前值为 1。则该资源的当前的可用个数是（ ）',
      options: [
        'A. 3',
        'B. 1',
        'C. 2',
        'D. 0'
      ],
      answer: 1,
      explain: 'B 正确！信号量 S > 0 时，S 的当前值就等于当前可用资源个数（初值 3，当前值 1 说明已有 2 个被占用，还剩 1 个可用）；若 S ≤ 0 则可用个数为 0，|S| 为等待队列中的线程数。'
    },
    {
      id: 'hw12-7', chapter: 'ch12', type: 'mcq', source: 'hw', hwLabel: '作业原题 #7 (10分)', hot: true,
      stem: '【并发与同步】在支持线程的系统中，资源分配的最小单位是（ ），CPU 调度的最小单位是（ ）。',
      options: [
        'A. 线程、进程',
        'B. 线程、线程',
        'C. 进程、进程',
        'D. 进程、线程'
      ],
      answer: 3,
      explain: 'D 正确！老师重点强调的根本定位：进程是操作系统【资源分配】的基本/最小单位；线程是【CPU 调度】的基本/最小单位！'
    },
    {
      id: 'hw12-8', chapter: 'ch12', type: 'mcq', source: 'hw', hwLabel: '作业原题 #8 · 进度图避死锁', hot: true,
      stem: '【并发与同步】以下进度图描述了两个线程并发执行的情况。如果两个线程已经执行到 X 点处，要想执行到 Z 点结束避免死锁，可行的执行顺序有（ ）',
      svg: DEADLOCK_PG_SVG,
      options: [
        'A. X->A->E->D->Z',
        'B. X->B->C->Z',
        'C. X->B->E->D->Z',
        'D. X->B->C->A->E->D->Z'
      ],
      answer: 1,
      explain: 'B 正确！进度图合法轨迹只能【向右（Thread 0 推进）或向上（Thread 1 推进）】，绝不能向左或向下回退，且不能进入禁止区与死锁区。在 X 点若向上走会直接落入灰色死锁区，因此唯一安全路径是先向右经 B（拿到 s1）到 C（释放 s0 和 s1），再向上直达 Z，即 X->B->C->Z！A、C、D 均包含向左回退的非法移动。'
    },
    {
      id: 'hw12-9', chapter: 'ch12', type: 'mcq', source: 'hw', hwLabel: '作业原题 #9 (10分)', hot: true,
      stem: '【并发与同步】关于线程的执行方式，以下说法错误的是（ ）',
      options: [
        'A. 可连接的线程可以被其他线程回收和终止：必须被回收（使用 pthread_join）以释放内存资源',
        'B. 在任何时刻，线程要么是可连接的（joinable），要么是分离的（detached）',
        'C. 使用 pthread_detach(pthread_self()) 来使线程处于分离状态',
        'D. 分离线程不能被其他线程回收或终止，所以会造成内存泄露'
      ],
      answer: 3,
      explain: 'D 错误！分离（detached）线程虽然不能被其他线程回收或终止，但它在终止时【其内存资源会由操作系统自动回收释放】，不会造成内存泄漏！反而可连接线程不调用 pthread_join 才会泄漏。'
    },
    {
      id: 'hw12-10', chapter: 'ch12', type: 'mcq', source: 'hw', hwLabel: '作业原题 #10 (10分)', hot: true,
      stem: '【并发与同步】在生产者-消费者问题（sbuf）中，不会出现死锁的代码变更有（ ）',
      code: ' 1  void sbuf_insert(sbuf_t *sp, int item) {\n 3      Sem_wait(&sp->slots);\n 4      Sem_wait(&sp->mutex);\n 5      sp->buf[(++sp->rear)%(sp->n)] = item;\n 6      Sem_post(&sp->mutex);\n 7      Sem_post(&sp->items);\n 8  }\n 9  int sbuf_remove(sbuf_t *sp) {\n12      Sem_wait(&sp->items);\n13      Sem_wait(&sp->mutex);\n14      item = sp->buf[(++sp->front)%(sp->n)];\n15      Sem_post(&sp->mutex);\n16      Sem_post(&sp->slots);\n17      return item;\n18  }',
      options: [
        'A. 交换第 3 行和第 4 行，并交换第 12 行和第 13 行',
        'B. 交换第 6 行和第 7 行',
        'C. 仅交换第 12 行和第 13 行',
        'D. 仅交换第 3 行和第 4 行'
      ],
      answer: 1,
      explain: 'B 正确！铁律：相邻两个 P 操作（Sem_wait）绝对不能交换（满/空缓冲时立刻死锁，故 A、C、D 均死锁）；而第 6、7 行均为 V 操作（Sem_post），V 操作永不阻塞，交换它们不会导致死锁！'
    }
  ];

  // Tag existing questions as 'exam' if not tagged, then append homework questions
  window.SYS2_DATA.questions.forEach(q => {
    if (!q.source) q.source = 'exam';
  });
  window.SYS2_DATA.questions.push(...homeworkQuestions);
})();
