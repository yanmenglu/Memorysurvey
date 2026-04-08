# Spec Kit Skill

**Spec-Driven Development 工具包** - 支持 14+ AI 编码助手的完整工作流

---

## 🎯 这是什么？

[Spec Kit](https://github.com/github/spec-kit) 是 GitHub 开发的开源工具包，用于实现 **Spec-Driven Development (SDD)** - 一种颠覆传统软件开发的方法论。

**核心思想**: 规范变得可执行，直接生成可工作的实现。

---

## ⚡ 快速开始

### 1. 安装 Specify CLI

```bash
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
```

### 2. 初始化项目

```bash
specify init my-project --ai claude
```

### 3. 使用 Slash Commands

```
/speckit.constitution <项目原则>
/speckit.specify <需求描述>
/speckit.plan <技术栈>
/speckit.tasks
/speckit.implement
```

---

## 📚 文档导航

| 文件 | 描述 |
|------|------|
| [SKILL.md](./SKILL.md) | **完整文档** - 所有命令详解、最佳实践、常见问题 |
| [EXAMPLES.md](./EXAMPLES.md) | **使用示例** - 完整的照片相册应用示例 |
| [quick_init.sh](./quick_init.sh) | **快速脚本** - 一键初始化项目 |

---

## 🤖 支持的 AI Agents（14+）

### CLI-Based
- Claude Code ✅
- Gemini CLI ✅
- Cursor ✅
- Qwen Code ✅
- OpenCode ✅
- Codex ✅
- SHAI ✅
- Qoder ✅
- Amazon Q ⚠️
- Amp ✅

### IDE-Based
- GitHub Copilot ✅
- Windsurf ✅
- Kilocode ✅
- Auggie ✅

---

## 🌟 核心优势

✅ **流程标准化** - 统一的开发流程，无论使用哪种 AI agent
✅ **质量保证** - 通过结构化流程提高代码质量
✅ **知识积累** - Constitution 和 spec 成为团队知识库
✅ **可重复性** - 相似项目可复用 specs 和 plans
✅ **协作友好** - 规范文档便于团队协作和审查
✅ **开源免费** - MIT 许可证，完全开源

---

## 📖 学习路径

### 初学者
1. 阅读 [SKILL.md](./SKILL.md) 的"快速开始"部分
2. 查看 [EXAMPLES.md](./EXAMPLES.md) 了解完整流程
3. 使用 [quick_init.sh](./quick_init.sh) 初始化第一个项目

### 进阶用户
1. 深入阅读 [SKILL.md](./SKILL.md) 的"核心命令详解"
2. 探索"进阶用法"部分
3. 实践并行实现探索和 Brownfield 现代化

### 团队
1. 建立 shared constitution
2. 在团队中推广 SDD 工作流
3. 积累可复用的 specs 和 plans

---

## 🎬 立即开始

```bash
# 使用快速初始化脚本
cd ~/workspace/agent/workspace/skills/spec-kit
chmod +x quick_init.sh
./quick_init.sh my-first-spec-project claude

# 或手动安装
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
specify init my-project --ai claude
```

---

## 📦 包含内容

- ✅ 完整的 SKILL.md 文档（11KB+）
- ✅ 详细的使用示例（照片相册应用）
- ✅ 快速初始化脚本
- ✅ 支持的 AI Agents 列表
- ✅ 最佳实践指南
- ✅ 常见问题解答
- ✅ 进阶用法示例

---

## 🔗 外部资源

- [GitHub 仓库](https://github.com/github/spec-kit)
- [快速开始指南](https://github.com/github/spec-kit/blob/main/GETTING_STARTED.md)
- [视频演示](https://github.com/github/spec-kit#video-overview)
- [GitHub Issues](https://github.com/github/spec-kit/issues)

---

## 📝 更新记录

- **2026-04-05**: 创建 Spec Kit Skill
  - 完整文档（SKILL.md）
  - 使用示例（EXAMPLES.md）
  - 快速脚本（quick_init.sh）

---

## 📄 许可证

- **Spec Kit**: MIT License (GitHub)
- **本 Skill 文档**: MIT License

---

**创建时间**: 2026-04-05  
**维护者**: OpenClaw Agent  
**来源**: https://github.com/github/spec-kit
