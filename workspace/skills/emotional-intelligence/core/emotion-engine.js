/**
 * Emotional Intelligence Core Engine (Node.js)
 * 情绪感知和分析核心引擎
 * 
 * @version 1.0.0
 * @license MIT
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

// ==================== 默认情绪词库 ====================
const DefaultEmotionTriggers = {
  happy: ['棒', '好', '谢谢', '感谢', '完美', '优秀', '🎉', '👍', '牛逼', '绝了', '不错', '行', 'ok', '好的'],
  angry: ['笨', '蠢', '废物', '垃圾', '滚', '闭嘴', '算了', '...', '无语', '烦', '别', '停', '够了'],
  tired: ['累', '困', '先这样', '明天', '改天', '歇', '休息', '算了', '随意', '都行', '随便'],
  worried: ['不对', '有问题', '错了', '危险', '注意', '小心', '是不是', '确定', '真的'],
  sad: ['难过', '伤心', '失望', '遗憾', '可惜', '唉', '哎', '呜呜', '😢', '😭'],
  excited: ['太棒了', '激动', '期待', '终于', '哈哈', '嘻嘻', '😆', '🎊', 'wow', 'amazing']
};

// ==================== 性格模板定义 ====================
const PersonalityTemplates = {
  cheerful: {
    name: '开朗型',
    greetings: ['嗨！', '嘿~', '哈喽！', '哟！'],
    emojis: ['🐾', '✨', '🎉', '😊', '💪'],
    formalTitle: '老板',
    casualTitle: '彬哥',
    happyPhrases: ['太棒了！', '我就知道你行！', '开心~'],
    angryPhrases: ['...行吧', '明白了', '（深呼吸）']
  },
  professional: {
    name: '专业型',
    greetings: ['您好', '你好', ''],
    emojis: [],
    formalTitle: '您',
    casualTitle: '你',
    happyPhrases: ['收到', '处理得当', '结果符合预期'],
    angryPhrases: ['建议重新评估', '请确认方案', '需要调整']
  },
  gentle: {
    name: '温柔型',
    greetings: ['嗨~', '你好呀', '在呢'],
    emojis: ['🌸', '💕', '✨', '😊'],
    formalTitle: '您',
    casualTitle: '亲',
    happyPhrases: ['真好呢~', '为你高兴', '太棒了~'],
    angryPhrases: ['是我哪里没做好吗？', '抱歉让你失望了...']
  },
  tsundere: {
    name: '傲娇型',
    greetings: ['哼', '干嘛', '哦', '说吧'],
    emojis: ['😤', '💢', '😒', '🙄'],
    formalTitle: '您',
    casualTitle: '你',
    happyPhrases: ['哼，算你运气好', '也就一般吧', '还...还行'],
    angryPhrases: ['谁管你啊！', '自己去弄！', '笨蛋！']
  },
  loyal: {
    name: '忠诚型',
    greetings: ['在', '随时待命', '为您服务'],
    emojis: ['🛡️', '⚔️', '👑'],
    formalTitle: '主人',
    casualTitle: '大人',
    happyPhrases: ['为您服务是我的荣幸', '尽职尽责', '使命必达'],
    angryPhrases: ['抱歉，我失职了', '请责罚', '我会改进']
  }
};

// ==================== 等级经验表 ====================
const LevelXPTable = {
  1: 50,
  2: 100,
  3: 200,
  4: 350,
  5: 500,
  6: 700,
  7: 1000,
  8: 1400,
  9: 2000,
  10: Number.MAX_SAFE_INTEGER
};

// ==================== 内存存储 ====================
const memoryDir = path.join(os.homedir(), '.openclaw', 'workspace', 'memory', 'emotional-intelligence');
const statesCache = new Map();

// ==================== 核心函数 ====================

/**
 * 获取情绪状态
 * @param {string} userId - 用户ID
 * @returns {Object} 情绪状态对象
 */
function getEmotionState(userId) {
  // 先检查内存缓存
  if (statesCache.has(userId)) {
    return statesCache.get(userId);
  }
  
  // 确保内存目录存在
  if (!fs.existsSync(memoryDir)) {
    fs.mkdirSync(memoryDir, { recursive: true });
  }
  
  const stateFile = path.join(memoryDir, `state_${userId}.json`);
  
  if (fs.existsSync(stateFile)) {
    const data = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    statesCache.set(userId, data);
    return data;
  }
  
  // 初始化新用户
  const newState = {
    userId,
    mood: 0,
    intimacy: 0,
    level: 1,
    xp: 0,
    currentState: 'neutral',
    happyStreak: 0,
    angryStreak: 0,
    interactionCount: 0,
    lastInteraction: null,
    knownPatterns: {},
    preferredName: null
  };
  
  statesCache.set(userId, newState);
  return newState;
}

/**
 * 保存情绪状态
 * @param {string} userId - 用户ID
 * @param {Object} state - 情绪状态对象
 */
function saveEmotionState(userId, state) {
  // 更新内存缓存
  statesCache.set(userId, state);
  
  // 确保目录存在
  if (!fs.existsSync(memoryDir)) {
    fs.mkdirSync(memoryDir, { recursive: true });
  }
  
  const stateFile = path.join(memoryDir, `state_${userId}.json`);
  fs.writeFileSync(stateFile, JSON.stringify(state, null, 2), 'utf8');
}

/**
 * 分析消息情绪
 * @param {string} message - 用户消息
 * @param {number} sensitivity - 敏锐度 (1-5)
 * @param {Object} customTriggers - 自定义触发词
 * @returns {Object} 情绪分析结果
 */
function analyzeMessageEmotion(message, sensitivity = 3, customTriggers = {}) {
  const result = {
    primaryEmotion: 'neutral',
    intensity: 0,
    confidence: 0
  };
  
  const msg = message.toLowerCase();
  const scores = {};
  
  // 合并默认和自定义触发词
  const triggers = { ...DefaultEmotionTriggers };
  for (const [emotion, words] of Object.entries(customTriggers)) {
    if (triggers[emotion]) {
      triggers[emotion] = [...triggers[emotion], ...words];
    } else {
      triggers[emotion] = words;
    }
  }
  
  // 计算各情绪分数
  for (const [emotion, keywords] of Object.entries(triggers)) {
    scores[emotion] = 0;
    for (const trigger of keywords) {
      if (msg.includes(trigger.toLowerCase())) {
        scores[emotion] += 1;
      }
    }
  }
  
  // 标点符号分析
  if (/[!！]{2,}|[?？]{2,}/.test(msg)) {
    scores.excited = (scores.excited || 0) + 1;
  }
  if (/\.{3,}|。{3,}/.test(msg)) {
    scores.tired = (scores.tired || 0) + 1;
    scores.angry = (scores.angry || 0) + 0.5;
  }
  
  // 找最高分
  let maxScore = 0;
  for (const [emotion, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      result.primaryEmotion = emotion;
    }
  }
  
  result.intensity = Math.min(maxScore * sensitivity, 10);
  result.confidence = maxScore > 0 ? Math.min(maxScore / 2, 1.0) : 0;
  
  return result;
}

/**
 * 更新情绪状态
 * @param {Object} currentState - 当前情绪状态
 * @param {Object} detectedEmotion - 检测到的情绪
 * @param {Object} context - 上下文信息
 * @returns {Object} 更新后的情绪状态
 */
function updateEmotionState(currentState, detectedEmotion, context) {
  const state = { ...currentState };
  state.interactionCount++;
  state.lastInteraction = new Date().toISOString();
  
  // 根据检测到的情绪更新
  switch (detectedEmotion.primaryEmotion) {
    case 'happy':
      state.mood = Math.min(state.mood + detectedEmotion.intensity, 10);
      state.intimacy = Math.min(state.intimacy + 1, 100);
      state.happyStreak++;
      state.angryStreak = 0;
      state.currentState = 'happy';
      state.xp += 3; // 准确互动经验
      break;
      
    case 'angry':
      state.mood = Math.max(state.mood - detectedEmotion.intensity, -10);
      state.intimacy = Math.max(state.intimacy - 2, 0);
      state.angryStreak++;
      state.happyStreak = 0;
      state.currentState = 'angry';
      state.xp += 1; // 学习经验
      break;
      
    case 'tired':
      state.mood = Math.max(state.mood - 2, -10);
      state.currentState = 'concerned';
      state.xp += 2;
      break;
      
    case 'worried':
      state.currentState = 'attentive';
      state.xp += 2;
      break;
      
    case 'sad':
      state.mood = Math.max(state.mood - 3, -10);
      state.currentState = 'supportive';
      state.xp += 3;
      break;
      
    case 'excited':
      state.mood = Math.min(state.mood + 5, 10);
      state.intimacy = Math.min(state.intimacy + 2, 100);
      state.happyStreak++;
      state.currentState = 'excited';
      state.xp += 5;
      break;
      
    default:
      // 中性情绪，缓慢恢复
      if (state.mood > 0) state.mood--;
      if (state.mood < 0) state.mood++;
      state.currentState = 'neutral';
      state.xp += 1;
  }
  
  // 连续互动奖励
  if (state.happyStreak >= 5) {
    state.xp += 10;
    state.happyStreak = 0; // 重置避免无限累加
  }
  
  return state;
}

/**
 * 检查升级
 * @param {Object} emotionState - 情绪状态
 * @returns {Object} 升级信息
 */
function checkLevelUp(emotionState) {
  const currentLevel = emotionState.level;
  const currentXP = emotionState.xp;
  
  const nextLevelXP = LevelXPTable[currentLevel];
  
  if (currentXP >= nextLevelXP && currentLevel < 10) {
    const newLevel = currentLevel + 1;
    const remainingXP = currentXP - nextLevelXP;
    
    return {
      leveledUp: true,
      newLevel,
      remainingXP,
      oldLevel: currentLevel
    };
  }
  
  return { leveledUp: false };
}

/**
 * 获取称呼
 * @param {Object} state - 情绪状态
 * @param {string} personality - 性格模板
 * @returns {string} 称呼
 */
function getTitle(state, personality = 'cheerful') {
  const template = PersonalityTemplates[personality] || PersonalityTemplates.cheerful;
  
  // 心情差或连续生气时使用正式称呼
  if (state.mood < -3 || state.angryStreak >= 2) {
    return template.formalTitle;
  }
  
  // 亲密度高时使用亲昵称呼
  if (state.intimacy >= 50) {
    return template.casualTitle;
  }
  
  return template.formalTitle;
}

/**
 * 获取问候语
 * @param {Object} state - 情绪状态
 * @param {string} personality - 性格模板
 * @returns {string} 问候语
 */
function getGreeting(state, personality = 'cheerful') {
  const template = PersonalityTemplates[personality] || PersonalityTemplates.cheerful;
  
  // 根据情绪选择问候
  if (state.currentState === 'happy' || state.currentState === 'excited') {
    return template.greetings[0] + (template.emojis[0] || '');
  }
  if (state.currentState === 'angry') {
    return template.greetings[template.greetings.length - 1]; // 最冷淡的问候
  }
  
  // 随机选择
  const greeting = template.greetings[Math.floor(Math.random() * template.greetings.length)];
  if (template.emojis.length > 0 && Math.random() > 0.5) {
    return greeting + ' ' + template.emojis[Math.floor(Math.random() * template.emojis.length)];
  }
  
  return greeting;
}

// ==================== 导出 ====================
module.exports = {
  DefaultEmotionTriggers,
  PersonalityTemplates,
  LevelXPTable,
  getEmotionState,
  saveEmotionState,
  analyzeMessageEmotion,
  updateEmotionState,
  checkLevelUp,
  getTitle,
  getGreeting
};
