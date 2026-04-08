# 环境检查报告

**检查时间**：2026-04-06 16:35  
**检查结果**：⚠️ 部分依赖缺失

---

## 一、环境检查结果

| 组件 | 要求 | 实际状态 | 状态 |
|------|------|---------|------|
| **Docker** | 24.0+ | ❌ 未安装 | **需安装** |
| **PostgreSQL** | 15+ | ❌ 未安装 | **需安装** |
| **Python** | 3.9+ | ✅ 3.12.3 | 满足 |
| **Git** | 2.30+ | ✅ 已安装 | 满足 |

---

## 二、安装指导

### 2.1 安装 Docker（必需）

**方法 1：官方脚本（推荐）**：
```bash
# 下载官方安装脚本
curl -fsSL https://get.docker.com -o get-docker.sh

# 执行安装
sudo sh get-docker.sh

# 将当前用户添加到 docker 组（避免每次使用 sudo）
sudo usermod -aG docker $USER

# 重新登录后测试
docker --version
```

**方法 2：手动安装（Ubuntu/Debian）**：
```bash
# 更新包索引
sudo apt-get update

# 安装依赖
sudo apt-get install ca-certificates curl gnupg lsb-release

# 添加 Docker 官方 GPG 密钥
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# 设置仓库
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 安装 Docker Engine
sudo apt-get update
sudo apt-get install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# 测试
sudo docker run hello-world
```

**验证安装**：
```bash
docker --version
# 输出：Docker version 24.0.7, build afdd53b
```

---

### 2.2 安装 PostgreSQL（可选，Docker 替代）

**推荐方案**：使用 Docker 运行 PostgreSQL（无需本地安装）

```bash
# 使用 Docker 启动 PostgreSQL
docker run -d \
  --name hindsight-postgres \
  -e POSTGRES_PASSWORD=hindsight123 \
  -e POSTGRES_DB=hindsight \
  -p 5432:5432 \
  postgres:15
```

**备选方案**：本地安装 PostgreSQL
```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib

# 启动服务
sudo systemctl start postgresql
sudo systemctl enable postgresql

# 创建数据库
sudo -u postgres createdb hindsight
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'hindsight123';"

# 测试
psql --version
```

---

### 2.3 Python 依赖安装

**已满足**：Python 3.12.3 ✅

**安装 Python 依赖**：
```bash
# 创建虚拟环境（推荐）
python3 -m venv hindsight-env
source hindsight-env/bin/activate

# 安装核心依赖
pip install requests
pip install funasr  # Emotion2Vec
pip install pyaudio numpy librosa  # 音频处理

# 安装多模态依赖（Phase 2）
pip install git+https://github.com/openai/CLIP.git
pip install torch torchvision
pip install openai-whisper
pip install pymupdf python-docx openpyxl python-pptx
```

---

## 三、快速启动方案（跳过本地安装）

### 方案 A：完全使用 Docker（推荐）⭐⭐⭐⭐⭐

**优势**：
- ✅ 无需本地安装 PostgreSQL
- ✅ 无需配置环境
- ✅ 一键启动

**步骤**：
```bash
# 1. 安装 Docker（必需）
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# 2. 重新登录（使 docker 组生效）
exit
# 重新登录

# 3. 启动 PostgreSQL（Docker）
docker run -d \
  --name hindsight-postgres \
  -e POSTGRES_PASSWORD=hindsight123 \
  -e POSTGRES_DB=hindsight \
  -p 5432:5432 \
  postgres:15

# 4. 等待 PostgreSQL 启动（5 秒）
sleep 5

# 5. 启动 Hindsight（Docker）
docker run -d \
  --name hindsight \
  --link hindsight-postgres:postgres \
  -e DATABASE_URL=postgresql://postgres:hindsight123@postgres:5432/hindsight \
  -p 8888:8888 \
  -p 9999:9999 \
  ghcr.io/vectorize-io/hindsight:latest

# 6. 等待 Hindsight 启动（10 秒）
sleep 10

# 7. 测试连接
curl http://localhost:8888/health

# 8. 创建第一个 bank
curl -X POST http://localhost:8888/bank \
  -H "Content-Type: application/json" \
  -d '{"bank_id": "test-bank"}'

# 9. 测试 Retain
curl -X POST http://localhost:8888/retain \
  -H "Content-Type: application/json" \
  -d '{
    "bank_id": "test-bank",
    "content": "Alice works at Google",
    "metadata": {"type": "fact", "category": "work"}
  }'

# 10. 测试 Recall
curl -X POST http://localhost:8888/recall \
  -H "Content-Type: application/json" \
  -d '{
    "bank_id": "test-bank",
    "query": "Where does Alice work?"
  }'
```

### 方案 B：本地安装 PostgreSQL + Docker Hindsight ⭐⭐⭐

**适用场景**：已有 PostgreSQL，想复用现有数据库

**步骤**：
```bash
# 1. 安装 PostgreSQL（如上）

# 2. 创建数据库
sudo -u postgres createdb hindsight
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'hindsight123';"

# 3. 启动 Hindsight（连接本地 PostgreSQL）
docker run -d \
  --name hindsight \
  --network host \
  -e DATABASE_URL=postgresql://postgres:hindsight123@localhost:5432/hindsight \
  -p 8888:8888 \
  -p 9999:9999 \
  ghcr.io/vectorize-io/hindsight:latest

# 4. 测试（同上）
```

---

## 四、推荐路径

### 立即可行路径 ⭐⭐⭐⭐⭐

**推荐**：**方案 A（完全使用 Docker）**

**理由**：
1. ✅ **最简单**：只需安装 Docker
2. ✅ **最快**：10 分钟内启动
3. ✅ **最干净**：无污染主机环境
4. ✅ **易清理**：`docker rm -f hindsight hindsight-postgres` 即可删除

**时间估算**：
- Docker 安装：5 分钟
- PostgreSQL 启动：1 分钟
- Hindsight 启动：1 分钟
- 测试验证：3 分钟
- **总计**：**10 分钟**

---

## 五、下一步行动

### 立即执行（用户需手动操作）

**步骤 1**：安装 Docker
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
```

**步骤 2**：重新登录（使 docker 组生效）
```bash
exit
# 重新 SSH 登录
```

**步骤 3**：运行快速启动脚本
```bash
# 创建快速启动脚本
cat > quick_start.sh <<'EOF'
#!/bin/bash
set -e

echo "🚀 开始部署 Hindsight..."

# 1. 启动 PostgreSQL
echo "📦 启动 PostgreSQL..."
docker rm -f hindsight-postgres 2>/dev/null || true
docker run -d \
  --name hindsight-postgres \
  -e POSTGRES_PASSWORD=hindsight123 \
  -e POSTGRES_DB=hindsight \
  -p 5432:5432 \
  postgres:15

# 等待 PostgreSQL 启动
echo "⏳ 等待 PostgreSQL 启动..."
sleep 5

# 2. 启动 Hindsight
echo "🧠 启动 Hindsight..."
docker rm -f hindsight 2>/dev/null || true
docker run -d \
  --name hindsight \
  --link hindsight-postgres:postgres \
  -e DATABASE_URL=postgresql://postgres:hindsight123@postgres:5432/hindsight \
  -p 8888:8888 \
  -p 9999:9999 \
  ghcr.io/vectorize-io/hindsight:latest

# 等待 Hindsight 启动
echo "⏳ 等待 Hindsight 启动..."
sleep 10

# 3. 健康检查
echo "🔍 健康检查..."
curl -f http://localhost:8888/health || {
  echo "❌ Hindsight 启动失败！"
  exit 1
}

echo ""
echo "✅ Hindsight 部署成功！"
echo ""
echo "📝 API 地址: http://localhost:8888"
echo "📊 Dashboard: http://localhost:9999"
echo ""
echo "🧪 测试命令:"
echo "  curl -X POST http://localhost:8888/bank -H 'Content-Type: application/json' -d '{\"bank_id\": \"test-bank\"}'"
echo "  curl -X POST http://localhost:8888/retain -H 'Content-Type: application/json' -d '{\"bank_id\": \"test-bank\", \"content\": \"Alice works at Google\"}'"
echo "  curl -X POST http://localhost:8888/recall -H 'Content-Type: application/json' -d '{\"bank_id\": \"test-bank\", \"query\": \"Where does Alice work?\"}'"
EOF

chmod +x quick_start.sh
./quick_start.sh
```

**步骤 4**：验证安装
```bash
# 检查容器状态
docker ps | grep hindsight

# 检查日志
docker logs hindsight

# 测试 API
curl http://localhost:8888/health
```

---

## 六、备选方案（无 Docker）

### 方案 C：使用 Memvid（无需 Docker）⭐⭐⭐⭐

**优势**：
- ✅ 无需 Docker、PostgreSQL
- ✅ 单文件格式，便携
- ✅ 更低延迟（0.025ms）

**步骤**：
```bash
# 1. 安装 Rust（如未安装）
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source $HOME/.cargo/env

# 2. 安装 Memvid
cargo install memvid-cli

# 3. 测试
memvid create test.mv2
memvid put test.mv2 "Alice works at Google"
memvid search test.mv2 "Where does Alice work?"
```

**评估**：
- **适用场景**：边缘设备、离线场景
- **限制**：缺少情感标注、记忆演化
- **建议**：作为 Hindsight 的补充（离线备份）

---

## 七、总结

### 当前状态
- ✅ Python 3.12.3 已安装
- ✅ Git 已安装
- ❌ **Docker 未安装**（阻塞）
- ❌ PostgreSQL 未安装（可用 Docker 替代）

### 推荐行动
1. **立即安装 Docker**（5 分钟）
2. **运行快速启动脚本**（2 分钟）
3. **测试 Hindsight**（3 分钟）
4. **开始 Phase 1 实施**（继续进行）

### 预计完成时间
- **环境准备**：10 分钟（今日）
- **Phase 1**：15 天（2026-04-21）
- **Phase 2**：14 天（2026-05-05）
- **Phase 3**：14 天（2026-05-19）
- **Phase 4**：13 天（2026-06-01）

---

**环境检查完成！准备安装 Docker 并启动？** 🚀
