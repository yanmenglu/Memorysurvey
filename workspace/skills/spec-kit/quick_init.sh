#!/bin/bash
#
# 快速初始化 Spec Kit 项目
#
# 用法:
#   ./quick_init.sh <project_name> [ai_agent]
#
# 参数:
#   project_name: 项目名称
#   ai_agent: AI 助手选择 (可选，默认: claude)
#             可选值: claude, gemini, copilot, cursor-agent, qwen, opencode, codex, windsurf, kilocode, auggie, roo, codebuddy, amp, shai, q, bob, qoder
#

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 检查参数
if [ $# -lt 1 ]; then
    echo -e "${RED}用法: $0 <project_name> [ai_agent]${NC}"
    echo ""
    echo "示例:"
    echo "  $0 my-project"
    echo "  $0 my-project claude"
    echo "  $0 my-project cursor-agent"
    echo ""
    echo "支持的 AI agents:"
    echo "  claude, gemini, copilot, cursor-agent, qwen, opencode, codex,"
    echo "  windsurf, kilocode, auggie, roo, codebuddy, amp, shai, q, bob, qoder"
    exit 1
fi

PROJECT_NAME="$1"
AI_AGENT="${2:-claude}"

# 检查 Specify CLI 是否安装
if ! command -v specify &> /dev/null; then
    echo -e "${YELLOW}Specify CLI 未安装，正在安装...${NC}"
    uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
    
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ Specify CLI 安装失败${NC}"
        echo "请手动安装: uv tool install specify-cli --from git+https://github.com/github/spec-kit.git"
        exit 1
    fi
    echo -e "${GREEN}✓ Specify CLI 安装成功${NC}"
fi

echo -e "${BLUE}=====================================${NC}"
echo -e "${BLUE}  Spec Kit 项目初始化${NC}"
echo -e "${BLUE}=====================================${NC}"
echo ""
echo -e "项目名称: ${GREEN}${PROJECT_NAME}${NC}"
echo -e "AI Agent: ${GREEN}${AI_AGENT}${NC}"
echo ""

# 检查项目是否已存在
if [ -d "$PROJECT_NAME" ]; then
    echo -e "${YELLOW}警告: 目录 ${PROJECT_NAME} 已存在${NC}"
    read -p "是否强制覆盖？ (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${RED}取消操作${NC}"
        exit 1
    fi
    FORCE_FLAG="--force"
else
    FORCE_FLAG=""
fi

# 初始化项目
echo -e "${BLUE}正在初始化项目...${NC}"
specify init "$PROJECT_NAME" --ai "$AI_AGENT" $FORCE_FLAG

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}=====================================${NC}"
    echo -e "${GREEN}  ✓ 项目初始化成功！${NC}"
    echo -e "${GREEN}=====================================${NC}"
    echo ""
    echo -e "项目位置: ${GREEN}$(pwd)/${PROJECT_NAME}${NC}"
    echo ""
    echo -e "${BLUE}接下来的步骤:${NC}"
    echo ""
    echo -e "1. ${YELLOW}进入项目目录:${NC}"
    echo "   cd ${PROJECT_NAME}"
    echo ""
    echo -e "2. ${YELLOW}启动你的 AI agent (例如 claude):${NC}"
    echo "   claude"
    echo ""
    echo -e "3. ${YELLOW}使用 slash commands:${NC}"
    echo "   /speckit.constitution <your principles>"
    echo "   /speckit.specify <your requirements>"
    echo "   /speckit.plan <your tech stack>"
    echo "   /speckit.tasks"
    echo "   /speckit.implement"
    echo ""
    echo -e "${BLUE}或者查看完整文档:${NC}"
    echo "   cat SKILL.md"
else
    echo ""
    echo -e "${RED}=====================================${NC}"
    echo -e "${RED}  ✗ 项目初始化失败${NC}"
    echo -e "${RED}=====================================${NC}"
    echo ""
    echo "请检查错误信息并重试"
    exit 1
fi
