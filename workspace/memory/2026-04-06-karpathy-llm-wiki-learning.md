# Karpathy LLM Wiki 模式学习与应用

**来源**：https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f  
**发布时间**：2026-04-04  
**学习时间**：2026-04-06 14:29

---

## 一、核心思想

### 传统 RAG vs LLM Wiki

```
传统 RAG：
用户提问 → 检索原始文档 → 拼接片段 → 生成答案
          （每次重新发现知识，无积累）

LLM Wiki：
用户提问 → 检索 wiki（已整合） → 生成答案
          ↑
添加新源 → LLM 阅读 → 提取关键信息 → 整合到 wiki
          （知识编译一次，持续保持最新）⭐
```

**核心差异**：
- **传统 RAG**：每次查询重新从原始文档检索，无积累
- **LLM Wiki**：LLM 持续构建和维护**持久化的 wiki**，知识是**复利的**

### Wiki 的价值

```
Wiki = 持久化、复利的知识资产

✅ 交叉引用已经建立
✅ 矛盾已经标注
✅ 综合已经反映所有阅读过的内容
✅ 每添加一个源、问一个问题，wiki 都变得更丰富
```

**关键洞察**：
> "维护知识库的繁琐部分不是阅读或思考，而是**记账**（bookkeeping）——更新交叉引用、保持摘要最新、标注新旧数据矛盾、维护跨数十页的一致性。  
> **人类放弃 wiki 是因为维护负担增长快于价值。**  
> **LLM 不会厌倦，不会忘记更新交叉引用，一次可以触及 15 个文件。**  
> Wiki 保持维护，因为维护成本接近零。"

---

## 二、三层架构

```
┌─────────────────────────────────────────────────────────────────┐
│                   LLM Wiki 三层架构                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Layer 1: Raw Sources（原始资源）                               │
│  ├─ 你策划的源文档集合                                           │
│  ├─ 文章、论文、图片、数据文件                                   │
│  ├─ 不可变：LLM 读取但不修改                                     │
│  └─ 这是你的事实来源（source of truth）                          │
│                                                                 │
│  Layer 2: The Wiki（Wiki）                                      │
│  ├─ LLM 生成的 markdown 文件目录                                │
│  ├─ 摘要、实体页面、概念页面、对比、概览、综合                    │
│  ├─ LLM 完全拥有这一层                                           │
│  │   ├─ 创建页面                                                 │
│  │   ├─ 新源到达时更新                                           │
│  │   ├─ 维护交叉引用                                             │
│  │   └─ 保持一致性                                               │
│  └─ 你阅读；LLM 写入                                             │
│                                                                 │
│  Layer 3: The Schema（模式）                                    │
│  ├─ 一个文档（如 CLAUDE.md 或 AGENTS.md）                       │
│  ├─ 告诉 LLM：                                                  │
│  │   ├─ wiki 如何结构化                                          │
│  │   ├─ 约定是什么                                               │
│  │   ├─ 摄取源、回答问题、维护 wiki 的工作流程                   │
│  └─ 关键配置文件，让 LLM 成为有纪律的 wiki 维护者                │
│     而不是通用聊天机器人                                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 三、三大操作

### 3.1 Ingest（摄取）

**流程**：

```
你 → 添加新源到 raw collection
   → 告诉 LLM 处理它
   → LLM：
      ├─ 阅读源
      ├─ 与你讨论关键要点
      ├─ 在 wiki 中写摘要页
      ├─ 更新索引
      ├─ 更新相关实体和概念页面（跨 wiki）
      └─ 追加条目到 log.md

一个源可能触及 10-15 个 wiki 页面 ⭐
```

**两种模式**：
1. **逐个摄取 + 深度参与**（Karpathy 推荐）
   - 阅读摘要
   - 检查更新
   - 指导 LLM 强调什么

2. **批量摄取 + 较少监督**
   - 一次性处理多个源
   - 更自动化

### 3.2 Query（查询）

**流程**：

```
你 → 提问
   → LLM：
      ├─ 搜索相关页面
      ├─ 阅读它们
      └─ 综合答案（带引用）

答案形式：
├─ markdown 页面
├─ 对比表
├─ 幻灯片（Marp）
├─ 图表（matplotlib）
└─ canvas

关键洞察：
好的答案可以存回 wiki 作为新页面 ⭐
├─ 你要求的对比
├─ 分析
└─ 你发现的连接
这些是有价值的，不应消失在聊天历史中
```

### 3.3 Lint（检查）

**定期健康检查 wiki**：

```
LLM 检查：
├─ 页面间的矛盾
├─ 过期声明（新源已取代）
├─ 孤立页面（无入站链接）
├─ 重要概念被提及但缺少自己的页面
├─ 缺失的交叉引用
└─ 可用 web 搜索填补的数据缺口

LLM 擅长建议新问题调查和新源寻找
这保持 wiki 随增长而健康
```

---

## 四、索引和日志

### 4.1 index.md（内容导向）

**目的**：wiki 中所有内容的目录

```
# index.md

## Entities（实体）
- [[Alice]] - 软件工程师，Google，北京
- [[Bob]] - 产品经理，Meta，旧金山

## Concepts（概念）
- [[机器学习]] - 机器学习基础概念
- [[项目管理]] - 项目管理最佳实践

## Sources（源）
- [[Article: LLM Wiki Pattern]] - Karpathy, 2026-04-04
- [[Paper: Attention Is All You Need]] - Vaswani et al., 2017

## Comparisons（对比）
- [[Claude vs GPT-4]] - 模型能力对比

## Synthesis（综合）
- [[知识管理系统演进]] - 从 Zettelkasten 到 LLM Wiki
```

**更新频率**：每次 ingest 时更新

**用途**：LLM 回答查询时先读 index 找相关页面，然后深入

**规模**：适用于中等规模（~100 源，~数百页），避免需要基于嵌入的 RAG 基础设施

### 4.2 log.md（按时间顺序）

**目的**：按时间记录发生了什么

```
# log.md

## [2026-04-04] ingest | Article: LLM Wiki Pattern
- 添加源：Karpathy 的 LLM Wiki gist
- 创建页面：[[LLM Wiki Pattern]]
- 更新页面：[[知识管理]], [[RAG vs Wiki]]
- 关键要点：持久化 wiki vs 传统 RAG

## [2026-04-03] query | Claude vs GPT-4
- 创建页面：[[Claude vs GPT-4]]
- 对比维度：推理能力、代码生成、多模态
- 结论：Claude 长上下文，GPT-4 通用性

## [2026-04-02] lint
- 发现矛盾：[[知识管理]] vs [[PKM]] 定义冲突
- 发现孤立页面：[[Zettelkasten]] 无入站链接
- 建议：添加新源比较 Zettelkasten 和 LLM Wiki
```

**用途**：
- 可用 unix 工具解析：`grep "^## \[*\] ingest" log.md | tail -10`
- 快速了解最近活动
- 追溯知识来源

---

## 五、规模扩展

### 中等规模（<1000 页）

**策略**：index.md + grep

```bash
# 查找最近摄取的源
grep "^## \[*\] ingest" log.md | tail -10

# 搜索特定关键词
grep -r "LLM Wiki" wiki/

# LLM 先读 index.md，然后深入相关页面
```

### 大规模（>1000 页）

**策略**：专用搜索工具

**推荐工具**：**Kagi Sidekick**
- 本地 markdown 搜索引擎
- 混合 BM25/向量搜索 + LLM 重排序
- 全设备端运行
- 有 CLI（LLM 可以 shell 调用）
- 有 MCP 服务器（LLM 可以作为原生工具使用）

**替代方案**：LLM 帮你 vibe-code 一个简单的搜索脚本

---

## 六、工具推荐

### 6.1 Obsidian（推荐）

**为什么是 Obsidian**：
- 本地 markdown 文件
- 强大的链接系统 `[[]]`
- 图视图（graph view）
- 插件生态（Marp、Dataview）
- LLM 编辑，你在 Obsidian 浏览结果

**Karpathy 的工作流**：
- 左侧：LLM agent
- 右侧：Obsidian
- LLM 根据对话编辑
- 实时在 Obsidian 中浏览结果

### 6.2 Obsidian Web Clipper

**功能**：浏览器扩展，将 web 文章转换为 markdown

**用途**：快速获取源到 raw collection

### 6.3 下载图片到本地

**设置**：
1. Obsidian Settings → Files and links → Attachment folder path → `raw/assets/`
2. Settings → Hotkeys → 搜索 "Download"
3. 绑定 "Download attachments for current file" 到快捷键（如 Ctrl+Shift+D）

**流程**：
1. Clip 文章
2. 按快捷键
3. 所有图片下载到本地磁盘

**优势**：
- LLM 可以直接查看和引用图片
- 不依赖可能失效的 URL

**注意**：
- LLM 不能在一次传递中原生读取带内联图片的 markdown
- 变通方法：LLM 先读文本，然后单独查看部分或所有引用的图片

### 6.4 Obsidian Graph View

**用途**：查看 wiki 的形状
- 什么连接到什么
- 哪些页面是枢纽
- 哪些是孤立页面

### 6.5 Marp

**功能**：基于 markdown 的幻灯片格式

**用途**：从 wiki 内容直接生成演示文稿

**Obsidian 插件**：有

### 6.6 Dataview

**功能**：对页面 frontmatter 运行查询

**用途**：
- 如果 LLM 在 wiki 页面添加 YAML frontmatter（tags、dates、source counts）
- Dataview 可以生成动态表和列表

### 6.7 Git

**用途**：
- Wiki 只是 markdown 文件的 git 仓库
- 免费获得版本历史、分支、协作

---

## 七、应用场景

### 7.1 个人（Personal）

**内容**：
- 追踪自己的目标、健康、心理、自我提升
- 归档日记条目、文章、播客笔记
- 随时间建立自己的结构化图像

### 7.2 研究（Research）

**内容**：
- 在数周或数月内深入某个主题
- 阅读论文、文章、报告
- 增量构建带有演化论文的全面 wiki

### 7.3 阅读书籍（Reading a Book）

**内容**：
- 逐章归档
- 构建角色、主题、情节线程页面
- 连接它们
- 最终得到丰富的伴侣 wiki

**类比**：
- 想想 fan wikis（如 http://lotr-wiki.net）
- 数千个相互链接的页面覆盖角色、地点、事件、语言
- 由社区志愿者多年构建
- 你可以在阅读时个人构建类似的东西
- LLM 做所有交叉引用和维护

### 7.4 商业/团队（Business/Team）

**内容**：
- 由 LLM 维护的内部 wiki
- 由 Slack threads、会议转录、项目文档、客户电话提供
- 可能有人在循环中审查更新
- Wiki 保持最新，因为 LLM 做团队没人想做的维护

### 7.5 其他场景

- 竞争分析
- 尽职调查
- 旅行规划
- 课程笔记
- 爱好深度探索
- 任何随时间积累知识并希望组织而非分散的场景

---

## 八、Voice-First 扩展（评论区精华）

**用户案例**（评论区 2026-04-05）：

### 8.1 Voice-First Capture

**问题**：大多数知识系统在捕获失败，而非综合

**解决方案**：
- 散步时录制语音备忘录到 Telegram
- Whisper 转录
- LLM 分类器标记和路由
- Synthesizer 更新相互链接的 KB 节点
- 无需笔记本电脑
- 70+ 语音备忘录编译成 100 KB 节点和几篇发布的博客文章

### 8.2 Two Wiki Layers

**KB（机器管理参考）**：
- 概念、人、项目

**Drafts（写作工作区）**：
- Intent classifier 检测：
  - 开发博客文章 vs 规划项目 vs 记录任务
  - 路由条目到正确的草稿
- 多天的同一主题语音备忘录被合并
- 系统不仅积累，还生产

### 8.3 No Content Invention ⭐

**最难约束，最重要**：
- LLM 必须是编辑，不是作者
- 每句话必须追溯到用户实际说的内容
- 缺口得到 `[TODO: ...]` 标记，不是幻觉填充
- 没有这个，你会得到充满看似合理但从未想过的内容的 wiki
- Dostoevsky 口述给他的妻子作为速记员；LLM 是我的速记员，不是我的代笔

### 8.4 Cross-Links Are Mechanical

**方法**：
- 标题在正文中提及
- Slug 模式匹配
- 日志共现

**优势**：
- 避免幻觉连接
- 使知识图谱可信

**示例**：
- 169 节点，195 链接（帖子、概念、源语音备忘录之间）

### 8.5 Provenance

**功能**：
- 从发布的博客文章追溯到引发它的语音备忘录的完整可追溯性
- 每篇博客文章链接到其 /signals 子页面
  - 可以听原始音频
  - 阅读原始转录
- Zettelkasten 有带交叉引用的编号卡片；这个系统有带机器追踪谱系的编号语音备忘录

---

## 九、为什么这有效

### 9.1 维护成本接近零

**人类放弃 wiki 的原因**：
- 维护负担增长快于价值
- 更新交叉引用
- 保持摘要最新
- 标注新旧数据矛盾
- 维护跨数十页的一致性

**LLM 的优势**：
- 不会厌倦
- 不会忘记更新交叉引用
- 一次可以触及 15 个文件
- Wiki 保持维护，因为维护成本接近零

### 9.2 人的工作 vs LLM 的工作

**人的工作**：
- 策划源
- 指导分析
- 问好问题
- 思考这一切意味着什么

**LLM 的工作**：
- 其他一切
- 总结
- 交叉引用
- 归档
- 记账

### 9.3 与 Memex 的关系

**Vannevar Bush 的 Memex（1945）**：
- 个人、策划的知识存储
- 文档间的关联轨迹
- Bush 的愿景比 web 更接近这个：
  - 私有
  - 主动策划
  - 文档间的连接与文档本身一样有价值
- 他无法解决的部分：谁做维护
- LLM 处理那个

---

## 十、如何开始

### 10.1 创建项目结构

```bash
mkdir -p my-wiki/{raw,wiki,assets}
cd my-wiki

# 初始化 git
git init

# 创建 schema
touch CLAUDE.md  # 或 AGENTS.md

# 创建索引和日志
touch wiki/index.md
touch wiki/log.md
```

### 10.2 编写 Schema（CLAUDE.md）

```markdown
# My Wiki Schema

## 目录结构
- raw/：原始源（不可变）
- wiki/：LLM 生成的 wiki
- assets/：图片等资源

## Wiki 结构
- index.md：目录（按类别组织）
- log.md：按时间记录活动
- entities/：实体页面
- concepts/：概念页面
- sources/：源摘要
- comparisons/：对比
- synthesis/：综合

## Ingest 流程
1. 读取源
2. 与我讨论关键要点
3. 写摘要页到 wiki/sources/
4. 更新 index.md
5. 更新相关实体/概念页面
6. 追加条目到 log.md

## Query 流程
1. 读取 index.md
2. 找相关页面
3. 深入阅读
4. 综合答案（带引用）
5. 如果答案有价值，存回 wiki

## Lint 流程
1. 检查矛盾
2. 检查过期声明
3. 检查孤立页面
4. 检查缺失的交叉引用
5. 建议新问题和源
```

### 10.3 第一个 Ingest

```markdown
# 与 LLM 对话

你：请处理这个文章：[粘贴文章链接或内容]

LLM：
1. 阅读...
2. 关键要点：
   - ...
   - ...
3. 创建页面：wiki/sources/article-name.md
4. 更新页面：
   - wiki/concepts/xxx.md
   - wiki/entities/yyy.md
5. 更新 index.md
6. 追加 log.md

你：（在 Obsidian 中查看结果）
```

### 10.4 第一个 Query

```markdown
你：[概念A] 和 [概念B] 有什么区别？

LLM：
1. 读取 index.md
2. 找到相关页面：
   - wiki/concepts/[概念A].md
   - wiki/concepts/[概念B].md
3. 综合答案：
   ...
4. 建议：这个对比很有价值，存回 wiki/comparisons/？

你：好的

LLM：创建 wiki/comparisons/[概念A]-vs-[概念B].md
```

---

## 十一、与多模态记忆系统的整合

### 11.1 映射关系

```
Karpathy LLM Wiki  →  用户的系统架构
────────────────────────────────────────
Raw Sources        →  模块6.3 记忆Infra（原始数据）
The Wiki           →  模块6.2 记忆Runtime（处理后记忆）
The Schema         →  模块6.1 记忆API（规则和流程）

Ingest             →  记忆存入/更新
Query              →  记忆召回/组装
Lint               →  记忆压缩/演化
```

### 11.2 核心融合

**Karpathy 的核心思想** + **用户架构图的六维度模型**：

```
Raw Sources
 ├─ 文本（文章、论文）
 ├─ 语音（Whisper 转录 + Emotion2Vec 标注）
 ├─ 图像（CLIP 描述 + OCR）
 ├─ 视频（字幕 + 关键帧）
 └─ 文件（PDF、Word）

   ↓ Ingest（模块6.2）

Wiki（六维度数据对象）
 ├─ 身份与关系
 ├─ 家庭结构
 ├─ 事实与偏好
 ├─ 空间与环境
 ├─ 群体互动模式
 └─ 事件与任务

   ↓ Query/Lint

记忆闭环
 ├─ 记忆支撑决策
 ├─ 决策执行
 ├─ 结果存入记忆
 └─ 记忆演化
```

### 11.3 实施建议

**阶段一（2周）**：
- 创建 wiki 目录结构（raw/wiki/schema）
- 实现 ingest 流程（单源处理）
- 创建 index.md 和 log.md

**阶段二（3周）**：
- 实现 query 流程（检索 + 综合）
- 集成 Emotion2Vec（语音情感标注）
- 集成 CLIP（图像描述）

**阶段三（2周）**：
- 实现 lint 流程（健康检查）
- 实现记忆演化（时间精确化、冲突解决）
- 三大闭环集成

**阶段四（1周）**：
- Obsidian 集成
- Kagi Sidekick 搜索
- 生产部署

---

## 十二、关键 Takeaways

### 12.1 核心思想

1. **Wiki 是持久化、复利的知识资产** ⭐
   - 不是每次重新发现知识
   - 知识编译一次，持续保持最新

2. **LLM 做记账，人做思考**
   - LLM：总结、交叉引用、归档、记账
   - 人：策划源、指导分析、问好问题

3. **维护成本接近零**
   - LLM 不会厌倦
   - 一次触及 15 个文件
   - Wiki 保持维护

### 12.2 三层架构

1. **Raw Sources**：不可变的原始数据
2. **The Wiki**：LLM 生成的结构化知识
3. **The Schema**：配置 LLM 行为的规则

### 12.3 三大操作

1. **Ingest**：处理新源，更新 wiki（1 源 → 10-15 页面）
2. **Query**：查询 wiki，综合答案（好答案存回 wiki）
3. **Lint**：健康检查 wiki（矛盾、过期、孤立）

### 12.4 工具栈

- **Obsidian**：浏览和编辑 wiki
- **Obsidian Web Clipper**：快速捕获 web 文章
- **Marp**：从 wiki 生成幻灯片
- **Dataview**：动态查询 frontmatter
- **Git**：版本控制和协作
- **Kagi Sidekick**：大规模搜索（>1000 页）

### 12.5 Voice-First 扩展

- **Capture**：语音备忘录 → Whisper 转录
- **Two Layers**：KB（参考）+ Drafts（写作）
- **No Invention**：LLM 是编辑，不是作者
- **Provenance**：完整可追溯性

---

## 十三、下一步行动

### 选项 A：立即开始构建（推荐）

1. 创建项目目录结构
2. 编写 CLAUDE.md（schema）
3. 第一个 ingest（这篇文章）
4. 在 Obsidian 中浏览结果

### 选项 B：先做技术调研

1. 评估 Obsidian 插件
2. 测试 Whisper 转录
3. 评估 Kagi Sidekick
4. 设计 voice-first 工作流

### 选项 C：与记忆系统集成

1. 将 LLM Wiki 映射到六维度模型
2. 实现 ingest → 记忆存入
3. 实现 query → 记忆召回
4. 实现 lint → 记忆演化

---

**学习完成时间**：2026-04-06 14:45  
**下一步**：选择实施路径，开始构建个人知识管理库
