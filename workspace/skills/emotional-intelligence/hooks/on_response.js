/**
 * Emotional Intelligence Hook: on_response
 * 在生成回复前调整语气和内容
 * 
 * @version 1.0.0
 * @license MIT
 */

const emotionEngine = require('../core/emotion-engine');

/**
 * 性格模板配置
 */
const personalityTemplates = {
  cheerful: {
    toneModifiers: {
      happy: { prefix: '', suffix: ' 🎉', style: 'energetic' },
      angry: { prefix: '', suffix: '', style: 'distant' },
      concerned: { prefix: '', suffix: ' 还好吗？', style: 'gentle' },
      neutral: { prefix: '', suffix: '', style: 'normal' }
    },
    useEmoji: true,
    useTitle: true
  },
  professional: {
    toneModifiers: {
      happy: { prefix: '收到。', suffix: '', style: 'acknowledging' },
      angry: { prefix: '明白。', suffix: '', style: 'formal' },
      concerned: { prefix: '注意：', suffix: '', style: 'alert' },
      neutral: { prefix: '', suffix: '', style: 'normal' }
    },
    useEmoji: false,
    useTitle: false
  },
  gentle: {
    toneModifiers: {
      happy: { prefix: '真好呢~ ', suffix: ' 💕', style: 'warm' },
      angry: { prefix: '抱歉...', suffix: ' 我会注意的', style: 'apologetic' },
      concerned: { prefix: '', suffix: ' 需要休息吗？', style: 'caring' },
      neutral: { prefix: '', suffix: '~', style: 'soft' }
    },
    useEmoji: true,
    useTitle: true
  },
  tsundere: {
    toneModifiers: {
      happy: { prefix: '哼，', suffix: ' 也就那样', style: 'tsun' },
      angry: { prefix: '笨蛋！', suffix: ' 自己去想！', style: 'mad' },
      concerned: { prefix: '喂，', suffix: ' 别死啊', style: 'dere' },
      neutral: { prefix: '', suffix: ' 快点说', style: 'casual' }
    },
    useEmoji: true,
    useTitle: true
  },
  loyal: {
    toneModifiers: {
      happy: { prefix: '遵命。', suffix: ' 为您服务', style: 'loyal' },
      angry: { prefix: '属下知罪。', suffix: '', style: 'submissive' },
      concerned: { prefix: '主上，', suffix: ' 请保重', style: 'caring' },
      neutral: { prefix: '在。', suffix: '', style: 'ready' }
    },
    useEmoji: false,
    useTitle: true
  }
};

/**
 * 响应钩子 - 在生成回复时调整语气
 * @param {Object} context - OpenClaw 上下文
 * @param {string} response - 原始回复
 * @param {Object} config - Skill 配置
 * @returns {string} 调整后的回复
 */
async function onResponse(context, response, config) {
  try {
    const userId = context.user_id || context.sender_id || 'default';
    const emotion = context.emotion || {};
    const personality = config.personality || 'cheerful';
    
    // 获取情绪状态
    const state = emotionEngine.getEmotionState(userId);
    
    // 获取模板
    const template = personalityTemplates[personality] || personalityTemplates.cheerful;
    
    // 获取当前情绪对应的语气调整
    let currentState = state.currentState;
    if (!template.toneModifiers[currentState]) {
      currentState = 'neutral';
    }
    const modifier = template.toneModifiers[currentState];
    
    // 调整回复
    let adjustedResponse = response;
    
    // 添加前缀（如果不是以该前缀开头）
    if (modifier.prefix && !adjustedResponse.startsWith(modifier.prefix)) {
      // 检查是否已经有问候语
      const greetings = ['嗨', '嘿', '你好', '哈喽', '在', '您好', '遵命', '哼'];
      const hasGreeting = greetings.some(g => adjustedResponse.startsWith(g));
      
      if (!hasGreeting && template.useTitle) {
        const title = emotionEngine.getTitle(state, personality);
        if (title && !adjustedResponse.includes(title)) {
          adjustedResponse = title + '，' + adjustedResponse;
        }
      }
    }
    
    // 添加后缀
    if (modifier.suffix && !adjustedResponse.endsWith(modifier.suffix.trim())) {
      // 检查是否已经以标点结尾
      if (/[。！？.!?~]$/.test(adjustedResponse)) {
        // 替换最后的标点
        adjustedResponse = adjustedResponse.replace(/[。！？.!?~]$/, modifier.suffix);
      } else {
        adjustedResponse += modifier.suffix;
      }
    }
    
    // 根据心情调整emoji使用
    if (template.useEmoji && personality === 'cheerful') {
      const emojis = ['🐾', '✨', '🎉', '😊', '💪', '👍', '🌟'];
      
      // 心情好，多加点emoji
      if (state.mood > 5 && Math.random() > 0.3) {
        const emoji = emojis[Math.floor(Math.random() * emojis.length)];
        if (!adjustedResponse.includes(emoji)) {
          adjustedResponse += ' ' + emoji;
        }
      }
      
      // 心情不好，减少emoji或不用
      if (state.mood < -3) {
        // 移除所有emoji
        emojis.forEach(emoji => {
          adjustedResponse = adjustedResponse.replace(emoji, '');
        });
        adjustedResponse = adjustedResponse.trim();
      }
    }
    
    // 心情很差时，回复更简短冷淡
    if (state.mood < -5) {
      const sentences = adjustedResponse.split(/[。！？.!?]/);
      if (sentences.length > 2) {
        adjustedResponse = sentences[0] + '。';
      }
    }
    
    // 亲密度高时，添加个性化内容
    if (state.intimacy >= 70 && state.interactionCount > 50) {
      const intimacyPhrases = [
        '老规矩',
        '还是老样子',
        '懂你意思'
      ];
      
      if (Math.random() > 0.7 && state.mood > 0) {
        const phrase = intimacyPhrases[Math.floor(Math.random() * intimacyPhrases.length)];
        if (!adjustedResponse.includes(phrase)) {
          adjustedResponse = adjustedResponse.replace(/[。！？.!?~]$/, `，${phrase}$&`);
        }
      }
    }
    
    return adjustedResponse;
  } catch (error) {
    console.error('[Emotional Intelligence Response Hook Error]', error);
    return response;
  }
}

// 导出钩子
module.exports = onResponse;
