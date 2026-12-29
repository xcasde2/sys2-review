/* ==========================================================================
   Annotated Courseware & Lab Code Walkthroughs (12 Core Programs)
   Supports: line-click annotations, "遮挡考眼" cloze self-test, & mini-Q&A
   ========================================================================== */

window.SYS2_DATA = window.SYS2_DATA || {};

window.SYS2_DATA.codeStudies = [
  {
    id: 'code-fork-basic',
    chapter: 'ch8',
    chapterLabel: '第 8 章 · 03. 进程控制',
    title: 'fork.c & fork10 / fork11：私有副本与回收顺序',
    source: '03. 进程控制.pdf Slides 13, 26, 27',
    hot: true,
    summary: '理解 fork() 调用一次返回两次、父子私有地址空间（变量 x 互不影响）以及 wait（任意顺序回收）与 waitpid（指定顺序回收）的区别。',
    code: [
      'int main() {',
      '    pid_t pid;',
      '    int x = 1;',
      '    pid = Fork();',
      '    if (pid == 0) {  /* Child */',
      '        printf("child : x=%d\\n", ++x);',
      '        exit(0);',
      '    }',
      '    /* Parent */',
      '    printf("parent: x=%d\\n", --x);',
      '    exit(0);',
      '}',
      '',
      '/* fork11: 按创建逆序精准回收子进程 */',
      'for (i = 0; i < N; i++)',
      '    if ((pid[i] = fork()) == 0) exit(100 + i);',
      'for (i = N - 1; i >= 0; i--) {',
      '    pid_t wpid = waitpid(pid[i], &child_status, 0);',
      '    if (WIFEXITED(child_status))',
      '        printf("Child %d exit %d\\n", wpid, WEXITSTATUS(child_status));',
      '}'
    ],
    clozes: ['Fork()', 'pid == 0', '++x', '--x', 'waitpid(pid[i], &child_status, 0)', 'WIFEXITED(child_status)', 'WEXITSTATUS(child_status)'],
    annotations: [
      { line: 4, text: 'Fork() 调用一次返回两次：子进程收到 0，父进程收到子进程 PID（>0）。此时父子各自虚拟空间里 x 均为 1。' },
      { line: 6, text: '子进程地址空间独立，++x 变为 2，不会影响父进程的 x。但注意父子共享 stdout，两行输出先后顺序不确定！' },
      { line: 10, text: '父进程执行 --x 输出 x=0。可能先输出 parent 再输出 child，也可能相反。' },
      { line: 16, text: '⚠️ 子进程必须立刻 exit(100+i)，否则子进程也会继续执行外层 for 循环，变成指数级派生进程！' },
      { line: 18, text: 'wait(&status) 按任意完成顺序回收；waitpid(pid[i], &status, 0) 强制阻塞直到指定子进程 pid[i] 终止，实现有序回收。' },
      { line: 20, text: 'WIFEXITED 判断子进程是否正常退出（exit 或 main 返回），WEXITSTATUS 提取退出码（100+i）。' }
    ],
    questions: [
      {
        q: '在 fork.c 中，若子进程先执行完 ++x，父进程输出的 x 是多少？为什么？',
        a: '父进程输出 x=0。因为父子进程拥有相同但相互独立的虚拟地址空间（底层采用写时复制 COW），子进程修改 x 不会改变父进程中的 x。'
      },
      {
        q: '如果把 fork11 中的 waitpid(pid[i], ...) 换成 wait(&child_status)，输出结果有何变化？',
        a: '变成 fork10：无法预测子进程被回收和打印的顺序（谁先终止就先回收谁），不再保证按 100+N-1 到 100 的逆序输出。'
      }
    ]
  },
  {
    id: 'code-sigchld-reap',
    chapter: 'ch8',
    chapterLabel: '第 8 章 · 04. 信号',
    title: 'child_handler（错）vs child_handler2（对）：信号不排队！',
    source: '04. 信号和非本地跳转.pdf Slides 33–34',
    hot: true,
    summary: '同类型未决信号不排队，用 if (wait) 会漏掉同时终止的多个子进程导致死循环或僵尸泄漏，必须改为 while ((pid = wait(NULL)) > 0)！',
    code: [
      '/* ❌ 错误版本：可能漏回收子进程，导致主进程 while(ccount > 0) 永久卡死 */',
      'void child_handler_BAD(int sig) {',
      '    int olderrno = errno;',
      '    pid_t pid;',
      '    if ((pid = wait(NULL)) < 0)',
      '        Sio_error("wait error");',
      '    ccount--;',
      '    sleep(1);',
      '    errno = olderrno;',
      '}',
      '',
      '/* ✅ 正确版本：循环回收所有已终止的子进程 */',
      'void child_handler2(int sig) {',
      '    int olderrno = errno;',
      '    pid_t pid;',
      '    while ((pid = wait(NULL)) > 0) {',
      '        ccount--;',
      '        Sio_puts("Handler reaped child ");',
      '        Sio_putl((long)pid);',
      '    }',
      '    if (errno != ECHILD)',
      '        Sio_error("wait error");',
      '    errno = olderrno;',
      '}'
    ],
    clozes: ['int olderrno = errno;', 'while ((pid = wait(NULL)) > 0)', 'Sio_puts', 'errno != ECHILD', 'errno = olderrno;'],
    annotations: [
      { line: 3, text: '安全信号处理原则 #3：进入处理程序先保存全局 errno，退出前恢复，防止主程序的 errno 被 wait 等调用覆盖。' },
      { line: 5, text: '❌ 致命错误：若 3 个子进程同时退出，第 1 个触发 SIGCHLD 进入 handler，第 2 个将 pending[SIGCHLD] 置 1，第 3 个直接被丢弃！if 只收 1 个，总共最多只收 2 个，ccount 永不归零！' },
      { line: 16, text: '✅ 正确做法：每次收到一个 SIGCHLD，用 while 循环把当前所有已终止的僵尸子进程全部收干净！' },
      { line: 18, text: '安全信号处理原则 #2：不能用 printf（非异步信号安全），必须用底层基于 write 的可重入 Sio_puts / Sio_putl。' },
      { line: 21, text: '当所有子进程都被收完、没有剩余子进程时，wait 返回 -1 且将 errno 置为 ECHILD，这属于正常退出循环。' }
    ],
    questions: [
      {
        q: '如果 N=5 个子进程几乎同时终止，错误版本 child_handler_BAD 为什么会导致父进程 while(ccount > 0) 死循环？',
        a: '因为内核用单个位向量位记录 SIGCHLD 是否挂起，同类型信号不排队。handler 执行期间又有多个子进程退出，最多只会再置 1 次挂起位，其余 SIGCHLD 丢失。每次只 wait 一个，最终 ccount > 0 导致僵尸残留与主进程死循环。'
      },
      {
        q: '为什么处理程序中用 Sio_puts 而不能用 printf？',
        a: 'printf 内部使用了全局缓冲区与锁，不是异步信号安全的；若主程序恰好在执行 printf 时被信号中断，handler 再调 printf 会导致数据损坏或死锁。Sio_puts 基于异步信号安全的 write 系统调用。'
      }
    ]
  },
  {
    id: 'code-procmask-shell',
    chapter: 'ch8',
    chapterLabel: '第 8 章 · Shell 实验必考',
    title: 'procmask1.c（竞态 Bug）vs procmask2.c & sigsuspend.c',
    source: '04. 信号和非本地跳转.pdf Slides 36–42',
    hot: true,
    summary: '老师在课堂重点梳理中明确点名：Shell 实验信号屏蔽与进程回收代码必考分析！牢记为何必须在 Fork() 之前就阻塞 SIGCHLD，以及 sigsuspend 如何解决忙等与竞态。',
    code: [
      '/* ✅ procmask2.c：消除 addjob 与 deletejob 的竞争条件 */',
      'Sigfillset(&mask_all);',
      'Sigemptyset(&mask_one);',
      'Sigaddset(&mask_one, SIGCHLD);',
      'Signal(SIGCHLD, handler);',
      'while (1) {',
      '    Sigprocmask(SIG_BLOCK, &mask_one, &prev_one); /* 1. Fork前阻塞SIGCHLD */',
      '    if ((pid = Fork()) == 0) { /* Child */',
      '        Sigprocmask(SIG_SETMASK, &prev_one, NULL); /* 2. 子进程必须解除阻塞! */',
      '        Execve("/bin/date", argv, NULL);',
      '    }',
      '    Sigprocmask(SIG_BLOCK, &mask_all, NULL);       /* 3. 阻塞全部信号保护job表 */',
      '    addjob(pid);',
      '    Sigprocmask(SIG_SETMASK, &prev_one, NULL);     /* 4. 恢复掩码解除SIGCHLD */',
      '}',
      '',
      '/* ✅ sigsuspend.c：安全高效等待前台子进程结束 */',
      'pid = 0;',
      'while (!pid)',
      '    Sigsuspend(&prev);  /* 原子地恢复prev掩码并休眠，被信号唤醒后恢复原阻塞集 */',
      'Sigprocmask(SIG_SETMASK, &prev, NULL);'
    ],
    clozes: ['Sigprocmask(SIG_BLOCK, &mask_one, &prev_one);', 'Sigprocmask(SIG_SETMASK, &prev_one, NULL);', 'Sigprocmask(SIG_BLOCK, &mask_all, NULL);', 'Sigsuspend(&prev);'],
    annotations: [
      { line: 7, text: '🔥 核心考点！procmask1.c 的错因是 Fork() 之后才阻塞：若子进程比父进程先调度并迅速退出，SIGCHLD 触发 handler 执行 deletejob(pid) 将早于 addjob(pid)，把不存在的任务删完后又永久插了一个幽灵任务！必须在 Fork 前就阻塞 SIGCHLD。' },
      { line: 9, text: '🔥 极易漏掉的考点！子进程会继承父进程的信号阻塞位向量，因此在 Execve 运行新程序前，子进程必须恢复 prev_one 解除 SIGCHLD 阻塞！' },
      { line: 12, text: '操作全局共享数据结构 jobs 列表前，阻塞所有信号（mask_all），防止任意信号处理程序并发破坏链表（安全处理原则 #4）。' },
      { line: 14, text: 'addjob 完成后才解除 SIGCHLD 阻塞。即便子进程早已退出，pending 位为 1，解除瞬间立即触发 handler 正确执行 deletejob！' },
      { line: 20, text: '为什么不用 while(!pid);（忙等浪费 CPU）或 while(!pid) pause();（若 SIGCHLD 在判断 !pid 与 pause 之间到达，pause 会永久睡死）？Sigsuspend 将“解除屏蔽 + pause”合并为不可分割的原子操作！' }
    ],
    questions: [
      {
        q: '如果在 procmask2.c 中删掉第 7 行（Fork 前不阻塞 SIGCHLD），直接保留第 12 行，会发生什么并发错误？',
        a: '可能发生经典的 addjob/deletejob 竞争：子进程创建后立刻运行完毕并终止，内核向父进程发 SIGCHLD，handler 先运行 deletejob(pid)（删除失败/空操作），随后父进程才执行 addjob(pid)，导致已结束的作业永久残留在作业表中。'
      },
      {
        q: '为什么子进程在调用 Execve 之前必须调用 Sigprocmask(SIG_SETMASK, &prev_one, NULL)？',
        a: '因为子进程继承了父进程的信号阻塞集合（此时 SIGCHLD 被阻塞），且 execve 会保留信号阻塞上下文；若不解除，新加载的程序（例如它自己再 fork 子进程时）将意外屏蔽 SIGCHLD。'
      }
    ]
  },
  {
    id: 'code-mmapcopy',
    chapter: 'ch9',
    chapterLabel: '第 9 章 · 06. 地址翻译',
    title: 'mmapcopy.c：使用 mmap 零用户缓冲复制文件',
    source: '06. 地址翻译.pdf Slide 44',
    hot: true,
    summary: '老师重点强调：必须掌握 mmap 用法，能看懂含 mmap 的程序代码！本例结合 Open、Fstat、Mmap、Write 实现无需额外用户态缓冲区的文件输出。',
    code: [
      '#include "csapp.h"',
      'void mmapcopy(int fd, int size) {',
      '    char *bufp;  /* Ptr to memory mapped area */',
      '    bufp = Mmap(NULL, size, PROT_READ, MAP_PRIVATE, fd, 0);',
      '    Write(1, bufp, size);',
      '    return;',
      '}',
      'int main(int argc, char **argv) {',
      '    struct stat stat;',
      '    int fd;',
      '    if (argc != 2) {',
      '        printf("usage: %s <filename>\\n", argv[0]);',
      '        exit(0);',
      '    }',
      '    fd = Open(argv[1], O_RDONLY, 0);',
      '    Fstat(fd, &stat);',
      '    mmapcopy(fd, stat.st_size);',
      '    exit(0);',
      '}'
    ],
    clozes: ['Mmap(NULL, size, PROT_READ, MAP_PRIVATE, fd, 0)', 'Write(1, bufp, size)', 'Fstat(fd, &stat)', 'stat.st_size'],
    annotations: [
      { line: 4, text: 'start=NULL（由内核选择映射起始虚拟地址），len=size，PROT_READ（只读权限），MAP_PRIVATE（私有写时复制对象），fd 文件从 offset=0 开始映射。' },
      { line: 5, text: '直接把虚拟内存区域 bufp 的 size 字节写入 fd=1（stdout），无需像 read+write 那样先拷入用户空间 buf 再拷出内核！' },
      { line: 16, text: '跨章联动（Ch 10 元数据）：用 Unix I/O 的 Fstat 读取已打开文件 fd 的元数据结构体，拿到文件总字节数 stat.st_size。' }
    ],
    questions: [
      {
        q: 'mmapcopy 中 Mmap 的第一个参数传 NULL（或 0）表示什么含义？MAP_PRIVATE 表示什么？',
        a: '第一个参数为 NULL 表示由内核自动选择合适的虚拟地址作为映射区域起始地址；MAP_PRIVATE 表示映射的是私有写时复制（COW）对象，若修改不会写回磁盘原文件。'
      },
      {
        q: '执行 Mmap 后，文件数据是不是立刻全部被读入物理内存？',
        a: '不是！Mmap 只在进程虚拟内存中建立 vm_area_struct 与无效页表映射，真正访问 bufp 时才触发缺页故障按需将对应页从磁盘调入物理内存。'
      }
    ]
  },
  {
    id: 'code-allocator-pitfalls',
    chapter: 'ch9',
    chapterLabel: '第 9 章 · 07. 动态内存分配',
    title: '隐式空闲链表位操作 & 经典 C 内存错误找茬集锦',
    source: '07. 动态内存分配.pdf Slides 21, 24–25, 64–74',
    hot: false,
    summary: '掌握隐式链表用低位做分配标志的位运算（*p & -2 与 | 1），以及课件总结的高频 C 语言内存错误找茬代码。',
    code: [
      '/* 1. 隐式空闲链表：首次适配搜索 + 分割 + 简单释放（按字寻址） */',
      'while ((p < end) && ((*p & 1) || (*p <= len)))',
      '    p = p + (*p & -2);     /* 屏蔽最低位(分配标志)得到块大小，跳到下一块 */',
      '',
      'void addblock(ptr p, int len) {',
      '    int newsize = ((len + 1) >> 1) << 1; /* 向上舍入到偶数实现双字对齐 */',
      '    int oldsize = *p & -2;',
      '    *p = newsize | 1;                    /* 写入新大小并置分配位 a=1 */',
      '    if (newsize < oldsize)',
      '        *(p + newsize) = oldsize - newsize; /* 分割：写剩余空闲块头部 */',
      '}',
      '',
      '/* 2. 课件四大经典内存 Bug 找茬（找出每段错在哪里！） */',
      '/* Bug A */ int val; scanf("%d", val);',
      '/* Bug B */ int *y = malloc(N*sizeof(int)); y[i] += A[i][j]*x[j];',
      '/* Bug C */ int **p = malloc(N*sizeof(int)); /* 64位系统 int=4B, int*=8B */',
      '/* Bug D */ while (*p && *p != val) p += sizeof(int);',
      '/* Bug E */ *size--;  /* 意图将指针指向的堆大小减1 */',
      '/* Bug F */ int *foo() { int val; return &val; }'
    ],
    clozes: ['(*p & 1)', '(*p & -2)', 'newsize | 1', 'scanf("%d", val)', 'sizeof(int)', '*size--'],
    annotations: [
      { line: 2, text: '*p & 1 检查最低位 a（1=已分配，0=空闲）。若已分配或空间不够则继续向后找。' },
      { line: 3, text: '-2 的补码是 111...110，因此 (*p & -2) 屏蔽最低分配标志位，还原真实的对齐块大小！' },
      { line: 14, text: 'Bug A（解引用坏指针）：漏写取地址符 &，把未初始化的 val 当作地址写入，应为 scanf("%d", &val)。' },
      { line: 15, text: 'Bug B（读取未初始化内存）：malloc 不会将堆内存清零！直接 y[i] += ... 会累加垃圾值，应先置 0 或用 calloc。' },
      { line: 16, text: 'Bug C（堆缓冲区溢出）：分配指针数组却按 sizeof(int) 算大小，在 64 位机上少了一半空间，应为 N * sizeof(int *)。' },
      { line: 17, text: 'Bug D（指针运算错误）：p 是 int*，p += 1 本身就会前进 4 字节，写 p += sizeof(int) 会一次跳过 4 个 int（16 字节）越界！' },
      { line: 18, text: 'Bug E（运算符优先级错误）：后缀 -- 与 * 同级且从右向左结合，*size-- 实际移动的是指针 size 而非将所指值减 1，应写 (*size)--！' },
      { line: 19, text: 'Bug F（引用不存在的变量）：val 位于栈帧上，foo 返回后栈帧销毁，返回 &val 是悬空指针！' }
    ],
    questions: [
      {
        q: '为什么隐式空闲链表只释放块（仅清除最低位 *p = *p & -2）而不合并相邻空闲块会产生“假碎片”？',
        a: '两个物理相邻的空闲块各自标记为小块（例如两个 4 字块），虽然总共 8 字空闲，但分配器逐块检查大小时无法满足 malloc(5) 的请求，必须通过边界标记（Footer）进行双向合并。'
      },
      {
        q: '代码 *size-- 在 C 语言中先执行哪个运算？如何修正？',
        a: '单目 * 与后缀 -- 均从右向左结合（或后缀 -- 优先级更高），先将指针 size 自减再解引用旧地址，修改的是指针本身而非所指整数；应写为 (*size)--。'
      }
    ]
  },
  {
    id: 'code-rio-stdio',
    chapter: 'ch10',
    chapterLabel: '第 10 章 · 08. 用户空间IO',
    title: 'rio_readn（处理短计数）& stdout vs stderr 缓冲输出',
    source: '08. 用户空间IO.pdf Slides 19, 27, 40',
    hot: true,
    summary: '理解 rio_readn 如何循环读取应对短计数与 EINTR，以及 stdout（有缓冲）与 stderr（无缓冲）的经典输出预测题。',
    code: [
      '/* rio_readn - 无缓冲健壮读 n 字节（了解原理，能看懂即可） */',
      'ssize_t rio_readn(int fd, void *usrbuf, size_t n) {',
      '    size_t nleft = n;',
      '    ssize_t nread;',
      '    char *bufp = usrbuf;',
      '    while (nleft > 0) {',
      '        if ((nread = read(fd, bufp, nleft)) < 0) {',
      '            if (errno == EINTR)  /* 被信号处理程序中断 */',
      '                nread = 0;       /* 重置 nread 并再次调用 read() */',
      '            else',
      '                return -1;       /* 真正出错 */',
      '        } else if (nread == 0)',
      '            break;               /* 遇到 EOF，提前结束（返回短计数） */',
      '        nleft -= nread;',
      '        bufp += nread;',
      '    }',
      '    return (n - nleft);          /* 返回实际读取字节数 >= 0 */',
      '}',
      '',
      '/* 🔥 课件经典输出预测题（Slide 40） */',
      'int main() {',
      '    fprintf(stdout, "hello ");',
      '    fprintf(stderr, "world!");',
      '    return 0;',
      '}'
    ],
    clozes: ['errno == EINTR', 'nread == 0', 'nleft -= nread;', 'fprintf(stdout, "hello ");', 'fprintf(stderr, "world!");'],
    annotations: [
      { line: 6, text: '只要剩余待读字节 nleft > 0 就反复调用底层 read()，从而自动吸收网络/终端带来的短计数。' },
      { line: 8, text: '若 read 因信号处理程序打断返回 -1 且 errno==EINTR，并非真实错误，将 nread 置 0 后继续循环重读。' },
      { line: 12, text: 'nread == 0 代表读到文件末尾 EOF，跳出循环，因此 rio_readn 仅在遇到 EOF 时返回短计数（而 rio_writen 永不返回短计数）。' },
      { line: 22, text: '🔥 stdout 有行缓冲！"hello " 末尾没有 \\n，不会立即输出，先暂存在用户态缓冲区里。' },
      { line: 23, text: '🔥 stderr 无缓冲！"world!" 立即直接写到终端！直到第 24 行 return 0 进程正常退出时才刷新 stdout 缓冲区，最终屏幕输出：world!hello ' }
    ],
    questions: [
      {
        q: '若把 Slide 40 例题改为 fprintf(stdout, "hello\\n"); fprintf(stderr, "world!"); 输出会变成什么？',
        a: '会先输出 hello（换行），再输出 world!。因为遇到了换行符 \\n，立即触发了 stdout 缓冲区刷新！'
      },
      {
        q: 'rio_readn 和 rio_writen 在处理短计数上有什么区别？',
        a: 'rio_readn 仅在遇到 EOF 时才返回不足值（短计数）；rio_writen 永远不会返回短计数（要么写完 n 字节，要么出错返回 -1）。'
      }
    ]
  },
  {
    id: 'code-socket-echo',
    chapter: 'ch11',
    chapterLabel: '第 11 章 · 11. 套接字',
    title: 'open_listenfd / echoserveri.c / echoclient.c 核心源码',
    source: '11. 套接字.pdf Slides 31–36',
    hot: true,
    summary: '看懂协议无关的 open_listenfd 封装（AI_PASSIVE、SO_REUSEADDR、bind、listen）以及迭代 Echo 服务器主循环中 listenfd 与 connfd 的协作。',
    code: [
      '/* open_listenfd 核心流程 */',
      'memset(&hints, 0, sizeof(struct addrinfo));',
      'hints.ai_socktype = SOCK_STREAM;',
      'hints.ai_flags = AI_PASSIVE | AI_ADDRCONFIG | AI_NUMERICSERV;',
      'Getaddrinfo(NULL, port, &hints, &listp);',
      'for (p = listp; p; p = p->ai_next) {',
      '    if ((listenfd = socket(p->ai_family, p->ai_socktype, p->ai_protocol)) < 0)',
      '        continue;',
      '    Setsockopt(listenfd, SOL_SOCKET, SO_REUSEADDR, &optval, sizeof(int));',
      '    if (bind(listenfd, p->ai_addr, p->ai_addrlen) == 0) break;',
      '    Close(listenfd);',
      '}',
      'Freeaddrinfo(listp);',
      'listen(listenfd, LISTENQ);',
      'return listenfd;',
      '',
      '/* echoserveri.c 主循环（迭代服务器） */',
      'listenfd = Open_listenfd(argv[1]);',
      'while (1) {',
      '    clientlen = sizeof(struct sockaddr_storage);',
      '    connfd = Accept(listenfd, (SA *)&clientaddr, &clientlen);',
      '    Getnameinfo((SA *)&clientaddr, clientlen, host, MAXLINE, port, MAXLINE, 0);',
      '    echo(connfd);',
      '    Close(connfd);',
      '}'
    ],
    clozes: ['SOCK_STREAM', 'AI_PASSIVE', 'SO_REUSEADDR', 'bind(listenfd, p->ai_addr, p->ai_addrlen)', 'listen(listenfd, LISTENQ)', 'Accept(listenfd, (SA *)&clientaddr, &clientlen)', 'Close(connfd)'],
    annotations: [
      { line: 4, text: 'AI_PASSIVE + host=NULL 告诉 getaddrinfo 生成可供服务器监听任意本机 IP 的通配地址。' },
      { line: 9, text: 'SO_REUSEADDR 允许服务器重启后立刻复用端口，消除常见的 "Address already in use" 绑定失败错误。' },
      { line: 10, text: '服务器遍历 addrinfo 链表，找到第一个能成功 socket() + bind() 的地址就跳出（客户端则是 socket() + connect()）。' },
      { line: 13, text: '必须调用 Freeaddrinfo(listp) 释放 getaddrinfo 分配的链表，避免内存泄漏！' },
      { line: 14, text: 'listen() 把主动套接字转换为监听套接字（LISTENQ 为等待队列长度提示）。' },
      { line: 21, text: 'Accept 阻塞等待客户端 connect，成功后返回一个全新的已连接描述符 connfd（listenfd 继续留作监听下一个客户端）。' },
      { line: 24, text: 'echo(connfd) 内部循环 Rio_readlineb 直到客户端 close 触发 EOF 返回 0，然后服务器必须 Close(connfd)。注意这是迭代服务器：同一时刻只能服务 1 个客户端！' }
    ],
    questions: [
      {
        q: '在迭代服务器 echoserveri.c 中，当 Client 1 已连接但一直不输入数据时，Client 2 调用 connect()、rio_writen()、rio_readlineb() 会在哪一步阻塞？',
        a: '会在 rio_readlineb() 阻塞！因为内核 TCP 监听队列会自动接纳 Client 2 的 connect，内核接收缓冲也会缓存 rio_writen 发来的数据，但服务器正卡在 Client 1 的读操作上未回写任何数据给 Client 2。'
      },
      {
        q: '为什么 open_clientfd 和 open_listenfd 都被称为“协议无关”的？',
        a: '因为它们不硬编码 AF_INET / IPv4 结构体，而是通过 getaddrinfo 自动生成兼容 IPv4 和 IPv6 的 addrinfo 参数传给 socket/connect/bind。'
      }
    ]
  },
  {
    id: 'code-tiny-web',
    chapter: 'ch11',
    chapterLabel: '第 11 章 · Tiny Web 服务',
    title: 'tiny.c：静态内容（Mmap）vs 动态内容（CGI + Dup2）',
    source: '11. 套接字.pdf Slides 51, 61',
    hot: true,
    summary: '串联第 8 章（Fork/Execve/Wait）、第 9 章（Mmap）、第 10 章（Dup2/RIO）与第 11 章（HTTP）的终极综合代码！',
    code: [
      '/* 1. 静态内容服务：映射磁盘文件并发送 HTTP 响应 */',
      'void serve_static(int fd, char *filename, int filesize) {',
      '    get_filetype(filename, filetype);',
      '    sprintf(buf, "HTTP/1.0 200 OK\\r\\n");',
      '    sprintf(buf, "%sContent-length: %d\\r\\n", buf, filesize);',
      '    sprintf(buf, "%sContent-type: %s\\r\\n\\r\\n", buf, filetype);',
      '    Rio_writen(fd, buf, strlen(buf));',
      '    srcfd = Open(filename, O_RDONLY, 0);',
      '    srcp = Mmap(0, filesize, PROT_READ, MAP_PRIVATE, srcfd, 0);',
      '    Close(srcfd);',
      '    Rio_writen(fd, srcp, filesize);',
      '    Munmap(srcp, filesize);',
      '}',
      '',
      '/* 2. 动态内容服务（CGI）：通过环境变量传参 + 重定向 stdout 捕获输出 */',
      'void serve_dynamic(int fd, char *filename, char *cgiargs) {',
      '    sprintf(buf, "HTTP/1.0 200 OK\\r\\nServer: Tiny Web Server\\r\\n");',
      '    Rio_writen(fd, buf, strlen(buf));',
      '    if (Fork() == 0) { /* Child */',
      '        setenv("QUERY_STRING", cgiargs, 1);',
      '        Dup2(fd, STDOUT_FILENO);               /* stdout 重定向到套接字 fd */',
      '        Execve(filename, emptylist, environ);  /* 执行 CGI 可执行程序 */',
      '    }',
      '    Wait(NULL); /* 父进程等待并回收 CGI 子进程 */',
      '}'
    ],
    clozes: ['\\r\\n\\r\\n', 'Mmap(0, filesize, PROT_READ, MAP_PRIVATE, srcfd, 0)', 'setenv("QUERY_STRING", cgiargs, 1)', 'Dup2(fd, STDOUT_FILENO)', 'Execve(filename, emptylist, environ)'],
    annotations: [
      { line: 6, text: 'HTTP 协议规定每行以 \\r\\n 结尾，最后一个响应头后必须紧跟一个空行（\\r\\n\\r\\n）分隔头部与主体！' },
      { line: 10, text: 'Mmap 建立映射后即可 Close(srcfd)，并不影响已建立的虚拟内存映射区域 srcp，发送完毕再 Munmap 释放。' },
      { line: 20, text: 'GET 请求 URL 中 "?" 后的参数（如 15213&18213）通过环境变量 QUERY_STRING 传递给 CGI 子进程。' },
      { line: 21, text: '🔥 跨章核心考点：子进程用 Dup2(fd, STDOUT_FILENO) 将标准输出重定向到已连接套接字，之后 CGI 程序直接 printf 输出的头部和 HTML 内容就会通过网络发给客户端！' },
      { line: 22, text: '注意 Execve 会保留已打开/重定向的文件描述符和刚设置的环境变量 QUERY_STRING！' }
    ],
    questions: [
      {
        q: '在 serve_dynamic 中，为什么 Content-length 和 Content-type 响应头不由服务器主进程发，而是由 CGI 子进程自己打印？',
        a: '因为动态内容是运行时由 CGI 程序实时生成的，只有 CGI 子进程自己才知道生成的内容类型和最终字节长度。'
      },
      {
        q: 'serve_dynamic 在子进程中调用 Dup2(fd, STDOUT_FILENO) 会影响父进程的 stdout 吗？',
        a: '不会！每个进程有自己独立的文件描述符表，子进程修改自己的描述符表项 1 不会影响父进程的描述符表。'
      }
    ]
  },
  {
    id: 'code-conc-servers',
    chapter: 'ch12',
    chapterLabel: '第 12 章 · 12. 并发编程',
    title: 'echoserverp.c（进程并发）vs echoservert.c（线程并发）',
    source: '12. 并发编程.pdf Slides 11–12, 38–39',
    hot: true,
    summary: '老师重点要求：能看懂基于进程改为基于线程的并发 Echo 服务器代码！重点盯防两个大坑：父进程忘关 connfd 泄漏、传 &connfd 引发竞争。',
    code: [
      '/* A. 基于进程并发 echoserverp.c */',
      'Signal(SIGCHLD, sigchld_handler); /* while(waitpid(-1, 0, WNOHANG) > 0); */',
      'while (1) {',
      '    connfd = Accept(listenfd, (SA *)&clientaddr, &clientlen);',
      '    if (Fork() == 0) {',
      '        Close(listenfd); /* 子进程关闭监听套接字 */',
      '        echo(connfd);',
      '        Close(connfd);   /* 子进程关闭连接套接字 */',
      '        exit(0);',
      '    }',
      '    Close(connfd); /* 🔥 父进程必须关闭 connfd，否则 refcnt 永不为 0! */',
      '}',
      '',
      '/* B. 基于线程并发 echoservert.c */',
      'while (1) {',
      '    connfdp = Malloc(sizeof(int)); /* 🔥 必须单独动态分配，严禁传 &connfd! */',
      '    *connfdp = Accept(listenfd, (SA *)&clientaddr, &clientlen);',
      '    Pthread_create(&tid, NULL, thread, connfdp);',
      '}',
      'void *thread(void *vargp) {',
      '    int connfd = *((int *)vargp);',
      '    Pthread_detach(pthread_self()); /* 🔥 分离模式，终止时自动回收资源 */',
      '    Free(vargp);                    /* 释放主线程 malloc 的堆块 */',
      '    echo(connfd);',
      '    Close(connfd);                  /* 进程内共享描述符表，此处关一次即可 */',
      '    return NULL;',
      '}'
    ],
    clozes: ['WNOHANG', 'Close(listenfd)', 'Close(connfd)', 'Malloc(sizeof(int))', 'Pthread_detach(pthread_self())', 'Free(vargp)'],
    annotations: [
      { line: 2, text: 'WNOHANG 表示非阻塞回收：回收所有已终止僵尸进程，若当前还有活子进程则立即返回 0 而不会阻塞主进程。' },
      { line: 11, text: '🔥 必考原因：fork 后打开文件表中 connfd 的 refcnt 变为 2。若父进程不 Close(connfd)，即使子进程关闭了 connfd，refcnt 仍为 1，TCP 连接永远不会真正关闭，造成描述符和内存泄漏！' },
      { line: 16, text: '🔥 必考竞争 Bug：若主线程直接传 &connfd，下一次 Accept 可能在对等线程解引用 *vargp 之前就把 connfd 覆盖成新客户端的描述符，导致两个线程服务同一客户端、漏掉另一客户端！' },
      { line: 22, text: '主线程循环不断接收新连接，不可能 pthread_join 阻塞等待，因此对等线程必须 detach 变为分离态，结束时由内核自动回收内存。' },
      { line: 25, text: '与进程版对比：所有线程共享同一张文件描述符表（refcnt=1），因此主线程绝不能 Close(connfd)，只由对等线程服务完后 Close 一次！' }
    ],
    questions: [
      {
        q: '为什么 echoserverp.c 中父进程必须 Close(connfd)，而 echoservert.c 中主线程绝对不能 Close(connfd)？',
        a: '进程版 fork 复制描述符表使 connfd 的打开文件表引用计数 refcnt=2，父子各关一次才能归 0 释放连接；而线程版所有线程共享同一张描述符表（refcnt=1），若主线程关闭 connfd，对等线程的读写会立刻失败！'
      },
      {
        q: 'echoservert.c 如果去掉 Pthread_detach(pthread_self()) 会导致什么后果？',
        a: '线程默认是可连接（joinable）状态，主线程又没有调用 pthread_join 回收它，每个结束的客户端线程残留的资源都无法释放，引发严重的内存泄漏。'
      }
    ]
  },
  {
    id: 'code-sharing-vars',
    chapter: 'ch12',
    chapterLabel: '第 12 章 · 13. 同步',
    title: 'sharing.c：多线程共享变量判定实战',
    source: '13. 同步.pdf Slides 4–7',
    hot: true,
    summary: '不要死背“栈变量一定私有”！记住定义：变量 x 是共享的 ⇔ 多个线程引用了 x 的至少一个实例。',
    code: [
      'char **ptr;  /* 全局变量：虚拟内存中唯一 1 个实例 (.data) */',
      '',
      'int main() {',
      '    long i;',
      '    pthread_t tid;',
      '    char *msgs[2] = {',
      '        "Hello from foo",',
      '        "Hello from bar"',
      '    };',
      '    ptr = msgs;  /* 把主线程栈数组的地址赋给全局变量 ptr! */',
      '    for (i = 0; i < 2; i++)',
      '        Pthread_create(&tid, NULL, thread, (void *)i);',
      '    Pthread_exit(NULL);',
      '}',
      '',
      'void *thread(void *vargp) {',
      '    long myid = (long)vargp;  /* 局部变量：对等线程0和1栈上各有独立实例 */',
      '    static int cnt = 0;       /* 局部静态变量：虚拟内存中唯一 1 个实例! */',
      '    printf("[%ld]: %s (cnt=%d)\\n", myid, ptr[myid], ++cnt);',
      '    return NULL;',
      '}'
    ],
    clozes: ['char **ptr;', 'ptr = msgs;', '(void *)i', 'static int cnt = 0;', 'ptr[myid]'],
    annotations: [
      { line: 1, text: 'ptr 是全局变量（1 个实例），被主线程、线程 0、线程 1 共同引用 → 【共享】！' },
      { line: 4, text: 'i 是 main 的局部变量（仅 1 个实例 i.m），且第 12 行采用按值传递 (void *)i 而非传地址 &i，只有主线程引用了 i.m → 【不共享】！' },
      { line: 10, text: '🔥 最容易错的考点！msgs 虽然是主线程栈上的局部变量（1 个实例 msgs.m），但对等线程通过 ptr[myid] 间接读写了主线程的栈，被 3 个线程引用 → 【msgs 是共享变量】！' },
      { line: 17, text: 'myid 在线程 0 栈上有 myid.p0，在线程 1 栈上有 myid.p1，每个实例仅被所属线程自己引用 → 【不共享】！' },
      { line: 18, text: 'static 局部静态变量存储在全局 .data/.bss 区，全进程仅 1 个实例，被线程 0 和线程 1 共同读写 ++cnt → 【共享】（且未加锁存在竞争）！' }
    ],
    questions: [
      {
        q: '在 sharing.c 中，ptr、cnt、msgs、i、myid 这 5 个变量，哪些是共享的？哪些不是？',
        a: '共享的：ptr、cnt、msgs（虽然 msgs 在主线程栈上，但对等线程通过 ptr 间接引用了它！）。不共享的：i（仅主线程引用，按值传入）和 myid（各对等线程栈上实例互不交叉引用）。'
      },
      {
        q: '如果把第 13 行的 Pthread_exit(NULL) 改成 exit(0)，会发生什么？',
        a: 'exit(0) 会直接终止整个进程，可能导致两个对等线程还没来得及 printf 就被强行杀死；而 Pthread_exit(NULL) 只结束主线程，等待所有对等线程运行完毕后进程才终止。'
      }
    ]
  },
  {
    id: 'code-sbuf-prodcons',
    chapter: 'ch12',
    chapterLabel: '第 12 章 · 14. 同步：进阶',
    title: 'sbuf.c：生产者-消费者（P 操作顺序绝对不能换！）',
    source: '14. 同步：进阶.pdf Slides 7–11',
    hot: true,
    summary: '老师唯一特别点名强调的同步代码考点：记住三个信号量初值，更要彻底理解为何必须“先申请计数信号量，再申请互斥锁”！',
    code: [
      'void sbuf_init(sbuf_t *sp, int n) {',
      '    sp->buf = Calloc(n, sizeof(int));',
      '    sp->n = n;',
      '    sp->front = sp->rear = 0;',
      '    Sem_init(&sp->mutex, 0, 1);   /* 二进制互斥锁，初值 1 */',
      '    Sem_init(&sp->slots, 0, n);   /* 可用空槽位计数信号量，初值 n */',
      '    Sem_init(&sp->items, 0, 0);   /* 已存物品计数信号量，初值 0 */',
      '}',
      '',
      'void sbuf_insert(sbuf_t *sp, int item) {',
      '    Sem_wait(&sp->slots);         /* 🔥 必须先 P(slots) 申请空位! */',
      '    Sem_wait(&sp->mutex);         /* 🔥 再 P(mutex) 锁缓冲区! */',
      '    sp->buf[(++sp->rear) % (sp->n)] = item;',
      '    Sem_post(&sp->mutex);         /* V(mutex) 解锁 */',
      '    Sem_post(&sp->items);         /* V(items) 通知有新物品 */',
      '}',
      '',
      'int sbuf_remove(sbuf_t *sp) {',
      '    int item;',
      '    Sem_wait(&sp->items);         /* 🔥 必须先 P(items) 申请物品! */',
      '    Sem_wait(&sp->mutex);         /* 🔥 再 P(mutex) 锁缓冲区! */',
      '    item = sp->buf[(++sp->front) % (sp->n)];',
      '    Sem_post(&sp->mutex);         /* V(mutex) 解锁 */',
      '    Sem_post(&sp->slots);         /* V(slots) 通知有新空位 */',
      '    return item;',
      '}'
    ],
    clozes: ['Sem_init(&sp->mutex, 0, 1)', 'Sem_init(&sp->slots, 0, n)', 'Sem_init(&sp->items, 0, 0)', 'Sem_wait(&sp->slots)', 'Sem_wait(&sp->mutex)', 'Sem_post(&sp->items)', 'Sem_wait(&sp->items)', 'Sem_post(&sp->slots)'],
    annotations: [
      { line: 5, text: 'Sem_init(sem, pshared=0, value)：第 2 参数 0 表示同进程线程间共享。mutex 初值 1，slots 初值 n，items 初值 0。' },
      { line: 11, text: '🔥 铁律：先 P(计数信号量)，再 P(互斥锁)！sem_wait 就是 P 操作！' },
      { line: 12, text: '⚠️ 思考：如果把第 11、12 行交换，当缓冲区已满（slots=0）时，生产者先拿到 mutex 锁住了缓冲区，再在 P(slots) 休眠；此时消费者想取出元素来释放 slot，却在 P(mutex) 被卡死——永久死锁！' },
      { line: 14, text: '两个 V 操作（Sem_post）顺序交换不会导致死锁，但先解锁 mutex 再 V(items) 可以减少临界区持有时间、减少不必要的线程切换。' },
      { line: 20, text: '消费者对称：先等待 items>0，再加锁读取循环队列，解锁后再释放一个 slot。' }
    ],
    questions: [
      {
        q: '若将 sbuf_remove 中的 Sem_wait(&sp->items) 和 Sem_wait(&sp->mutex) 交换顺序，什么时候会发生死锁？',
        a: '当缓冲区为空（items == 0）时！消费者先拿到 mutex 并锁住缓冲区，再执行 P(items) 阻塞；随后生产者想插入数据触发 V(items)，但在 P(mutex) 处被消费者持有的锁阻塞，双方循环等待形成死锁！'
      },
      {
        q: '如果把两个 Sem_post（V 操作）交换顺序，会导致死锁吗？',
        a: '不会导致死锁（因为 V 操作永不阻塞），只是略微延长互斥锁持有时间、降低一点并发效率。'
      }
    ]
  },
  {
    id: 'code-rw-prethread',
    chapter: 'ch12',
    chapterLabel: '第 12 章 · 读者-写者 & 预线程化',
    title: 'rw1.c（读者优先）& echoservert_pre.c（预线程化）',
    source: '14. 同步：进阶.pdf Slides 14, 16–19',
    hot: true,
    summary: '理解读者-写者模型中 readcnt + mutex + w 的精妙配合，以及预线程化如何用 sbuf + Pthread_once 构建高性能并发服务器。',
    code: [
      '/* 1. 读者优先（rw1.c） */',
      'int readcnt = 0;          /* 当前正在读的读者数 */',
      'sem_t mutex, w;           /* 均初始化为 1 */',
      'void reader(void) {',
      '    while (1) {',
      '        Sem_wait(&mutex);',
      '        readcnt++;',
      '        if (readcnt == 1) /* 第一个进来的读者：关门挡住写者 */',
      '            Sem_wait(&w);',
      '        Sem_post(&mutex);',
      '        /* ---- Reading happens (多读者可并发!) ---- */',
      '        Sem_wait(&mutex);',
      '        readcnt--;',
      '        if (readcnt == 0) /* 最后一个离开的读者：开门放行写者 */',
      '            Sem_post(&w);',
      '        Sem_post(&mutex);',
      '    }',
      '}',
      'void writer(void) {',
      '    while (1) { Sem_wait(&w); /* Writing */ Sem_post(&w); }',
      '}',
      '',
      '/* 2. 预线程化（echoservert_pre.c + echo_cnt.c） */',
      'sbuf_init(&sbuf, SBUFSIZE);',
      'for (i = 0; i < NTHREADS; i++)',
      '    Pthread_create(&tid, NULL, worker_thread, NULL); /* 预先建好线程池 */',
      'while (1) {',
      '    connfd = Accept(listenfd, (SA *)&clientaddr, &clientlen);',
      '    sbuf_insert(&sbuf, connfd);  /* 主线程 = 生产者 */',
      '}',
      '/* echo_cnt 内：static pthread_once_t once = PTHREAD_ONCE_INIT; */',
      '/* Pthread_once(&once, init_echo_cnt); 保证多线程下仅初始化一次! */'
    ],
    clozes: ['readcnt == 1', 'Sem_wait(&w)', 'readcnt == 0', 'Sem_post(&w)', 'sbuf_insert(&sbuf, connfd)', 'Pthread_once(&once, init_echo_cnt)'],
    annotations: [
      { line: 6, text: 'mutex 仅用于保护共享计数器 readcnt，不能包住整个 Reading 过程（否则读者之间也互斥了！）。' },
      { line: 8, text: '只有第 1 个读者（readcnt 从 0 变 1）调用 Sem_wait(&w) 抢占写锁；后续读者只需 readcnt++ 即可直接并发读！' },
      { line: 14, text: '只有最后 1 个读者离开（readcnt 归 0）才调用 Sem_post(&w) 允许写者进入。若读者源源不断，写者会无限等待（饥饿）。' },
      { line: 26, text: '预线程化把“来一个请求创建一个线程”改为启动时预先建好 NTHREADS 个工作者线程，减少高频创建/销毁开销。' },
      { line: 32, text: 'Pthread_once 保证即使多个工作者线程并发首次进入 echo_cnt，init_echo_cnt（初始化 byte_cnt 与 mutex）也只会精确执行 1 次！' }
    ],
    questions: [
      {
        q: '在 rw1.c 中，为什么需要 mutex 和 w 两个信号量？只用一个 w 行不行？',
        a: '不行！w 控制“读写互斥与写写互斥”，允许多个读者并发；但多个读者同时修改共享变量 readcnt 会产生竞争，因此需要额外的 mutex 专门保护 readcnt 的自增、判断与自减。'
      },
      {
        q: '预线程化服务器中，谁是生产者？谁是消费者？共享缓冲区里存的是什么？',
        a: '主线程是生产者（调用 Accept 后执行 sbuf_insert），预先创建的工作者线程池是消费者（循环调用 sbuf_remove），缓冲区中存放的是已连接套接字描述符 connfd。'
      }
    ]
  },
  {
    id: 'code-threadsafe-race',
    chapter: 'ch12',
    chapterLabel: '第 12 章 · 线程安全与竞争',
    title: '线程安全四类判定（rand / ctime_ts）与 race.c 消除竞争',
    source: '14. 同步：进阶.pdf Slides 22–24, 28, 32',
    hot: true,
    summary: '老师重点要求：给定一个函数，必须能准确判断它是不是线程安全、属于哪一类线程不安全以及如何修复！',
    code: [
      '/* 1. 类型 2 线程不安全：多次调用间依赖静态状态 next */',
      'static unsigned int next = 1;',
      'int rand(void) {',
      '    next = next * 1103515245 + 12345;',
      '    return (unsigned int)(next / 65536) % 32768;',
      '}',
      '/* ✅ 唯一修复方式：改为可重入函数 rand_r（消除静态状态） */',
      'int rand_r(unsigned int *nextp) {',
      '    *nextp = *nextp * 1103515245 + 12345;',
      '    return (unsigned int)(*nextp / 65536) % 32768;',
      '}',
      '',
      '/* 2. 类型 3 修复方式（加锁并复制 lock-and-copy） */',
      'char *ctime_ts(const time_t *timep, char *privatep) {',
      '    char *sharedp;',
      '    P(&mutex);',
      '    sharedp = ctime(timep);    /* ctime 返回指向静态缓冲区的指针! */',
      '    strcpy(privatep, sharedp); /* 趁锁未放赶紧拷到调用者私有缓冲区 */',
      '    V(&mutex);',
      '    return privatep;',
      '}',
      '',
      '/* 3. race.c 竞争条件 vs Malloc 消除竞争 */',
      '/* ❌ 有竞争：for(i=0; i<N; i++) Pthread_create(&tid[i], NULL, thread, &i); */',
      '/* ✅ 无竞争：*/',
      'for (i = 0; i < N; i++) {',
      '    ptr = Malloc(sizeof(int));',
      '    *ptr = i;',
      '    Pthread_create(&tid[i], NULL, thread, ptr);',
      '}'
    ],
    clozes: ['static unsigned int next = 1;', 'int rand_r(unsigned int *nextp)', 'P(&mutex);', 'strcpy(privatep, sharedp);', 'ptr = Malloc(sizeof(int));'],
    annotations: [
      { line: 2, text: '类型 2 不安全：即使给 rand 加锁，多线程交替调用也无法为单个线程保证可重复的伪随机序列，唯一修复方法是改为可重入版 rand_r！' },
      { line: 8, text: 'rand_r 不访问任何全局变量/静态变量，只操作调用者传入的 *nextp，既是可重入函数，也必然是线程安全函数！' },
      { line: 17, text: 'ctime、asctime、localtime、gethostbyname、inet_ntoa 均返回指向静态内存区的指针（类型 3 不安全），一线程的调用结果会被另一线程覆盖。' },
      { line: 18, text: '加锁并复制（lock-and-copy）：先 P(mutex) 调 ctime，立刻拷贝到调用者提供的 privatep 再 V(mutex)，无需修改原 ctime 函数。' },
      { line: 24, text: 'race.c 传 &i 时，主线程 i++ 与子线程 myid = *((int*)vargp) 竞争，可能多个线程读到相同的 i（甚至读到 N）！用 Malloc 为每个线程分配独立堆块、子线程取出后 Free 即可彻底消除竞争。' }
    ],
    questions: [
      {
        q: '下列函数：int f(int *p) { int a = *p; return a + 1; }（每次调用各线程传各自的局部变量地址）是否线程安全？是否可重入？',
        a: '既是可重入的，也是线程安全的！因为函数内部没有访问任何全局或静态共享变量，仅操作形参指向的独立数据。'
      },
      {
        q: '为什么说“可重入函数一定是线程安全的，但线程安全函数不一定是可重入的”？',
        a: '可重入函数不访问任何共享变量，天然多线程安全且无需加锁；而用互斥锁保护全局变量的线程安全函数（如 ctime_ts 或 goodcnt）依然访问了共享数据，属于线程安全但不可重入（显式可重入定义下）。'
      }
    ]
  },
  {
    id: 'code-syscall-fault',
    chapter: 'ch8',
    chapterLabel: '第 8 章 · 02. 异常',
    title: '__open 系统调用汇编 & 缺页 vs 段错误对比',
    source: '02. 异常.pdf Slides 12–14',
    hot: false,
    summary: '理解陷阱异常（syscall）如何完成用户态到内核态切换，以及同样触发缺页故障时合法访问与越界访问的不同结局。',
    code: [
      '/* 1. x86-64 Linux 系统调用 open() 底层汇编 */',
      '00000000000e5d70 <__open>:',
      '    e5d79: mov  $0x2, %eax                  # open 系统调用号 = 2',
      '    e5d7e: syscall                          # 陷阱异常：陷入内核态',
      '    e5d80: cmp  $0xfffffffffffff001, %rax   # 返回值在 %rax，负数对应 -errno',
      '    e5dfa: retq                             # 处理完毕返回下一条指令 cmp',
      '',
      '/* 2. 合法缺页故障（可恢复 → 重新执行 movl） */',
      'int a[1000];',
      'main() { a[500] = 13; }   /* 若该页尚在磁盘：调入内存，返回重执行 movl */',
      '',
      '/* 3. 非法内存引用（不可恢复 → SIGSEGV 段错误终止） */',
      'int a[1000];',
      'main() { a[5000] = 13; }  /* 越界无效地址：内核发 SIGSEGV，进程终止 */'
    ],
    clozes: ['mov  $0x2, %eax', 'syscall', '%rax', 'a[500] = 13;', 'a[5000] = 13;'],
    annotations: [
      { line: 3, text: 'x86-64 Linux 系统调用约定：%rax 存系统调用号（0=read, 1=write, 2=open, 3=close, 57=fork, 59=execve, 60=_exit, 62=kill）。' },
      { line: 4, text: 'syscall 是一条有意触发的同步陷阱异常，实现用户态 → 内核态提权，完成后返回到下一条指令 e5d80 (cmp)。' },
      { line: 10, text: 'a[500] 属于合法虚拟地址但尚未调入主存：触发缺页故障，调页更新 PTE 后返回【重新执行】该条 movl 指令！' },
      { line: 14, text: 'a[5000] 落在任何合法 vm_area_struct 之外：缺页处理程序判定地址非法，向进程发送 SIGSEGV，打印 Segmentation fault 并终止。' }
    ],
    questions: [
      {
        q: '同样是执行 movl 写入数组触发缺页故障，为什么 a[500]=13 会返回重新执行，而 a[5000]=13 会直接终止？',
        a: '因为故障（Fault）是否恢复取决于错误是否可修复：a[500] 位于合法虚拟内存区域（vm_area_struct）内，调页即可修复并重执行当前指令；a[5000] 是非法虚拟地址，无法修复，内核发送 SIGSEGV 终止进程。'
      }
    ]
  },
  {
    id: 'code-deadlock-order',
    chapter: 'ch12',
    chapterLabel: '第 12 章 · 死锁与避免',
    title: '交叉加锁死锁 vs 按相同顺序加锁避免死锁',
    source: '14. 同步：进阶.pdf Slides 34–37',
    hot: false,
    summary: '直观对照两线程获取两把互斥锁 mutex[0]、mutex[1] 时“反序加锁产生死锁区”与“同序加锁消除死锁区”的差异。',
    code: [
      '/* ❌ 存在死锁风险：线程0先锁0再锁1，线程1先锁1再锁0 */',
      'void *count_deadlock(void *vargp) {',
      '    int id = (int)(long)vargp;',
      '    for (int i = 0; i < NITERS; i++) {',
      '        P(&mutex[id]);       /* T0: P(s0) | T1: P(s1) */',
      '        P(&mutex[1 - id]);   /* T0: P(s1) | T1: P(s0) -> 循环等待! */',
      '        cnt++;',
      '        V(&mutex[id]);',
      '        V(&mutex[1 - id]);',
      '    }',
      '}',
      '',
      '/* ✅ 避免死锁：所有线程严格按相同顺序加锁（先 0 后 1） */',
      'void *count_safe(void *vargp) {',
      '    int id = (int)(long)vargp;',
      '    for (int i = 0; i < NITERS; i++) {',
      '        P(&mutex[0]);        /* 双方均先锁 mutex[0] */',
      '        P(&mutex[1]);        /* 再锁 mutex[1] */',
      '        cnt++;',
      '        V(&mutex[id]);       /* 释放锁的顺序不影响死锁避免 */',
      '        V(&mutex[1 - id]);',
      '    }',
      '}'
    ],
    clozes: ['P(&mutex[id]);', 'P(&mutex[1 - id]);', 'P(&mutex[0]);', 'P(&mutex[1]);'],
    annotations: [
      { line: 5, text: 'T0 持有 s0，T1 持有 s1，此时进入进度图中的“死锁区”——此后无论怎么调度，轨迹最终都会撞在死锁状态点上永久阻塞！' },
      { line: 17, text: '互斥锁加锁顺序规则：如果对所有互斥锁给定全局偏序，所有线程按相同顺序申请锁，则程序无死锁（可在「Lab 4 进度图」直观查看！）。' },
      { line: 20, text: '小细节：只要加锁顺序一致，释放（V 操作）的顺序无关紧要。' }
    ],
    questions: [
      {
        q: '存在死锁隐患的程序（count_deadlock）每次运行都一定会发生死锁吗？',
        a: '不一定！死锁通常是非确定性的（取决于调度轨迹是否进入死锁区）：如果 T0 先顺利拿到 s0 和 s1 再释放，轨迹就幸运地绕过了死锁区。'
      }
    ]
  }
];
