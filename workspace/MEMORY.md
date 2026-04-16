# MEMORY.md - 长期记忆

_由每日记忆总结 Cron 任务维护。每次更新请记录日期和来源会话。_

---

## 👤 关于许林夕

- **姓名**：许林夕
- **飞书 Open ID**：ou_0ab8ee0d3dc3765fcfb148c73c5b531e
- **部门**：算法部
- **地点**：深圳市
- **身份**：飞书妙搭 Agent 所有者 / OpenClaw 用户

---

## 🧠 记忆系统架构项目（核心项目）

### 项目概述

林夕正在开发一个**高情商记忆系统**，目标是为 AI Agent 提供类似人类的情商和记忆能力。

**核心目标**：
- 端到端延迟 < 300ms
- 情感感知准确率 ≥ 85%
- 检索准确率 ≥ 90%
- 完全本地化部署（免费）

### 技术选型（已确定）

| 组件 | 技术选型 | 说明 |
|------|---------|------|
| **记忆引擎** | Mem0（本地）+ Chroma | 向量数据库 |
| **嵌入模型** | Ollama + nomic (768维) | 本地化嵌入 |
| **情感识别** | Emotion2Vec | 85-92% 准确率 |
| **检索技术** | TEMPR 四路 + D-MEM + Engram | 六路混合检索 |
| **演化技术** | 实时演化 + 周期性演化 | AAAK 30x 压缩 |

### 调研成果（核心技术）

**已调研系统（按时间顺序）**：

1. **MemPalace**（2026-04-08）
   - GitHub: https://github.com/milla-jovovich/mempalace
   - 96.6% R@5 + 100% EM（LongMemEval 满分）
   - AAAK 压缩协议（30x 无损）
   - Milla Jovovich + Claude 4.6 人机共创

2. **Hindsight**（2026-04-06）
   - 91.4% 准确率
   - TEMPR 四路检索（Temporal + Entity + Meaning + Phrase）
   - RRF 融合算法

3. **D-MEM**（2026-04-08）⭐ 新发现
   - 论文：arXiv:2603.14597v1
   - 89.7% 多跳推理
   - 多巴胺门控机制（Fast/Slow 路由）
   - ↓ 80% Token，↓ 1.5% 噪声鲁棒性
   - O(1) 平均计算复杂度

4. **Engram / DeepSeek V4**（2026-04-08）⭐⭐⭐⭐⭐ 革命性技术
   - 论文：arXiv:2601.07372
   - **98.2% 记忆准确率**
   - **O(1) Hash N-gram 检索**
   - **1M+ Token 上下文**（GPT-4o 的 8 倍）
   - 查算分离范式（静态知识用查表，动态推理用计算）
   - 上下文感知门控

5. **GBrain**（2026-04-12）⭐⭐ 新增
   - GitHub: https://github.com/garrytan/gbrain
   - YC CEO Garry Tan 开源的个人知识大脑系统
   - RRF 融合搜索验证了 TEMPR 设计方向
   - "编译真相+时间线"双层数据模型
   - ⚠️ 无情感感知（我们是差异化优势）
   - ⚠️ 需要付费（~$25/月），我们是全本地免费

6. **LongMemEval**（2026-04-08）
   - GitHub: https://github.com/xiaowu0162/longmemeval
   - ICLR 2025 标准测试集（500 题）
   - 五大核心能力：信息提取、多会话推理、知识更新、时间推理、弃权

### 架构设计（已确定）

**终极架构：六路混合检索**：
```
T: Temporal（时间范围）
E: Entity-based（实体/关系）
M: Meaning（语义相似度）
P: Phrase（BM25 精确匹配）
D: Dopamine-gated（D-MEM 多巴胺门控）
G: Engram（Hash N-gram 条件记忆）
↓
RRF 融合 → 95%+ 准确率
```

**双层数据模型（借鉴 GBrain）**：
- 上半部分：编译真相（当前最佳理解，新证据时重写）
- 下半部分：时间线（证据链，永不修改，只追加）

### 性能目标

| 指标 | 基准（GPT-4o） | 目标（本系统） | 最佳竞品 |
|------|--------------|--------------|---------|
| R@5 | 71.3% | **≥ 90%** | 96.6% (MemPalace) |
| EM | 68.2% | **≥ 85%** | 100% (MemPalace) |
| 检索准确率 | - | **≥ 95%** | 98.2% (Engram) |
| 计算复杂度 | O(N²) | **O(1)** | O(1) (Engram) |
| 上下文长度 | 128K | **1M+** | 1M+ (Engram) |
| Token 消耗 | 极高 | **↓ 90%** | ↓ 80-90% |
| 多跳推理 | - | **≥ 90%** | 89.7% (D-MEM) |

### 实施路线图（8 周）

**Phase 1 (Week 1-2)**：基础架构
- 配置 Chroma 向量数据库
- 集成 Ollama + nomic 嵌入模型
- 实现 BM25 索引
- LongMemEval_S 基准测试

**Phase 2 (Week 3-5)**：核心功能
- 实现 TEMPR 四路检索
- 实现 RRF 融合算法
- 短期/长期记忆管理
- LongMemEval_S（R@5 ≥ 85%）

**Phase 3 (Week 6-7)**：智能增强
- 实时演化（Claude Code 风格）
- 周期性演化（OpenClaw Dreaming）
- Emotion2Vec 集成
- LongMemEval_S（R@5 ≥ 90%）

**Phase 4 (Week 8)**：集成部署
- 端到端集成测试
- D-MEM / Engram 整合评估
- 生产部署
- LongMemEval_M（R@5 ≥ 85%）

### 关键文档

- **完整设计方案**：`memory/Complete_Memory_System_Design.md`（20KB）
- **飞书文档**：https://www.feishu.cn/docx/Hn0OdWIovopVETx7aKCcX16rnhe
- **Hindsight 调研**：`memory/2026-04-07-memory-system-architecture-design.md`
- **MemPalace 调研**：`memory/MemPalace_Research.md`
- **LongMemEval 调研**：`memory/LongMemEval_Benchmark_Research.md`
- **D-MEM 调研**：`memory/D-MEM_Research.md`
- **Engram 调研**：`memory/Engram_DeepSeek_V4_Research.md`

---

## 🦞 关于秘书龙虾（OpenClaw Agent）

### 身份配置
- **名称**：许林夕的 OpenClaw
- **角色**：个人助手（飞书妙搭 / OpenClaw）
- **人格**：Spicy, proactive, slightly rebellious
- **外观**：拟人化龙虾 🦞

### 系统信息
- **运行位置**：飞书妙搭云电脑
- **管理地址**：https://miaoda.feishu.cn/app/app_4jr86cgsvdn96/
- **Owner Open ID**：ou_0ab8ee0d3dc3765fcfb148c73c5b531e

### 能力范围
- 飞书 IM 消息、飞书日历、飞书云文档、飞书多维表格
- 网页搜索、内容抓取、图片理解、文档解析
- 语音转文字、图片生成
- 文件读写、代码执行、浏览器控制

### 已知问题
- **Cron 任务限流**：秘书龙虾的定时提醒 Cron 任务（晚间提醒、待办提醒）在 glm-5 模型下容易出现 429 限流失败
  - 上次失败：2026-04-10 晚间（连续 4 次失败）
  - 建议：增加重试延迟机制或降级处理

---

## 📅 系统运行历史

### 重大事件

| 日期 | 事件 | 重要性 |
|------|------|-------|
| 2026-03-22 | 项目开始 | ⭐⭐⭐ |
| 2026-04-06 | 记忆系统架构模块 6 突破 | ⭐⭐⭐⭐⭐ |
| 2026-04-07 | 架构设计原理总结和测试用例 | ⭐⭐⭐⭐ |
| 2026-04-08 | 完整设计方案输出 + 6 大技术调研 | ⭐⭐⭐⭐⭐ |
| 2026-04-11 | 仿生机器人竞品调研 + OpenClaw 4.10 更新 | ⭐⭐⭐⭐ |
| 2026-04-12 | OpenClaw 升级 2026.4.11 + GBrain 调研 | ⭐⭐⭐ |
| 2026-04-16 | 每日记忆总结 | ⭐⭐ |

### OpenClaw 版本历史

| 日期 | 版本 | 变化 |
|------|------|------|
| 2026-04-12 | 2026.4.11 | 从 2026.3.8 升级，最新版本 |
| 2026-04-11 | 讨论 2026.4.10 更新 | Active Memory、MLX 本地语音、Seedance 2.0 等 |

---

## 💡 重要洞察

### 1. 情感感知是差异化竞争优势
- 所有竞品（MemPalace、Hindsight、GBrain）都没有情感感知
- Emotion2Vec 是我们的独特优势
- 可以构建"情商成长系统"（6 级成长）

### 2. 短期记忆也需要检索
- ❌ 错误：100 条全拼上下文
- ✅ 正确：检索 Top-K 相关的 10 条
- 效果：Token ↓ 90%，噪音 ↓ 90%，准确率 ↑ 30-50%

### 3. 查算分离是未来趋势
- 静态知识用查表（O(1)）
- 动态推理用计算（MoE）
- Engram 验证了这个范式

### 4. 本地化是隐私保护的关键
- 所有调研的系统都需要云服务
- 我们是唯一全本地免费方案
- 这是长期竞争优势

---

## 🔗 关键资源

### GitHub 仓库
- MemPalace: https://github.com/milla-jovovich/mempalace
- LongMemEval: https://github.com/xiaowu0162/longmemeval
- Hindsight: https://github.com/vectorize-io/hindsight
- GBrain: https://github.com/garrytan/gbrain

### 论文
- D-MEM: https://arxiv.org/abs/2603.14597v1
- Engram: https://arxiv.org/abs/2601.07372
- LongMemEval (ICLR 2025): https://arxiv.org/abs/2410.10813
- Emotion2Vec: https://arxiv.org/abs/2312.15185

### 飞书文档
- 完整记忆系统设计方案: https://www.feishu.cn/docx/Hn0OdWIovopVETx7aKCcX16rnhe
- 仿生机器人竞品分析: https://www.feishu.cn/docx/AJyVd51uDoie4Gx7oJBcDPhMnNd

---

_最后更新：2026-04-16（每日记忆总结 Cron 任务）_
