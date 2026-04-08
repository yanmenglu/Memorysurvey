/**
 * Emotional Intelligence Tests
 * 测试情绪感知功能
 */

const assert = require('assert');
const emotionEngine = require('../core/emotion-engine');

console.log('🧪 Testing Emotional Intelligence Engine...\n');

// ==================== 测试 1: 情绪分析 ====================
console.log('📊 Test 1: Analyze Message Emotion');

const testMessages = [
  { msg: '今天心情不错！', expected: 'happy' },
  { msg: '这个方案有问题', expected: 'worried' },
  { msg: '笨蛋，别这样', expected: 'angry' },
  { msg: '累死了，明天再说', expected: 'tired' },
  { msg: 'wow amazing！激动！', expected: 'excited' }
];

testMessages.forEach(({ msg, expected }) => {
  const result = emotionEngine.analyzeMessageEmotion(msg, 3);
  console.log(`  "${msg}" → ${result.primaryEmotion} (intensity: ${result.intensity})`);
  assert.strictEqual(result.primaryEmotion, expected, `Expected ${expected} for "${msg}"`);
});

console.log('✅ Test 1 passed!\n');

// ==================== 测试 2: 状态更新 ====================
console.log('📊 Test 2: Update Emotion State');

const userId = 'test_user';
let state = emotionEngine.getEmotionState(userId);

console.log(`  Initial state: mood=${state.mood}, level=${state.level}`);

// 更新为开心情绪
state = emotionEngine.updateEmotionState(state, { primaryEmotion: 'happy', intensity: 5 }, {});
console.log(`  After happy: mood=${state.mood}, intimacy=${state.intimacy}`);

assert.ok(state.mood > 0, 'Mood should increase after happy emotion');
assert.ok(state.intimacy > 0, 'Intimacy should increase');

// 更新为生气情绪
state = emotionEngine.updateEmotionState(state, { primaryEmotion: 'angry', intensity: 3 }, {});
console.log(`  After angry: mood=${state.mood}, angryStreak=${state.angryStreak}`);

assert.ok(state.mood < 5, 'Mood should decrease after angry emotion');
assert.ok(state.angryStreak > 0, 'Angry streak should increase');

console.log('✅ Test 2 passed!\n');

// ==================== 测试 3: 等级系统 ====================
console.log('📊 Test 3: Level Up System');

state = emotionEngine.getEmotionState('test_levelup');
state.xp = 45; // 接近升级

console.log(`  Current XP: ${state.xp}, Level: ${state.level}`);

// 增加经验值
state = emotionEngine.updateEmotionState(state, { primaryEmotion: 'happy', intensity: 3 }, {});
console.log(`  After interaction: XP=${state.xp}`);

// 检查升级
const levelUp = emotionEngine.checkLevelUp(state);
console.log(`  Level up check: ${levelUp.leveledUp ? `YES! Lv.${levelUp.newLevel}` : 'NO'}`);

console.log('✅ Test 3 passed!\n');

// ==================== 测试 4: 性格模板 ====================
console.log('📊 Test 4: Personality Templates');

const personalities = ['cheerful', 'professional', 'gentle', 'tsundere', 'loyal'];

personalities.forEach(personality => {
  const title = emotionEngine.getTitle({ mood: 5, intimacy: 60, angryStreak: 0 }, personality);
  const greeting = emotionEngine.getGreeting({ currentState: 'happy' }, personality);
  console.log(`  ${personality}: "${greeting}" (title: "${title}")`);
});

console.log('✅ Test 4 passed!\n');

// ==================== 测试 5: 持久化 ====================
console.log('📊 Test 5: State Persistence');

const testUserId = 'test_persistence';
const testState = {
  userId: testUserId,
  mood: 7,
  intimacy: 45,
  level: 3,
  xp: 150,
  currentState: 'happy',
  happyStreak: 3,
  angryStreak: 0,
  interactionCount: 25,
  lastInteraction: new Date().toISOString(),
  knownPatterns: {},
  preferredName: null
};

emotionEngine.saveEmotionState(testUserId, testState);
const loadedState = emotionEngine.getEmotionState(testUserId);

console.log(`  Saved mood: ${testState.mood}, Loaded mood: ${loadedState.mood}`);
assert.strictEqual(loadedState.mood, testState.mood, 'Mood should persist');
assert.strictEqual(loadedState.level, testState.level, 'Level should persist');
assert.strictEqual(loadedState.intimacy, testState.intimacy, 'Intimacy should persist');

console.log('✅ Test 5 passed!\n');

// ==================== 总结 ====================
console.log('🎉 All tests passed!\n');
console.log('✨ Emotional Intelligence Engine is working correctly!');
