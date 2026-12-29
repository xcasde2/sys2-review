/* ==========================================================================
   Exam-Calibrated Question Bank (60 Questions: 35 MCQ + 15 Fill + 10 Big)
   Strictly aligned with Ch 8–12 (20% each), excluding non-tested topics!
   ========================================================================== */

window.SYS2_DATA = window.SYS2_DATA || {};

window.SYS2_DATA.questions = [
  /* ==================== CHAPTER 8: ECF (7 MCQ + 3 Fill + 2 Big) ==================== */
  {
    id: 'q8-m1', chapter: 'ch8', type: 'mcq', hot: true,
    stem: '关于处理器异常的跳转机制，下列说法完全正确的是：',
    options: [
      'A. 异常发生后，操作系统内核先运行调度软件查找异常表，再跳转到异常处理程序',
      'B. 异常到达后，通过 ETBR（异常表基址寄存器）首地址 + 异常号 k 查找异常表并跳转至处理程序入口，全过程完全由硬件实现，无软件参与',
      'C. 异常表存放在用户栈中，每个进程在用户态可以自由修改自己的异常表项',
      'D. 除处理器异常外，应用程序还可以直接执行普通 jmp 指令进入内核模式'
    ],
    answer: 1,
    explain: '老师连强调两遍：从异常发生、ETBR + k 查异常表到跳转到异常处理程序入口的整个过程【完全由硬件实现，无软件参与】；且处理器级异常是用户态进入内核态的唯一途径。'
  },
  {
    id: 'q8-m2', chapter: 'ch8', type: 'mcq', hot: true,
    stem: '以下哪类处理器异常属于“同步异常”，且若处理程序成功修复错误，控制流会返回并【重新执行引起异常的当前指令】？',
    options: [
      'A. 中断（Interrupt）',
      'B. 陷阱（Trap）',
      'C. 故障（Fault）',
      'D. 终止（Abort）'
    ],
    answer: 2,
    explain: '中断是异步的、陷阱是同步有意引发的，二者处理完均返回“下一条指令”；故障（如缺页故障）是同步可恢复的，修复后返回“重新执行引发故障的当前指令”，无法修复则终止；终止不可恢复直接结束进程。'
  },
  {
    id: 'q8-m3', chapter: 'ch8', type: 'mcq', hot: false,
    stem: '关于进程的概念及并发/并行关系，下列描述错误的是：',
    options: [
      'A. 进程是正在运行的程序的实例（动态概念），同一静态程序可以有多个运行实例',
      'B. 进程提供的两大抽象是“独立的逻辑控制流（上下文切换实现）”和“私有的地址空间（虚拟存储器实现）”',
      'C. 从系统视角看有 4 个进程状态，用户视角的“运行态”对应系统视角的“运行态 + 就绪态”',
      'D. 并发一定是并行，但并行不一定是并发'
    ],
    answer: 3,
    explain: 'D 说反了！正确关系是【并行一定是并发，并发不一定是并行】（单核处理器通过时间片交错可实现并发，但同一时刻只能执行一条指令，不是并行）。'
  },
  {
    id: 'q8-m4', chapter: 'ch8', type: 'mcq', hot: true,
    stem: '阅读以下课件代码（fork4），哪一个输出序列是【不可行（Infeasible）】的？',
    code: 'void fork4() {\n    printf("L0\\n");\n    if (fork() != 0) {\n        printf("L1\\n");\n        if (fork() != 0) {\n            printf("L2\\n");\n        }\n    }\n    printf("Bye\\n");\n}',
    options: [
      'A. L0 → L1 → L2 → Bye → Bye → Bye',
      'B. L0 → L1 → Bye → Bye → L2 → Bye',
      'C. L0 → Bye → L1 → L2 → Bye → Bye',
      'D. L0 → Bye → L1 → Bye → Bye → L2'
    ],
    answer: 3,
    explain: 'fork4 共产生 3 个进程（父、子1、子2），总共打印 3 个 Bye。其中【子2】和【父】都在 L1 之后才分裂，而父进程必须先打印 L2 才能打印自己的 Bye；在 D 中 3 个 Bye 全部在 L2 之前就打印完了，意味着父进程的 Bye 跑到了 L2 前面，违反进程图偏序，故 D 不可行！'
  },
  {
    id: 'q8-m5', chapter: 'ch8', type: 'mcq', hot: false,
    stem: '关于僵尸进程（Zombie）与进程回收机制，下列说法正确的是：',
    options: [
      'A. 进程调用 exit(0) 后，内核会立刻回收其全部内存与进程表项，不会残留任何状态',
      'B. 父进程若先于子进程终止，残留的孤儿子进程会永远变成僵尸，无法被清理',
      'C. 进程已终止但尚未被父进程用 wait/waitpid 回收时处于僵尸态（ps 显示 defunct）；若父进程先终止，则由 1 号 init 进程收养回收',
      'D. execve 加载新程序时会更换当前进程的 PID 并关闭所有已打开文件'
    ],
    answer: 2,
    explain: 'A 错（未回收前是僵尸）；B 错（由 1 号 init 进程接管回收）；D 错（execve“借鸡生蛋”，保留原 PID、已打开文件和信号上下文）。'
  },
  {
    id: 'q8-m6', chapter: 'ch8', type: 'mcq', hot: true,
    stem: '在 Linux 信号处理机制中，以下说法正确的是：',
    options: [
      'A. 同一类型的多个未决信号会在内核队列中依次排队，保证发送几次就执行几次处理程序',
      'B. 进程可以使用 sigprocmask 屏蔽包括 SIGKILL 在内的所有信号',
      'C. 在信号处理程序中调用 printf、malloc、exit 是完全异步信号安全的',
      'D. 由于同类型未决信号不排队，SIGCHLD 处理程序中应使用 while((pid=waitpid(...))>0) 循环回收所有已终止子进程'
    ],
    answer: 3,
    explain: 'A 错（信号靠位向量记录，绝不排队）；B 错（SIGKILL 与 SIGSTOP 不可屏蔽/捕获/忽略）；C 错（printf/malloc/exit 均非异步信号安全，应使用基于 write 的 Sio_puts 与 _exit）。'
  },
  {
    id: 'q8-m7', chapter: 'ch8', type: 'mcq', hot: true,
    stem: '在经典 Shell 同步例题 procmask1.c 中，父进程在 Fork() 之后才调用 Sigprocmask 阻塞信号并 addjob(pid)，这会导致什么并发错误？',
    options: [
      'A. 子进程会继承被阻塞的信号集合导致无法退出',
      'B. 子进程可能先于父进程运行并终止，触发 SIGCHLD 处理程序先执行 deletejob(pid)，随后父进程再执行 addjob(pid)，造成已终止作业永久残留在作业表中',
      'C. Fork() 会因为未屏蔽 SIGCHLD 而直接返回 -1',
      'D. 父进程永远无法收到任何 SIGCHLD 信号'
    ],
    answer: 1,
    explain: '这是 Shell 实验最核心的竞态 Bug！正确做法（procmask2.c）是：在 Fork() 之前就阻塞 SIGCHLD，子进程 Execve 前解除阻塞，父进程 addjob 完成后再解除阻塞。'
  },
  {
    id: 'q8-f1', chapter: 'ch8', type: 'fill', hot: true,
    stem: '异常发生后，硬件根据 ____（填寄存器英文缩写）中的异常表基地址加上异常号定位异常处理程序入口。',
    answers: ['ETBR', 'etbr', '异常表基地址寄存器'],
    displayAnswer: 'ETBR（异常表基地址寄存器）',
    explain: '课件 02. 异常 Slide 8：Exception Table Base Register (ETBR)，查表与跳转全程纯硬件实现。'
  },
  {
    id: 'q8-f2', chapter: 'ch8', type: 'fill', hot: false,
    stem: '内核从异常处理程序返回进程 p 前，计算挂起且未被阻塞的信号集合公式为 pnb = pending & ____。',
    answers: ['~blocked', '~ blocked', '～blocked'],
    displayAnswer: '~blocked',
    explain: '课件 04. 信号 Slide 20：pnb = pending & ~blocked，内核按位号从小到大依次强制进程接收。'
  },
  {
    id: 'q8-f3', chapter: 'ch8', type: 'fill', hot: false,
    stem: '在 Linux 中，若父进程未回收子进程就提前终止，该子进程将由 PID 为 1 的 ____ 进程收养并负责回收。',
    answers: ['init', 'INIT'],
    displayAnswer: 'init',
    explain: '课件 03. 进程控制 Slide 8 & 21：init 进程（PID=1）是所有用户进程的祖先，负责收养并回收孤儿进程。'
  },
  {
    id: 'q8-b1', chapter: 'ch8', type: 'big', hot: true,
    stem: '【第 8 章综合大题】请比较处理器四类异常（中断、陷阱、故障、终止）的同步/异步属性、产生原因、处理完成后的返回去向以及典型应用场景，并说明为什么用户态程序必须通过陷阱异常才能执行系统调用。',
    rubric: [
      '1. 中断（Interrupt）：异步；由处理器外部 I/O 设备电信号触发；返回到下一条指令（I_next）；场景：时钟中断、键盘 Ctrl-C、磁盘/网卡就绪。',
      '2. 陷阱（Trap）：同步；由程序执行指令有意引发（如 syscall）；返回到下一条指令（I_next）；场景：系统调用、断点调试。',
      '3. 故障（Fault）：同步；指令引发的非有意、可能恢复的错误；修复成功则返回“重新执行引发故障的当前指令（I_current）”，无法修复则终止；场景：缺页故障（可恢复）、保护故障/段错误（不可恢复）。',
      '4. 终止（Abort）：同步；非有意、不可恢复的致命硬件错误（奇偶校验错、机器检查）；不返回原进程，直接终止。',
      '5. 系统调用为何必须用陷阱：用户模式权限受限（不能访问内核空间、不能执行特权指令），而处理器级异常是用户态切换为内核态的唯一合法途径，因此必须主动执行陷阱指令进入内核态完成服务再安全返回用户态。'
    ]
  },
  {
    id: 'q8-b2', chapter: 'ch8', type: 'big', hot: true,
    stem: '【第 8 章代码分析大题】对比以下 Shell 回收逻辑，指出：(1) 为何 SIGCHLD 处理函数必须用 while((pid = waitpid(-1, NULL, WNOHANG)) > 0) 而不是 if？(2) 为何必须在 Fork() 之前阻塞 SIGCHLD，且子进程在 Execve() 之前为何必须恢复原信号屏蔽字？(3) 用 sigsuspend(&prev) 等待前台进程相比 while(!pid) pause(); 解决了什么问题？',
    rubric: [
      '(1) 内核用 pending 位向量标记挂起信号，同类型未决信号不排队，连续到达的多个 SIGCHLD 会被合并丢弃；使用 if 每次只回收 1 个子进程会导致漏回收和僵尸进程残留，必须用 while 循环把所有已终止子进程一次性收尽。',
      '(2) Fork 之前阻塞 SIGCHLD，防止子进程在父进程调用 addjob(pid) 之前就结束并触发 handler 执行 deletejob(pid)（消除 addjob/deletejob 竞态）。子进程会继承父进程的信号阻塞集，且 execve 保持信号掩码不变，因此子进程必须在 execve 前解除 SIGCHLD 阻塞，以免新程序屏蔽了 SIGCHLD。',
      '(3) while(!pid) pause(); 存在致命竞态窗口：若 SIGCHLD 在检查 !pid 之后、调用 pause() 之前到达并处理完毕，则 pause() 将永远阻塞。sigsuspend(&prev) 将“临时解除阻塞并进入休眠”封装为不可分割的原子操作，既消除了竞态又避免了 while(!pid); 的 CPU 忙等。'
    ]
  },

  /* ==================== CHAPTER 9: VM (7 MCQ + 3 Fill + 2 Big) ==================== */
  {
    id: 'q9-m1', chapter: 'ch9', type: 'mcq', hot: true,
    stem: '在 x86 保护模式的分段管理中，如何从段寄存器与有效地址计算得到线性地址？',
    options: [
      'A. 将段寄存器值左移 4 位后直接与有效地址相加',
      'B. 用段选择符 × 8 + GDTR 在全局描述符表（GDT）中找到段描述符，取出段基地址后与有效地址相加',
      'C. 用段选择符直接索引页表基址寄存器 PTBR，再与有效地址拼接',
      'D. 保护模式不需要段描述符，有效地址本身就是线性地址'
    ],
    answer: 1,
    explain: 'A 是实模式做法（不考！）。保护模式：段选择符 × 8（每段描述符 8 字节）+ GDTR → 查 GDT 得段描述符（基地址/限界/权限位）→ 段基地址 + 有效地址 = 线性地址。'
  },
  {
    id: 'q9-m2', chapter: 'ch9', type: 'mcq', hot: true,
    stem: '关于 TLB（快表）与多级页表的作用，以下表述完全正确的是：',
    options: [
      'A. 多级页表是为了加速地址翻译，TLB 是为了节省页表内存空间',
      'B. 两者都是为了加速地址翻译，与页表空间占用无关',
      'C. TLB 位于 MMU 中用于缓存常用 PTE 以【加速地址翻译】；多级页表用于【减少页表自身占用的内存空间】，并不能加速翻译',
      'D. 使用了多级页表之后就不再需要 TLB'
    ],
    answer: 2,
    explain: '老师重点强调的高频易混辨析！48 位地址空间 + 4KB 页 + 8B PTE 的单级页表高达 512GB，多级页表按需分配下级页表来大幅省内存；而真正加速翻译（省去查页表访存）靠的是 TLB！'
  },
  {
    id: 'q9-m3', chapter: 'ch9', type: 'mcq', hot: true,
    stem: '【课件原题模型计算】在课件 06. 地址翻译的简单内存系统（14 位 VA、12 位 PA、64B 页、16 项 4 路 TLB、16 行 4B 直接映射 Cache）中，访问虚拟地址 0x015D（已知 TLB Set 1 无 Tag=0x01；页表 VPN=0x05 → Valid=1, PPN=0x16；Cache Idx 7 → Tag=0x16, Valid=1, B0..B3 = 11 C2 DF 03），最终结果是：',
    options: [
      'A. TLB 命中，Cache 命中，读出字节 0x11',
      'B. TLB 未命中，页命中（PPN=0x16），Cache 命中，读出字节 0xC2',
      'C. TLB 未命中，触发缺页故障（Page Fault）',
      'D. TLB 未命中，页命中（PPN=0x16），Cache 未命中，需访主存'
    ],
    answer: 1,
    explain: '0x015D = 00 0001 01 | 011101。VPN=0x05（TLBT=0x01, TLBI=1）→ TLB Miss；查页表 VPN=0x05 得 Valid=1, PPN=0x16；拼出 PA = 010110 011101（0x59D），拆得 CT=0x16, CI=0111(0x7), CO=01(1) → 查 Cache Idx 7，Tag=0x16 且 Valid=1 命中！取 B1 = 0xC2！'
  },
  {
    id: 'q9-m4', chapter: 'ch9', type: 'mcq', hot: false,
    stem: '关于虚拟内存（DRAM 缓存）的组织设计特点，下列说法错误的是：',
    options: [
      'A. 因为磁盘比 DRAM 慢约 100,000 倍、缺页惩罚巨大，页大小通常设计得较大（4KB~4MB）',
      'B. 采用全相联映射，任意虚拟页可以放置在任意物理页中',
      'C. 采用写直达（Write-through）策略，每次内存写入都同步写回磁盘',
      'D. 当所有活跃进程的工作集总大小超过物理主存容量时，会发生“抖动（Thrashing）”导致性能骤降'
    ],
    answer: 2,
    explain: 'C 错！由于磁盘极慢，虚拟内存绝对采用【回写（Write-back）】策略（只有脏页被换出时才写回磁盘），而非直写！'
  },
  {
    id: 'q9-m5', chapter: 'ch9', type: 'mcq', hot: true,
    stem: '关于写时复制（Copy-on-Write, COW）与 execve 加载程序，以下说法正确的是：',
    options: [
      'A. COW 的主要目的是加速 fork()，fork 时先共享物理页并标记只读+COW，写入触发保护故障时才真正复制新页',
      'B. fork() 会立即将父进程全部物理内存页完整拷贝一份给子进程',
      'C. execve 加载可执行文件时，会立即将 .text 和 .data 全部复制到物理内存中再开始执行',
      'D. mmap 映射文件后必须先用 read 把文件内容拷入用户缓冲区才能访问'
    ],
    answer: 0,
    explain: 'A 完全正确！B 错（COW 延迟复制）；C 错（execve 不做内存复制，只建无效 PTE，后续靠缺页按需调入）；D 错（mmap 将文件直接映射到虚拟内存区）。'
  },
  {
    id: 'q9-m6', chapter: 'ch9', type: 'mcq', hot: false,
    stem: '在动态内存分配器中，关于边界标记（Boundary Tag / Footer）和空闲链表的说法，正确的是：',
    options: [
      'A. 边界标记（脚部）的核心作用是支持向前查找上一块状态，从而在常数时间 O(1) 内实现双向合并',
      'B. 隐式空闲链表的分配时间复杂度与空闲块数量成线性关系',
      'C. 内部碎片是指堆中空闲块总和够大但没有单个足够大的连续空闲块',
      'D. 分配器可以将已经通过 malloc 返回给用户的已分配块随时搬移做内存紧缩'
    ],
    answer: 0,
    explain: 'A 正确！B 错（隐式链表扫描【所有块】，显式链表才只扫描【空闲块】）；C 描述的是【外部碎片】；D 错（C 语言显式分配器不能移动已分配块，不允许紧缩）。'
  },
  {
    id: 'q9-m7', chapter: 'ch9', type: 'mcq', hot: false,
    stem: '以下哪段 C 代码【不存在】课件指出的典型内存错误？',
    options: [
      'A. int *p = malloc(N * sizeof(int)); for(i=0;i<N;i++) p[i] += i;',
      'B. int **p = malloc(N * sizeof(int));',
      'C. int *foo() { int *p = calloc(10, sizeof(int)); return p; }',
      'D. void dec(int *size) { *size--; }'
    ],
    answer: 2,
    explain: 'A 读取了 malloc 未初始化的垃圾内存；B 在 64 位机上错用 sizeof(int) 给 int* 指针数组分配空间导致溢出；D *size-- 优先级错误修改了指针而非 *size（应 (*size)--）；C 用 calloc 在堆上分配并清零后返回堆指针，合法有效。'
  },
  {
    id: 'q9-f1', chapter: 'ch9', type: 'fill', hot: true,
    stem: '地址翻译中，虚拟地址拆分为 VPN 和 VPO，其中 VPO 与物理地址的 ____（填英文缩写）完全相同，无需翻译。',
    answers: ['PPO', 'ppo'],
    displayAnswer: 'PPO',
    explain: '页内偏移量在虚拟页和物理页中保持完全一致：VPO == PPO。'
  },
  {
    id: 'q9-f2', chapter: 'ch9', type: 'fill', hot: true,
    stem: '某 48 位虚拟地址空间、页大小 4KB（2^12）、每个 PTE 占 8 字节，若仅用单级页表，每个进程的页表需要占用 ____ GB 内存。',
    answers: ['512', '512GB', '512 GB'],
    displayAnswer: '512',
    explain: '课件 06. 地址翻译 Slide 13：页表项总数 = 2^48 / 2^12 = 2^36，每项 2^3 字节，共 2^39 字节 = 512 GB，这正是必须引入多级页表的原因！'
  },
  {
    id: 'q9-f3', chapter: 'ch9', type: 'fill', hot: false,
    stem: '虚拟内存作为内存保护工具，在页表项（PTE）中扩展了 ____ 位，由 MMU 在每次访存时自动检查（如拦截向只读页写入）。',
    answers: ['权限', '保护', '访问权限', 'permission'],
    displayAnswer: '权限（SUP/READ/WRITE/EXEC）',
    explain: '课件 05. 虚拟内存 Slide 26：PTE 扩展权限位，违反权限会触发保护故障异常（Linux 报告为段错误）。'
  },
  {
    id: 'q9-b1', chapter: 'ch9', type: 'big', hot: true,
    stem: '【第 9 章明牌必考大题】结合课件简单内存系统（14 位 VA、12 位 PA、64B 页、16 项 4 路组相联 TLB、16 行 4B 直接映射 Cache），完整写出虚拟地址 0x03D4 与 0x0020 的翻译全过程（含位切分、TLB 命中与否、页表查询、PA 切分、Cache 命中与否及最终结果）。',
    rubric: [
      '1. 位切分规则：14 位 VA = 8 位 VPN(13..6) + 6 位 VPO(5..0)；VPN 内高 6 位 TLBT(13..8) + 低 2 位 TLBI(7..6)。12 位 PA = 6 位 PPN(11..6) + 6 位 PPO(5..0)；Cache 切分为 6 位 CT(11..6) + 4 位 CI(5..2) + 2 位 CO(1..0)。',
      '2. 例题 #1（VA = 0x03D4 = 00 0011 11 | 010100）：VPN=0x0F，TLBI=0x3，TLBT=0x03 → 查 TLB Set 3 存在 Tag=0x03, Valid=1, PPN=0x0D → TLB Hit = Y，Page Fault = N，PPN = 0x0D。',
      '3. 拼 PA = 001101 | 010100（0x354）→ CT=0x0D，CI=0x5，CO=0 → 查 Cache Idx 5 得 Tag=0x0D, Valid=1 → Cache Hit = Y，取 B0 = 0x36！',
      '4. 例题 #2（VA = 0x0020 = 00 0000 00 | 100000）：VPN=0x00，TLBI=0，TLBT=0x00 → TLB Set 0 中 Tag=0x00 的 Valid=0 → TLB Hit = N；转查页表 VPN=0x00 得 Valid=1, PPN=0x28 → Page Fault = N，PPN = 0x28。',
      '5. 拼 PA = 101000 | 100000（0xA20）→ CT=0x28，CI=0x8，CO=0 → 查 Cache Idx 8 得 Tag=0x24 ≠ 0x28 → Cache Hit = N，最终需从物理主存（Mem）读取！'
    ]
  },
  {
    id: 'q9-b2', chapter: 'ch9', type: 'big', hot: false,
    stem: '【第 9 章简答大题】请简述分页管理的三大作用，并解释写时复制（COW）是如何利用虚拟内存与异常处理机制来优化 fork() 系统调用的。',
    rubric: [
      '1. 作为磁盘的缓存：利用局部性原理将 DRAM 当作磁盘虚拟页的全相联回写缓存，只把活跃工作集驻留主存。',
      '2. 简化内存管理：实现多进程内存共享（不同虚拟页映射同一物理页）、简化分配（线性虚拟空间分散映射到物理页）、简化链接与加载（execve 不复制数据只建无效 PTE 按需缺页调入）。',
      '3. 实现内存保护：借助 PTE 权限位（SUP/READ/WRITE/EXEC），MMU 每次访存自动校验权限。',
      '4. COW 优化 fork() 原理：fork 时不复制物理页，只复制 mm_struct、vm_area_struct 与页表，把父子双方的页表项标为只读、区域标为私有 COW；若后续只读则一直共享；一旦某方写入即触发保护故障异常，内核此时才分配并拷贝一份新的可读写物理页、更新该进程 PTE，并返回重新执行写指令。'
    ]
  },

  /* ==================== CHAPTER 10: I/O (7 MCQ + 3 Fill + 2 Big) ==================== */
  {
    id: 'q10-m1', chapter: 'ch10', type: 'mcq', hot: true,
    stem: '关于 Unix I/O 中的短计数（不足值 / Short Count），下列判断正确的是：',
    options: [
      'A. 短计数说明发生了严重的系统调用错误，程序必须立即调用 exit(1) 退出',
      'B. 向本地磁盘文件执行 write 操作时经常会出现短计数',
      'C. 短计数不是错误；在读到 EOF、从终端读文本行、读写网络套接字或管道时可能出现短计数',
      'D. rio_writen 在网络拥塞时也会返回短计数'
    ],
    answer: 2,
    explain: '短计数不是错误！普通磁盘写入和未遇 EOF 的磁盘读取不会短计数；EOF、终端读行、网络套接字/管道读写会出现短计数。rio_writen 内部循环保证永不返回短计数。'
  },
  {
    id: 'q10-m2', chapter: 'ch10', type: 'mcq', hot: true,
    stem: '在 Linux 系统中运行下面程序，终端上看到的输出结果是：',
    code: 'int main() {\n    fprintf(stdout, "hello ");\n    fprintf(stderr, "world!");\n    return 0;\n}',
    options: [
      'A. hello world!',
      'B. world!hello ',
      'C. hello \\nworld!',
      'D. 随机乱序，无法确定'
    ],
    answer: 1,
    explain: '课件 08. 用户空间IO Slide 40 原题！stdout 是带缓冲的，写入 "hello "（无 \\n）暂存缓冲区不输出；stderr 无缓冲，立即打印 "world!"；直到 main 返回退出刷新 stdout 才输出 "hello "，故结果为 world!hello ！'
  },
  {
    id: 'q10-m3', chapter: 'ch10', type: 'mcq', hot: true,
    stem: '下列关于标准 I/O、RIO 和 Unix I/O 的选型原则，哪项是【错误】的？',
    options: [
      'A. 读写普通磁盘文件或终端时，应优先使用标准 I/O',
      'B. 进行网络套接字（Socket）读写时，推荐使用 RIO，避免使用标准 I/O',
      'C. 在信号处理程序中输出日志，或需要读取文件元数据（stat/fstat）时，应使用 Unix I/O',
      'D. 对同一个文件描述符，可以任意交错调用带缓冲的 rio_readlineb 和无缓冲的 rio_readn'
    ],
    answer: 3,
    explain: 'D 错！课件 Slide 21 明确提醒：rio_readlineb 与 rio_readnb 可以交错调用，但【绝对不要与无缓冲的 rio_readn 交错调用】，因为后者会绕过 rio_t 内部缓冲区直接移动内核游标！'
  },
  {
    id: 'q10-m4', chapter: 'ch10', type: 'mcq', hot: true,
    stem: '假设磁盘文件 foobar.txt 内容为 "foobar"，执行下面代码后，最终打印的字符 c1 和 c2 分别是：',
    code: 'int fd1 = Open("foobar.txt", O_RDONLY, 0);\nint fd2 = Open("foobar.txt", O_RDONLY, 0);\nRead(fd1, &c1, 1);\nRead(fd2, &c2, 1);\nprintf("c1=%c, c2=%c\\n", c1, c2);',
    options: [
      'A. c1=f, c2=o',
      'B. c1=f, c2=f',
      'C. c1=o, c2=f',
      'D. 报错：同一进程不能两次打开同一个文件'
    ],
    answer: 1,
    explain: '同一进程两次调用 Open 打开同一文件，会在内核打开文件表中创建【两个独立表项】，各自拥有独立的文件游标（初始均为 0），因此 fd1 和 fd2 都读到第一个字节 \'f\'！'
  },
  {
    id: 'q10-m5', chapter: 'ch10', type: 'mcq', hot: true,
    stem: '假设 foobar.txt 内容为 "foobar"，先 Open 得到 fd，再调用 Fork()：子进程 Read(fd, &c, 1) 后退出，父进程 Wait(NULL) 后再 Read(fd, &c, 1)，父进程读到的字符 c 是：',
    options: [
      'A. \'f\'（因为父子地址空间独立，文件游标也独立）',
      'B. \'o\'（因为 fork 后父子描述符指向同一个打开文件表表项，共享文件游标）',
      'C. EOF（子进程退出关闭了整个文件）',
      'D. 随机值'
    ],
    answer: 1,
    explain: '🔥 必考大题逻辑！fork() 后父子进程描述符表项指向【全系统唯一的打开文件表中的同一个表项】（refcnt=2），共享同一个文件游标！子进程读走 \'f\'（游标移至 1）并退出（refcnt 减为 1，表项不释放），父进程接着读到 \'o\'！'
  },
  {
    id: 'q10-m6', chapter: 'ch10', type: 'mcq', hot: false,
    stem: '在 Shell 中实现输出重定向命令 `ls > foo.txt`，核心是在子进程 execve 之前执行哪一步操作？',
    options: [
      'A. 打开 foo.txt 得描述符 fd，然后调用 dup2(fd, 1) 使标准输出 1 指向 fd 的打开文件表项',
      'B. 打开 foo.txt 得描述符 fd，然后调用 dup2(1, fd)',
      'C. 直接在父进程 Shell 中关闭 fd 1 再打开 foo.txt',
      'D. 调用 stat("foo.txt", &st) 修改元数据'
    ],
    answer: 0,
    explain: 'dup2(oldfd, newfd) 把 oldfd 的表项复制到 newfd，所以要让 stdout(1) 指向 foo.txt(fd)，必须调用 dup2(fd, 1)！注意参数顺序别写反！'
  },
  {
    id: 'q10-m7', chapter: 'ch10', type: 'mcq', hot: false,
    stem: '关于 Linux 文件与元数据，以下说法错误的是：',
    options: [
      'A. Linux 内核本身并不知道文本文件和二进制文件的区别，都将普通文件视为字节序列',
      'B. 每个目录至少包含两个基本链接项："."（指向自身）和 ".."（指向父目录）',
      'C. 可以通过标准 I/O 库函数 fstat_stdio() 读取文件大小和修改时间',
      'D. Shell 启动的每个进程默认关联三个打开描述符：0(stdin)、1(stdout)、2(stderr)'
    ],
    answer: 2,
    explain: 'C 错！文件元数据（stat / fstat）仅在 Unix I/O 层提供，标准 I/O 不提供访问文件元数据的函数。'
  },
  {
    id: 'q10-f1', chapter: 'ch10', type: 'fill', hot: true,
    stem: '标准输出（stdout）带有缓冲区，除了进程正常退出（exit/main 返回）外，触发缓冲区刷新的三个条件是：遇到 ____、缓冲区满、调用 fflush。',
    answers: ['\\n', '换行符', '换行符\\n', '换行'],
    displayAnswer: '换行符 \\n',
    explain: '课件 08. 用户空间IO Slide 39：遇 \\n、缓冲区满、调用 fflush、exit 或 main 返回时刷新。'
  },
  {
    id: 'q10-f2', chapter: 'ch10', type: 'fill', hot: true,
    stem: '内核打开文件表中的每个表项记录当前文件游标和 ____（英文或中文）；只有当该值减为 0 时，打开文件表项才被释放，文件才彻底关闭。',
    answers: ['refcnt', '引用计数', '引用计数refcnt'],
    displayAnswer: '引用计数（refcnt）',
    explain: '这是文件共享与关闭的核心判据：fork 和 dup2 会使目标打开文件表项的 refcnt 加 1，close 使之减 1，归零才释放。'
  },
  {
    id: 'q10-f3', chapter: 'ch10', type: 'fill', hot: false,
    stem: 'Unix I/O 中用于读取文件元数据（文件大小、权限类型、修改时间等）的两个函数是 stat 和 ____。',
    answers: ['fstat', 'fstat()'],
    displayAnswer: 'fstat',
    explain: 'stat 接受文件名路径，fstat 接受已打开的文件描述符 fd（如 mmapcopy.c 中用 Fstat(fd, &stat)）。'
  },
  {
    id: 'q10-b1', chapter: 'ch10', type: 'big', hot: true,
    stem: '【第 10 章往年真题大题】请画出或文字清晰说明 Linux 内核管理已打开文件的两级核心表结构（进程描述符表、系统打开文件表及其关键字段），并分析以下三种操作对表项、游标与引用计数 refcnt 的影响：① 同一进程两次 open 同一文件；② fork() 创建子进程；③ dup2(4, 1) 重定向。',
    rubric: [
      '1. 两级表结构：① 文件描述符表（每个进程独立一张，fd 0/1/2/... 存放指向打开文件表项的指针）；② 打开文件表（全系统唯一一张，所有进程共享，每表项保存当前文件游标 file pos、引用计数 refcnt 及指向共享 v-node 表的指针）。',
      '2. 同一进程两次 open 同一文件：在打开文件表中新建两个完全独立的表项（各自 refcnt=1），拥有各自独立的文件游标，互不干扰（但底层指向同一 v-node）。',
      '3. fork()：子进程复制父进程的文件描述符表，父子对应 fd 指向打开文件表中的【同一个表项】，该表项 refcnt 加 1，父子共享同一个文件游标。',
      '4. dup2(4, 1)：若 fd 1 原已打开则先关闭之（其原指向表项 refcnt 减 1，若归零则删除），然后把 fd 4 的表项指针复制给 fd 1，使 fd 1 与 fd 4 指向同一个打开文件表项，该表项 refcnt 加 1 且共享游标。',
      '5. 关闭规则：只有当打开文件表某表项的 refcnt 降为 0 时，内核才会删除该表项并彻底关闭文件。'
    ]
  },
  {
    id: 'q10-b2', chapter: 'ch10', type: 'big', hot: false,
    stem: '【第 10 章代码分析题】已知文件 abc.txt 内容为 "abcdef"，分析下列代码输出并说明每一步描述符表与打开文件表的变化：fd1 = Open("abc.txt", O_RDONLY, 0); fd2 = Open("abc.txt", O_RDONLY, 0); Read(fd2, &c, 1); Dup2(fd2, fd1); Read(fd1, &c, 1); printf("c = %c\\n", c);',
    rubric: [
      '1. 两次 Open 创建打开文件表项 A（fd1 指向，pos=0, refcnt=1）与表项 B（fd2 指向，pos=0, refcnt=1）。',
      '2. Read(fd2, &c, 1) 读取表项 B 的字节 0（\'a\'），表项 B 的游标前进至 pos=1。',
      '3. Dup2(fd2, fd1) 关闭 fd1 原先指向的表项 A（refcnt 变 0 被释放），令 fd1 改指向表项 B（表项 B 的 refcnt 变为 2，pos 仍为 1）。',
      '4. Read(fd1, &c, 1) 通过表项 B 在共享游标 pos=1 处读取下一个字节 \'b\'，游标变为 2。',
      '5. 最终输出结果：c = b。'
    ]
  },

  /* ==================== CHAPTER 11: NETWORKING (7 MCQ + 3 Fill + 2 Big) ==================== */
  {
    id: 'q11-m1', chapter: 'ch11', type: 'mcq', hot: false,
    stem: '关于集线器（Hub）、桥接器（Bridge）和路由器（Router）的区别，以下说法正确的是：',
    options: [
      'A. 集线器会根据 MAC 地址只向目标端口转发数据帧',
      'B. 桥接器工作在链路层，能学习端口对应的 MAC 地址，在同一局域网内有选择地转发帧',
      'C. 路由器只能连接同一种物理介质的局域网，依据 MAC 地址转发',
      'D. MAC 地址负责跨局域网全局路由，IP 地址只在同一局域网内有效'
    ],
    answer: 1,
    explain: 'Hub 盲目广播到所有端口；Bridge 学习 MAC 在同一局域网内选择转发；Router 连接异构网络并按 IP 跨局域网转发。'
  },
  {
    id: 'q11-m2', chapter: 'ch11', type: 'mcq', hot: true,
    stem: '关于 TCP/IP 协议栈与 DNS 域名系统，下列叙述正确的是：',
    options: [
      'A. DNS 属于网络层协议，IP 地址与域名是一一对应的',
      'B. IPv4 地址为 32 位，IPv6 地址为 64 位，均以小端字节序在网络中传输',
      'C. DNS 属于应用层协议，实现 IP 与域名的双向解析，二者是【多对多】映射关系',
      'D. UDP 提供进程到进程的可靠字节流传输，TCP 提供不可靠数据报传输'
    ],
    answer: 2,
    explain: 'A 错（DNS 是应用层，多对多）；B 错（IPv6 为 128 位，网络字节序为【大端序】）；D 把 TCP 和 UDP 说反了！'
  },
  {
    id: 'q11-m3', chapter: 'ch11', type: 'mcq', hot: true,
    stem: 'TCP 服务器端在进入数据读写前，建立套接字并接受连接的正确函数调用顺序是：',
    options: [
      'A. getaddrinfo → socket → connect → accept',
      'B. getaddrinfo → socket → listen → bind → accept',
      'C. getaddrinfo → socket → bind → listen → accept',
      'D. socket → accept → bind → listen'
    ],
    answer: 2,
    explain: '必背流程图！服务器：getaddrinfo → socket → bind → listen → accept；客户端：getaddrinfo → socket → connect。'
  },
  {
    id: 'q11-m4', chapter: 'ch11', type: 'mcq', hot: true,
    stem: '在 Socket 编程中，为什么要区分监听描述符（listenfd）和已连接描述符（connfd）？',
    options: [
      'A. 因为 listenfd 只能用来写数据，connfd 只能用来读数据',
      'B. listenfd 贯穿服务器整个生命周期用于等待新连接，每次 accept 新建一个 connfd 服务当前客户端，便于构建能同时处理多客户端的并发服务器',
      'C. listenfd 属于 UDP 协议，connfd 属于 TCP 协议',
      'D. 每次客户端断开连接时服务器必须关闭 listenfd 并重新 bind'
    ],
    answer: 1,
    explain: '课件 11. 套接字 Slide 25：listenfd 一次创建一直存在；每次 accept 返回独立 connfd，可交给子进程或对等线程去服务，主控继续在 listenfd 接收下一个请求！'
  },
  {
    id: 'q11-m5', chapter: 'ch11', type: 'mcq', hot: true,
    stem: '关于 HTTP 协议与代理服务器（Proxy），下列说法错误的是：',
    options: [
      'A. HTTP 请求行格式为 <method> <uri> <version>，且请求头结束后必须跟一个空行（\\r\\n）',
      'B. HTTP 响应中常见状态码 200 OK 表示成功，404 Not Found 表示找不到资源',
      'C. 代理服务器对于客户端表现为服务器，对于源服务器表现为客户端',
      'D. HTTP 请求头和响应头之间的空行可以用任意数量的空格替代，无需 \\r\\n'
    ],
    answer: 3,
    explain: 'HTTP 协议严格以单独一行 \\r\\n（空行）标识请求头/响应头的结束（课件 Slide 49 还特别提到用 \\n 代替 \\r\\n 会破坏 Tiny Web！）。'
  },
  {
    id: 'q11-m6', chapter: 'ch11', type: 'mcq', hot: false,
    stem: '在 Tiny Web 服务器提供动态内容服务（CGI，如 GET /cgi-bin/adder?15213&18213）时，参数如何传给子进程、子进程输出又如何发回客户端？',
    options: [
      'A. 通过环境变量 QUERY_STRING 传入参数；父进程通过 Dup2(fd, STDOUT_FILENO) 将子进程标准输出重定向到已连接套接字',
      'B. 通过命令行 argv[1] 传参；子进程用 Mmap 直接把输出写给客户端',
      'C. 通过临时磁盘文件传递参数和输出',
      'D. 由浏览器直接连接 CGI 子进程的临时端口读取'
    ],
    answer: 0,
    explain: '课件 11. 套接字 Slides 60–61：setenv("QUERY_STRING", cgiargs, 1) 传参 + 子进程中 Dup2(fd, STDOUT_FILENO) 重定向 stdout 到连接套接字 fd + Execve 运行 CGI！'
  },
  {
    id: 'q11-m7', chapter: 'ch11', type: 'mcq', hot: false,
    stem: '一个正在进行的 TCP 互联网连接由套接字对唯一标识，例如 (128.2.194.242:51213, 208.216.181.15:80)。其中 51213 与 80 分别是：',
    options: [
      'A. 两者都是由 IANA 分配的知名端口',
      'B. 51213 是客户端内核自动分配的临时端口，80 是 Web 服务器的知名端口',
      'C. 51213 是 MAC 地址，80 是 IP 地址',
      'D. 51213 是进程 PID，80 是文件描述符 fd'
    ],
    answer: 1,
    explain: '课件 10. 网络 Slide 28–30：客户端 connect 时内核自动分配临时端口（16 位整数），服务器监听知名端口（HTTP=80, SSH=22, SMTP=25, Echo=7）。'
  },
  {
    id: 'q11-f1', chapter: 'ch11', type: 'fill', hot: false,
    stem: 'IPv4 地址长度为 32 位，IPv6 地址长度为 ____ 位，且包头中的 IP 地址与端口号一律采用网络字节序（大端序）。',
    answers: ['128', '128位'],
    displayAnswer: '128',
    explain: '课件 10. 网络 Slides 19–20：IPv4 = 32 位，IPv6 = 128 位，网络字节序 = 大端字节序。'
  },
  {
    id: 'q11-f2', chapter: 'ch11', type: 'fill', hot: true,
    stem: '现代协议无关的网络编程中，将主机名/服务端口字符串转换为套接字地址链表的可重入函数是 ____（填函数名）。',
    answers: ['getaddrinfo', 'getaddrinfo()'],
    displayAnswer: 'getaddrinfo',
    explain: '课件 11. 套接字 Slide 8：getaddrinfo 取代过时且线程不安全的 gethostbyname，可重入且协议无关（兼容 IPv4/IPv6）。'
  },
  {
    id: 'q11-f3', chapter: 'ch11', type: 'fill', hot: false,
    stem: '在 URL `http://www.tju.edu.cn:80/index.html` 中，由四部分组成：协议、域名、____ 和资源路径。',
    answers: ['端口', '端口号', 'port'],
    displayAnswer: '端口（80）',
    explain: '复习重点梳理 Ch 11.6：URL 四要素——协议、域名、端口、资源路径。'
  },
  {
    id: 'q11-b1', chapter: 'ch11', type: 'big', hot: true,
    stem: '【第 11 章综合大题】请写出基于 TCP 套接字的客户端与服务器完整交互调用顺序（从地址解析到关闭连接），简述 open_listenfd 中 bind、listen、SO_REUSEADDR 的作用，并说明一个标准 HTTP/1.1 GET 请求与 200 OK 响应的基本报文结构。',
    rubric: [
      '1. 客户端流程：getaddrinfo → socket → connect（封装为 open_clientfd）→ rio_writen / rio_readlineb 交换数据 → close(clientfd) 发送 EOF。',
      '2. 服务器流程：getaddrinfo → socket → bind → listen（封装为 open_listenfd）→ 循环 accept 得 connfd → rio_readlineb / rio_writen 服务 → 读到 EOF 后 close(connfd)。',
      '3. 关键函数作用：bind 将服务器本地 IP/端口绑定到套接字；listen 将主动套接字转为监听套接字并设置连接请求队列长度；SO_REUSEADDR 消除服务器重启时的 "Address already in use" 错误。',
      '4. HTTP 请求结构：请求行（如 GET /index.html HTTP/1.1\\r\\n）+ 若干请求头（如 Host: www.tju.edu.cn\\r\\n）+ 空行（\\r\\n）。',
      '5. HTTP 响应结构：响应行（HTTP/1.1 200 OK\\r\\n）+ 若干响应头（Content-Type、Content-Length 等）+ 空行（\\r\\n）+ 响应主体（HTML/图片等）。'
    ]
  },
  {
    id: 'q11-b2', chapter: 'ch11', type: 'big', hot: false,
    stem: '【第 11 章代码阅读大题】对比 Tiny Web 中的 serve_static 与 serve_dynamic 两个函数：(1) 静态内容服务如何将磁盘文件高效发给客户端？为何 Mmap 后就可以立即 Close(srcfd)？(2) 动态内容服务为何需要 Fork、setenv、Dup2 和 Execve 四个步骤？',
    rubric: [
      '(1) serve_static 先发送 HTTP 响应行与 Content-length/Content-type 头部和空行，再用 Open 打开文件、Mmap 将文件内容映射到虚拟地址空间 srcp，随后用 Rio_writen(fd, srcp, filesize) 直接写出并 Munmap。关闭 srcfd 仅减少描述符引用，不影响内核已建立的虚拟内存映射区域。',
      '(2) 动态内容需运行外部 CGI 程序生成实时内容：Fork 派生子进程隔离执行；setenv("QUERY_STRING", cgiargs, 1) 把 URL 问号后的参数传给子进程；Dup2(fd, STDOUT_FILENO) 将子进程标准输出重定向到已连接套接字 fd 以便捕获输出发给浏览器；Execve 加载执行 CGI 可执行文件并保留刚设置的环境变量和重定向描述符。'
    ]
  },

  /* ==================== CHAPTER 12: CONCURRENCY & SYNC (7 MCQ + 3 Fill + 2 Big) ==================== */
  {
    id: 'q12-m1', chapter: 'ch12', type: 'mcq', hot: true,
    stem: '关于线程与进程的本质关系及资源共享，下列说法完全正确的是：',
    options: [
      'A. 进程是 CPU 调度的基本单位，线程是操作系统资源分配的基本单位',
      'B. 线程是 CPU 调度的基本单位，进程是资源分配的基本单位；某线程打开的文件归进程所有，该线程结束不会自动关闭它',
      'C. 对等线程之间像进程一样存在严格的父子层次结构，子线程必须由创建它的父线程 join',
      'D. 同一进程内的多个线程共享同一个栈，但各自拥有独立的全局变量副本'
    ],
    answer: 1,
    explain: '老师重点强调！线程=调度基本单位，进程=资源分配基本单位；线程独享栈和寄存器上下文，共享代码、全局变量、堆与打开文件；对等线程无父子层次，仅主线程退出会终止整个进程。'
  },
  {
    id: 'q12-m2', chapter: 'ch12', type: 'mcq', hot: true,
    stem: '在基于线程的并发 Echo 服务器（echoservert.c）中，主线程为何要用 connfdp = Malloc(sizeof(int)); *connfdp = Accept(...); 再传给 Pthread_create，而不是直接传 &connfd？',
    options: [
      'A. 因为 Pthread_create 语法禁止传递栈变量地址',
      'B. 为了避免竞争条件：若传 &connfd，主线程下一次 Accept 可能在对等线程解引用取出前覆盖 connfd，导致多子线程服务同一连接',
      'C. 因为堆内存比栈内存读写速度快 10 倍',
      'D. 为了防止子进程变成僵尸进程'
    ],
    answer: 1,
    explain: '课件 12. 并发编程 Slide 38 & 14. 同步进阶 Slide 28–32（race.c 同款经典竞争）！必须为每个线程单独 Malloc 存放 connfd，再由对等线程取出后 Free(vargp)。'
  },
  {
    id: 'q12-m3', chapter: 'ch12', type: 'mcq', hot: true,
    stem: '在课件 sharing.c 中（全局变量 char **ptr；main 中局部变量 long i 和 char *msgs[2]，且 ptr=msgs；线程函数中局部变量 long myid 和 static int cnt=0），哪些变量是【共享的】？',
    options: [
      'A. 只有 ptr 和 cnt（因为 msgs 是 main 的栈局部变量）',
      'B. ptr、cnt 和 msgs 是共享的；i 和 myid 不是共享的',
      'C. ptr、cnt、msgs、i 全部是共享的，只有 myid 不共享',
      'D. 只有全局变量 ptr 是共享的'
    ],
    answer: 1,
    explain: '🔥 高频陷阱题！变量 x 共享 ⇔ 多个线程引用了 x 的至少一个实例。msgs 虽在主线程栈上，但对等线程通过 ptr[myid] 间接访问了它，故 msgs 也是共享变量！i 按值 (void*)i 传入，仅主线程访问，不共享。'
  },
  {
    id: 'q12-m4', chapter: 'ch12', type: 'mcq', hot: true,
    stem: '关于 POSIX 信号量的 P、V 操作映射以及生产者-消费者（sbuf.c）的加锁顺序，下列完全正确的是：',
    options: [
      'A. P 操作 = sem_post，V 操作 = sem_wait；先申请互斥锁 mutex 再申请计数信号量 slots',
      'B. P 操作 = sem_wait，V 操作 = sem_post；必须先申请计数信号量（slots/items），再申请互斥锁（mutex），顺序绝不可交换',
      'C. P 操作 = sem_wait，V 操作 = sem_post；两个 P 操作顺序可以任意交换，不影响正确性',
      'D. 互斥锁 mutex 初始值应设为 0，items 初始值应设为 n'
    ],
    answer: 1,
    explain: '双杀高频易错点！① P = sem_wait，V = sem_post（绝别按首字母 p 猜反！）；② 生产者-消费者必须先 P(计数信号量) 再 P(mutex)，交换顺序在满/空缓冲时会立刻发生死锁！'
  },
  {
    id: 'q12-m5', chapter: 'ch12', type: 'mcq', hot: true,
    stem: '下列关于第 12 章【进度图（Progress Graph）】的说法，错误的是：',
    options: [
      'A. 进度图用二维坐标描述两个并发线程的离散执行状态，合法轨迹只能向右或向上移动',
      'B. 两个线程同时处于临界区（L, U, S）构成不安全区，任何穿过不安全区的轨迹都可能导致竞争错误',
      'C. 用初值为 1 的信号量 s 包裹临界区后，所有 s < 0（即 s = -1）的状态点构成禁止区，完全包围不安全区',
      'D. 进度图和第 8 章的进程图是同一种图，都用于分析多次 fork() 后的输出序列'
    ],
    answer: 3,
    explain: '老师特意提醒严防混淆：第 8 章是【进程图】（DAG 分析 fork 输出），第 12 章是【进度图】（二维坐标分析双线程临界区与禁止区），完全不是一回事！'
  },
  {
    id: 'q12-m6', chapter: 'ch12', type: 'mcq', hot: true,
    stem: '分析下列四个函数，哪一个是【线程不安全（第 2 类或第 3 类）】的？',
    code: '/* F1 */ int add(int a, int b) { return a + b; }\n/* F2 */ int rand_r(unsigned int *seed) { *seed = *seed * 1103515245 + 12345; return (*seed/65536)%32768; }\n/* F3 */ char *get_tag(int id) { static char buf[32]; sprintf(buf, "T-%d", id); return buf; }\n/* F4 */ void inc_safe() { Sem_wait(&m); g_cnt++; Sem_post(&m); }',
    options: [
      'A. F1 是线程不安全的',
      'B. F2 是线程不安全的',
      'C. F3 是线程不安全的（类型 3：返回指向静态变量的指针）',
      'D. F4 是线程不安全的'
    ],
    answer: 2,
    explain: 'F1 和 F2 不访问任何共享/静态变量，是可重入且线程安全的；F4 用互斥信号量保护了共享变量 g_cnt，是线程安全的；F3 返回指向局部 static 数组 buf 的指针（全进程仅 1 份），多线程同时调用会互相覆写结果，属于类型 3 线程不安全函数！'
  },
  {
    id: 'q12-m7', chapter: 'ch12', type: 'mcq', hot: false,
    stem: '关于线程安全、可重入函数、异步信号安全与死锁，以下判断正确的是：',
    options: [
      'A. 标准 C 库函数 printf、malloc 既是线程安全的，也是异步信号安全的',
      'B. 可重入函数是线程安全函数的子集，它们不访问任何共享变量，无需加锁同步',
      'C. 死锁会导致程序立刻抛出段错误并崩溃退出',
      'D. 只要把所有线程的解锁（V 操作）顺序改为一致，就能彻底避免死锁'
    ],
    answer: 1,
    explain: 'A 错（printf/malloc 是线程安全但【非异步信号安全】）；C 错（死锁是循环等待永久阻塞无法前进，不是程序崩溃）；D 错（避免死锁要求【加锁 P 操作顺序】一致，解锁顺序无关紧要）。'
  },
  {
    id: 'q12-f1', chapter: 'ch12', type: 'fill', hot: true,
    stem: 'POSIX 信号量库函数中，对应 P 操作的函数是 ____，对应 V 操作的函数是 sem_post。',
    answers: ['sem_wait', 'sem_wait()', 'Sem_wait'],
    displayAnswer: 'sem_wait',
    explain: '高频必考易错点：P = sem_wait，V = sem_post！'
  },
  {
    id: 'q12-f2', chapter: 'ch12', type: 'fill', hot: true,
    stem: '在并发编程中，线程的默认状态是可连接的（joinable）；若希望线程终止时由内核自动回收其资源而无需主线程等待，应调用 ____ 函数将其设为分离状态。',
    answers: ['pthread_detach', 'Pthread_detach', 'pthread_detach()'],
    displayAnswer: 'pthread_detach',
    explain: '课件 12. 并发编程 Slide 41：调用 pthread_detach(pthread_self()) 进入分离态，防止并发服务器线程内存泄漏。'
  },
  {
    id: 'q12-f3', chapter: 'ch12', type: 'fill', hot: false,
    stem: '在读者-写者问题的读者优先方案（rw1.c）中，当第一个读者进入（readcnt == 1）时调用 Sem_wait(&w) 阻塞写者，当 ____（填条件表达式）时最后一个读者调用 Sem_post(&w) 释放写锁。',
    answers: ['readcnt == 0', 'readcnt==0'],
    displayAnswer: 'readcnt == 0',
    explain: '课件 14. 同步进阶 Slide 14：首个读者锁 w，最后一个离开的读者（readcnt == 0）释放 w。'
  },
  {
    id: 'q12-b1', chapter: 'ch12', type: 'big', hot: true,
    stem: '【第 12 章必考大题】结合生产者-消费者共享缓冲区代码（sbuf_insert / sbuf_remove），回答：(1) mutex、slots、items 三个信号量分别是什么类型、初值各为多少？(2) 为什么 sbuf_insert 中两个 P 操作（Sem_wait(&sp->slots) 与 Sem_wait(&sp->mutex)）的顺序绝对不能交换？请给出具体死锁执行序列。(3) 简述预线程化（Prethreading）如何应用该模型。',
    rubric: [
      '(1) mutex 为二进制信号量（互斥锁），初值 1，保护缓冲区互斥访问；slots 为计数信号量，初值 n，表示可用空槽位数；items 为计数信号量，初值 0，表示已存数据项数。',
      '(2) 若交换为先 P(mutex) 再 P(slots)：当缓冲区已满（slots == 0）时，生产者先执行 P(mutex) 将 mutex 减为 0 锁住缓冲区，紧接着执行 P(slots) 因 slots==0 而阻塞挂起；此时消费者想要取出物品释放空槽位（执行 V(slots)），但消费者在 P(mutex) 处因 mutex==0 同样被阻塞。生产者持 mutex 等 slots，消费者等 mutex 无法释放 slots，形成循环等待永久死锁！',
      '(3) 预线程化：服务器启动时预先创建固定数量（NTHREADS）的工作者线程池，主线程作为生产者循环 Accept 连接并将 connfd 插入 sbuf，工作者线程作为消费者循环从 sbuf 取出 connfd 服务客户端，从而省去每个请求反复创建/销毁线程的开销。'
    ]
  },
  {
    id: 'q12-b2', chapter: 'ch12', type: 'big', hot: true,
    stem: '【第 12 章画图与判定大题】(1) 说明如何为双线程执行 cnt++（汇编序列 H, P(s), L, U, S, V(s), T，初值 s=1）绘制进度图，如何标出临界区、不安全区与禁止区？(2) 列出线程不安全函数的四大类型，并分别给出至少一种修复方法。',
    rubric: [
      '(1) 进度图画法：横轴标 Thread 1 指令序列 H1, P(s), L1, U1, S1, V(s), T1，纵轴标 Thread 2 对应指令。临界区为各轴上写 cnt 的 L、U、S 区间；不安全区为两轴 L~S 交叉形成的内部矩形；禁止区为两线程同时执行完 P(s) 但都未执行 V(s) 时使 s = -1（s < 0）的所有状态点集合，禁止区完整包围不安全区，因信号量不变性 s ≥ 0 任何合法轨迹（只能向右或向上）都不能进入禁止区，从而保证互斥安全。',
      '(2) 四类线程不安全函数及修复：① 类型 1（未保护共享变量）→ 用 P/V 互斥信号量加锁；② 类型 2（跨调用保持静态状态，如 rand）→ 唯一修复是改写为可重入函数（如 rand_r 由调用者传状态指针）；③ 类型 3（返回指向静态变量的指针，如 ctime/gethostbyname）→ 改为调用者传缓冲地址（_r 版）或加锁并复制（lock-and-copy）；④ 类型 4（调用线程不安全函数）→ 改调用线程安全/可重入版本。'
    ]
  }
];
