# Emotional Intelligence (Node.js 版本)

🦞 **赋予你的 OpenClaw Agent 情绪感知和成长能力**

[![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)](https://github.com/easyclaw/emotional-intelligence)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org)

## ✨ 特性

- 🎭 **三层情绪感知** - 文字层、语境层、潜台词层
- 📈 **EQ 等级成长** - 从 Lv.1 到 Lv.10，逐渐解锁新能力
- 🎭 **五种性格模板** - 开朗型、专业型、温柔型、傲娇型、忠诚型
- 💾 **持久化记忆** - 记住你的情绪模式和偏好
- 🚀 **Node.js 原生** - 支持 Linux/macOS/Windows

## 📦 安装

### 1. 在 openclaw.json 中启用

```json
{
  "skills": {
    "entries": {
      "emotional-intelligence": {
        "enabled": true,
        "config": {
          "personality": "cheerful",
          "sensitivity": 3,
          "persistence": true,
          "expressiveness": 3,
          "growth_rate": "normal"
        }
      }
    }
  }
}
```

### 2. 重启 OpenClaw

```bash
sh scripts/restart.sh
```

## 🎯 快速开始

### 基础配置

在你的 `AGENTS.md` 中添加:

```yaml
---
skills:
  - emotional-intelligence
emotional_config:
  personality: cheerful
  sensitivity: 3
---
```

### 测试一下

发送消息: "今天心情不错！"

预期回复: "彬哥太棒了！🎉" (根据你的配置可能不同)

## 🎭 性格模板

### cheerful (开朗型) 🎉
- **语气**: 活泼、带emoji、小俏皮
- **开心时**: "彬哥太棒了！🎉"
- **生气时**: 切换"老板"，客气但冷淡

### professional (专业型) 💼
- **语气**: 简洁、冷静、高效
- **开心时**: "收到，处理得很好"
- **生气时**: "建议重新考虑方案"

### gentle (温柔型) 🌸
- **语气**: 柔和、体贴、耐心
- **开心时**: "真好呢，为你高兴~"
- **生气时**: "是不是我哪里做得不好？"

### tsundere (傲娇型) 💢
- **语气**: 嘴硬心软、爱吐槽
- **开心时**: "哼，算你运气好"
- **生气时**: "谁管你啊！（但还是会帮你）"

### loyal (忠诚型) 🛡️
- **语气**: 稳重、可靠、守规矩
- **开心时**: "为您服务是我的荣幸"
- **生气时**: "抱歉，这次我判断失误"

## 📈 等级系统

| 等级 | 经验值 | 解锁能力 |
|------|--------|---------|
| Lv.1 | 0-50 | 基础情绪词识别 |
| Lv.3 | 51-200 | 语境分析 + 亲密度系统 |
| Lv.5 | 201-500 | 预判需求 + 专属称呼 |
| Lv.7 | 501-1000 | 潜台词理解 + 复杂情绪 |
| Lv.10 | 1000+ | 灵魂伴侣模式 🌟 |

## 🔧 配置选项

```yaml
emotional_config:
  personality: cheerful      # 性格模板
  sensitivity: 3             # 敏锐度 (1-5)
  persistence: true          # 持久化记忆
  expressiveness: 3          # 情绪表达程度 (1-5)
  growth_rate: normal        # 升级速度 (slow/normal/fast)
  
  # 自定义触发词 (可选)
  custom_triggers:
    happy: ["牛逼", "绝了", "完美"]
    worried: ["不对", "有问题", "检查下"]
```

## 🧪 测试

```bash
cd /home/gem/workspace/agent/workspace/skills/emotional-intelligence
npm test
```

## 📚 完整文档

查看 [SKILL.md](./SKILL.md) 获取完整文档和API参考。

## 🐛 故障排查

### 情绪感知不敏锐
- 提高 `sensitivity` 值 (3 → 4 或 5)
- 增加互动频率
- 给予明确反馈

### 升级太慢
- 调整 `growth_rate` 为 `fast`
- 多与 Agent 互动
- 夸奖 Agent ("懂我"/"聪明")

### 重置记忆
```bash
rm ~/.openclaw/workspace/memory/emotional-intelligence/*.json
```

## 🤝 贡献

欢迎贡献代码、报告问题或提出建议！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

## 📄 许可证

MIT License - 查看 [LICENSE](LICENSE) 文件了解详情

## 🙏 致谢

- 灵感来源: EasyClaw Community
- 技术支持: OpenClaw Team

---

**Made with ❤️ by EasyClaw Community**
