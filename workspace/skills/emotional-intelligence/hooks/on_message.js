/**
 * Emotional Intelligence Hook: on_message
 * 在每次用户消息时触发情绪分析
 * 
 * @version 1.0.0
 * @license MIT
 */

const emotionEngine = require('../core/emotion-engine');

/**
 * 消息钩子 - 在收到用户消息时触发
 * @param {Object} context - OpenClaw 上下文
 * @param {Object} config - Skill 配置
 * @returns {Object} 增强后的上下文
 */
async function onMessage(context, config) {
  try {
    // 获取用户信息
    const message = context.message || context.content || '';
    const userId = context.user_id || context.sender_id || 'default';
    const sessionId = context.session_id || context.sessionKey || 'default';
    
    // 获取配置参数
    const sensitivity = config.sensitivity || 3;
    const customTriggers = config.custom_triggers || {};
    
    // 加载情绪状态
    let emotionState = emotionEngine.getEmotionState(userId);
    
    // 分析消息情绪
    const detectedEmotion = emotionEngine.analyzeMessageEmotion(
      message,
      sensitivity,
      customTriggers
    );
    
    // 更新情绪状态
    emotionState = emotionEngine.updateEmotionState(
      emotionState,
      detectedEmotion,
      context
    );
    
    // 检查是否升级
    const levelUp = emotionEngine.checkLevelUp(emotionState);
    if (levelUp.leveledUp) {
      emotionState.level = levelUp.newLevel;
      emotionState.xp = levelUp.remainingXP;
      
      // 记录升级事件
      console.log(`[Emotional Intelligence] Level Up! Now Lv.${levelUp.newLevel}`);
    }
    
    // 保存状态
    emotionEngine.saveEmotionState(userId, emotionState);
    
    // 返回增强的上下文
    context.emotion = {
      state: emotionState.currentState,
      mood: emotionState.mood,
      intimacy: emotionState.intimacy,
      level: emotionState.level,
      shouldUseFormal: emotionState.mood < -3 || emotionState.angryStreak >= 2
    };
    
    return context;
  } catch (error) {
    console.error('[Emotional Intelligence Hook Error]', error);
    return context;
  }
}

// 导出钩子
module.exports = onMessage;
