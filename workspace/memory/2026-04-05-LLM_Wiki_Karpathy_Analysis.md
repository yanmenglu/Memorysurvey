# LLM Wiki - Karpathy 的知识管理新模式

> **来源**：Andrej Karpathy - https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f  
> **时间**：2026-04-05  
> **重要程度**：⭐⭐⭐⭐⭐ 颠覆性的知识管理思路

---

## 🎯 核心思想

### 传统 RAG 的问题
- **每次查询都重新发现知识**：LLM 从原始文档中检索，重新合成答案
- **没有积累效应**：问同一个问题，每次都要重新推导
- **维护成本高**：人类维护 wiki 的负担远超价值

### LLM Wiki 的解决方案

> **"The wiki is a persistent, compounding artifact."**

**关键差异**：
- ✅ **知识只编译一次，持续保持最新**（不是每次查询重新推导）
- ✅ **跨引用已经存在**（不需要实时计算）
- ✅ **矛盾已经标记**（系统已经识别冲突）
- ✅ **综合反映所有已读内容**（积累效应）

**核心模式**：
- 人类：策划来源、探索、问对问题
- LLM：总结、交叉引用、归档、维护（grunt work）

---

## 🏗️ 三层架构

### Layer 1: Raw Sources（原始来源）
- 你策划的源文档集合：文章、论文、图片、数据文件
- **不可变**：LLM 只读不写
- **真相来源**：所有知识的权威来源

### Layer 2: The Wiki（wiki 层）
- LLM 生成的 markdown 文件目录
- 包含：摘要、实体页面、概念页面、比较、概述、综合
- **LLM 完全拥有**：创建页面、更新、维护交叉引用、保持一致性
- **你读它，LLM 写它**

### Layer 3: The Schema（模式层）
- 一个配置文档（如 CLAUDE.md 或 AGENTS.md）
- 告诉 LLM：
  - wiki 如何组织
  - 有什么约定
  - 摄入来源、回答问题、维护 wiki 的工作流
- **关键配置文件**：让 LLM 成为纪律严明的 wiki 维护者，而不是通用聊天机器人
- **共同演进**：你和 LLM 随着时间共同优化

---

## 🔄 三种核心操作

### 1. Ingest（摄入）

**流程**：
1. 你把新来源放入 raw collection
2. 告诉 LLM 处理它
3. LLM：
   - 阅读来源
   - 与你讨论关键要点
   - 在 wiki 中写摘要页面
   - 更新索引
   - 更新相关实体和概念页面
   - 在日志中追加条目

**影响**：一个来源可能触及 10-15 个 wiki 页面

**Karpathy 的个人偏好**：
- 一次摄入一个来源
- 保持参与：阅读摘要、检查更新、指导 LLM 强调什么
- （也可以批量摄入，监督较少）

### 2. Query（查询）

**流程**：
1. 你针对 wiki 提问
2. LLM 搜索相关页面、阅读、合成答案（带引用）

**答案形式**：
- Markdown 页面
- 比较表格
- 幻灯片（Marp）
- 图表（matplotlib）
- Canvas

**关键洞察**：
> **"Good answers can be filed back into the wiki as new pages."**

- 你要求的比较、分析、发现的连接 → 这些都有价值
- 不应该消失在聊天历史中
- 你的探索像摄入的来源一样，在知识库中复利增长

### 3. Lint（健康检查）

**定期检查**：
- 页面之间的矛盾
- 被更新来源取代的过时声明
- 没有入站链接的孤立页面
- 重要概念被提及但缺少自己的页面
- 缺失的交叉引用
- 可以用网络搜索填补的数据缺口

**价值**：LLM 擅长建议新的研究问题和新的来源寻找

---

## 📂 索引和日志系统

### index.md（内容导向）

**功能**：
- wiki 中所有内容的目录
- 每个页面：链接 + 一行摘要 + 可选元数据（日期、来源数量）
- 按类别组织（实体、概念、来源等）

**LLM 使用方式**：
1. 回答查询时，先读 index 找相关页面
2. 然后深入到具体页面

**规模**：在中等规模（~100 来源，~几百页）下工作良好
- 避免需要基于嵌入的 RAG 基础设施

### log.md（时间导向）

**功能**：
- 只追加记录发生的事情和时间
- 摄入、查询、lint 检查

**格式技巧**：
```markdown
## [2026-04-02] ingest | Article Title
## [2026-04-03] query | Comparison of X and Y
```

**用途**：
- 可用简单的 unix 工具解析：`grep "^## \[*\] ingest" log.md | tail -5`
- 查看最近发生了什么
- 调试问题

---

## 🛠️ 工具链推荐

### 核心工具

1. **Obsidian** - Markdown wiki 的 IDE
   - Graph view：查看 wiki 的形状
   - Web Clipper：将网络文章转换为 markdown
   - 附件管理：下载图片到本地

2. **khoj** - 本地搜索引擎
   - 混合 BM25/向量搜索 + LLM 重新排序
   - 全设备端
   - CLI（LLM 可以 shell out）+ MCP 服务器（LLM 作为原生工具）

3. **Marp** - Markdown 幻灯片
   - 从 wiki 内容生成演示文稿

4. **Dataview** - Obsidian 插件
   - 在页面 frontmatter 上运行查询
   - 如果 LLM 添加 YAML frontmatter，可以生成动态表格

5. **Git** - 版本历史
   - Wiki 只是 markdown 文件的 git 仓库
   - 免费获得版本历史、分支、协作

---

## 💡 为什么这行得通

### 维护负担的转移

**传统 wiki 的问题**：
- 人类放弃维护，因为负担增长快于价值
- 更新交叉引用、保持摘要最新、标记矛盾 → 乏味工作

**LLM Wiki 的优势**：
- LLM 不觉得无聊
- 不会忘记更新交叉引用
- 一次可以触及 15 个文件
- **维护成本接近零**

### 分工明确

**人类的任务**：
- 策划来源
- 指导分析
- 问好问题
- 思考意义

**LLM 的任务**：
- 其他所有事情

---

## 🔗 与 Vannevar Bush 的 Memex 的联系

**Memex (1945)**：
- 个人、策划的知识存储
- 文档之间的关联轨迹
- 私有、主动策划
- 文档之间的连接与文档本身一样有价值

**Bush 无法解决的问题**：
> "The part he couldn't solve was who does the maintenance. The LLM handles that."

---

## 🎁 Takeaway - 可以直接应用的内容

### 1. 立即可用的架构模式

**对于你的 OpenClaw 系统**：

```
workspace/
├── raw/                    # Layer 1: Raw Sources
│   ├── articles/
│   ├── papers/
│   ├── images/
│   └── data/
├── wiki/                   # Layer 2: LLM Wiki
│   ├── index.md            # 内容目录
│   ├── log.md              # 时间日志
│   ├── entities/           # 实体页面
│   ├── concepts/           # 概念页面
│   ├── comparisons/        # 比较
│   └── synthesis/          # 综合
└── CLAUDE.md               # Layer 3: Schema
```

### 2. 可以立即实施的三个操作

#### Ingest 流程（针对你的记忆系统）
```python
# 伪代码
def ingest_new_source(source_path):
    # 1. 读取来源
    content = read(source_path)
    
    # 2. 与用户讨论关键要点
    key_points = discuss_with_user(content)
    
    # 3. 写摘要页面
    write_summary_page(content, key_points)
    
    # 4. 更新 index.md
    update_index(new_page)
    
    # 5. 更新相关实体和概念页面
    update_related_pages(content)
    
    # 6. 追加到 log.md
    append_to_log("ingest", source_path, timestamp)
```

#### Query 流程
```python
def query_wiki(question):
    # 1. 读 index.md 找相关页面
    relevant_pages = search_index(question)
    
    # 2. 读取页面内容
    page_contents = read_pages(relevant_pages)
    
    # 3. 合成答案（带引用）
    answer = synthesize(page_contents, question)
    
    # 4. 如果答案有价值，回写到 wiki
    if is_valuable(answer):
        new_page = create_wiki_page(answer)
        update_index(new_page)
        append_to_log("query", question, timestamp)
    
    return answer
```

#### Lint 流程
```python
def lint_wiki():
    issues = []
    
    # 检查矛盾
    issues.extend(find_contradictions())
    
    # 检查孤立页面
    issues.extend(find_orphan_pages())
    
    # 检查缺失的交叉引用
    issues.extend(find_missing_crossrefs())
    
    # 检查过时声明
    issues.extend(find_stale_claims())
    
    # 检查数据缺口
    issues.extend(find_data_gaps())
    
    return issues
```

### 3. 与你现有系统的集成点

#### 与 MEMORY.md 的关系
- **MEMORY.md = wiki/synthesis/overview.md**
  - 你当前的 MEMORY.md 相当于 wiki 的综合页面
  - 可以将其作为 LLM Wiki 的核心页面

#### 与每日记忆的关系
- **memory/YYYY-MM-DD.md = wiki/log.md 的一部分**
  - 可以将每日记忆整合到统一的 log.md
  - 使用一致的前缀格式：`## [2026-04-05] daily | Summary`

#### 与 AGENTS.md 的关系
- **AGENTS.md = Schema 的一部分**
  - 可以扩展 AGENTS.md，加入 wiki 维护的工作流
  - 定义摄入、查询、lint 的标准流程

### 4. 立即可以优化的地方

#### 1) 建立统一的 index.md

当前问题：
- MEMORY.md 太长，难以快速定位
- 每日记忆分散，缺乏统一索引

解决方案：
```markdown
# Wiki Index

## 长期记忆
- [MEMORY.md](../MEMORY.md) - 核心事件、决策、项目进展

## 每日记忆（2026-03-22 至今）
- [2026-04-05](memory/2026-04-05.md) - Claude Code 进化逻辑研究
- [2026-04-04](memory/2026-04-04.md) - 记忆系统访问与权限管理
- [2026-04-03](memory/2026-04-03.md) - ...
- [2026-04-02](memory/2026-04-02.md) - 重大进展：Claude Code 被动开源、语音情感识别、高情商记忆架构
- ...

## 专题研究
- [高情商记忆架构设计](memory/High_EQ_Memory_Architecture_Design.md) - 三层记忆系统
- [语音情感识别研究](memory/Speech_Emotion_Recognition_Research.md) - Emotion2Vec
- [Claude Code 进化逻辑](memory/2026-04-05-LLM_Wiki_Karpathy_Analysis.md) - 七大进化阶段

## 知识库
- [Claude Code 被动开源事件](memory/knowledge_base/Claude_Code_Passive_Open_Source_Event.md)
- [Claude Code 记忆系统研究](memory/Claude_Code_Memory_System_Research.md)

## 项目资源
- 架构设计文档：https://www.feishu.cn/docx/CaNcdzoQKoWazPxASYCcl5fJnSe
- 高情商记忆架构：https://www.feishu.cn/docx/JUcgdZE9soEzVXxGU75cTU9KnCb
```

#### 2) 优化 log.md 格式

当前问题：
- 每日记忆和事件记录混合
- 难以快速检索特定类型的活动

解决方案：
```markdown
# Activity Log

## [2026-04-05 12:32] ingest | LLM Wiki - Karpathy's Gist
- 来源：https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f
- 类型：技术趋势、知识管理
- 关键洞察：持久化 wiki + LLM 维护
- 影响页面：MEMORY.md, 本文档

## [2026-04-05 11:52] ingest | Claude Code 进化逻辑图片
- 来源：微信公众号文章
- 类型：技术演进、架构设计
- 关键洞察：七大进化阶段
- 影响页面：MEMORY.md

## [2026-04-04 22:11] update | MEMORY.md
- 更新内容：添加 2026-04-04 的记录
- 类型：记忆系统维护

## [2026-04-02 13:11] create | 高情商记忆架构设计
- 类型：技术设计、架构规划
- 关键成果：三层记忆架构 + 飞书文档
- 影响页面：MEMORY.md, 飞书文档
```

#### 3) 建立交叉引用系统

当前问题：
- MEMORY.md 中提到了很多文档，但缺乏双向链接
- 难以追踪哪些页面引用了某个概念

解决方案：
```markdown
# 在每个专题文档的末尾添加反向引用

## 反向引用
- [MEMORY.md](../MEMORY.md) - 长期记忆主文档
- [2026-04-05](../memory/2026-04-05.md) - 今日对话记录
```

### 5. 对于仿生人项目的核心价值

#### 1) 验证了三层记忆架构

**Karpathy 的架构**：
- Layer 1: Raw Sources → 我们的 Raw Sources
- Layer 2: Wiki → 我们的 Layer 2 情景记忆
- Layer 3: Schema → 我们的 CLAUDE.md/AGENTS.md

#### 2) 提供了可操作的实施路径

**立即可以做的**：
1. 建立统一的 wiki/ 目录
2. 创建 index.md 和 log.md
3. 定义摄入、查询、lint 的标准流程
4. 在 AGENTS.md 中加入 wiki 维护工作流

#### 3) 解决了维护负担问题

**关键洞察**：
> "The wiki stays maintained because the cost of maintenance is near zero."

- 人类只需策划来源和问好问题
- LLM 承担所有 grunt work
- 这正是我们需要的！

### 6. 立即行动计划

**第一阶段（本周）**：
- [ ] 重构 workspace/ 目录结构
  - raw/ - 原始来源
  - wiki/ - LLM 维护的 wiki
  - wiki/index.md - 统一索引
  - wiki/log.md - 活动日志
- [ ] 将现有 MEMORY.md 转化为 wiki/synthesis/overview.md
- [ ] 创建 wiki/entities/ 和 wiki/concepts/ 目录
- [ ] 建立交叉引用系统

**第二阶段（下周）**：
- [ ] 在 AGENTS.md 中定义 wiki 维护工作流
- [ ] 实现 ingest 流程（针对新来源）
- [ ] 实现 query 流程（针对 wiki 查询）
- [ ] 实现 lint 流程（定期健康检查）

**第三阶段（两周后）**：
- [ ] 与仿生人项目的三层记忆架构集成
- [ ] 测试混合检索算法（index.md + 语义搜索）
- [ ] 优化性能（目标 < 300ms 端到端）

---

## 🔑 核心金句

1. > "The wiki is a persistent, compounding artifact."

2. > "Good answers can be filed back into the wiki as new pages."

3. > "The human's job is to curate sources, direct the analysis, ask good questions, and think about what it all means. The LLM's job is everything else."

4. > "The wiki stays maintained because the cost of maintenance is near zero."

5. > "The part he [Vannevar Bush] couldn't solve was who does the maintenance. The LLM handles that."

---

## 📊 与其他知识管理方法的对比

| 方法 | 积累效应 | 维护成本 | 交叉引用 | 实时性 |
|------|---------|---------|---------|--------|
| 传统 Wiki（人类维护） | ✅ | ❌ 高 | ✅ | ❌ |
| RAG 系统 | ❌ | ✅ 低 | ❌ | ✅ |
| NotebookLM | ❌ | ✅ 低 | ❌ | ✅ |
| **LLM Wiki** | ✅ | ✅ 近零 | ✅ | ✅ |

---

_创建时间：2026-04-05 12:35_  
_最后更新：2026-04-05 12:35_
