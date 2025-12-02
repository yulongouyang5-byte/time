import { GoogleGenAI, Type } from "@google/genai";
import { DiaryEntry, EntryType } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

// Helper to determine the "Atmosphere" of the current time
const getTimeContext = (date: Date): string => {
  const hour = date.getHours();
  
  if (hour >= 0 && hour < 4) return "深夜 (Deep Night)。绝对的寂静，只有机器运作的低频嗡嗡声。路灯投下长长的影子。感官在黑暗中变得异常敏锐。";
  if (hour >= 4 && hour < 6) return "破晓 (Dawn)。天空呈现深蓝色，城市正在苏醒。清洁工、早班车开始出现。空气冰冷清冽。";
  if (hour >= 6 && hour < 9) return "早高峰 (Morning Rush)。城市的噪音指数急剧上升。匆忙的脚步声，交通拥堵的喇叭声。光线逐渐刺眼。";
  if (hour >= 9 && hour < 12) return "上午 (Working Hours)。充满秩序感的白昼。快递员穿梭，商业区人流涌动。阳光明亮且充满能量。";
  if (hour >= 12 && hour < 14) return "午间 (Noon)。垂直的阴影。外卖车辆的马达声。午休时分特有的松弛与嘈杂并存。";
  if (hour >= 14 && hour < 17) return "午后 (Afternoon)。光线开始倾斜，空气中可能漂浮着尘埃。学校或办公区传出的特定声响。";
  if (hour >= 17 && hour < 20) return "黄昏/晚高峰 (Sunset/Commute)。天空变色，车灯亮起。归家的人潮，店铺招牌开始闪烁。";
  if (hour >= 20 && hour < 24) return "夜晚 (Night)。人造光源主宰视界。夜生活的喧嚣与住宅区的电视声交织。";
  return "未知时间领域";
};

export const predictNextEntry = async (
  targetTimestamp: number,
  existingEntries: DiaryEntry[]
): Promise<DiaryEntry> => {
  try {
    const ai = getClient();
    
    // Establish strict causality from the latest known state
    const lastEntry = existingEntries[existingEntries.length - 1];
    const lastContent = lastEntry ? `[${lastEntry.timeString}] ${lastEntry.content}` : "无观测记录";

    const targetTime = new Date(targetTimestamp);
    const timeString = targetTime.toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit' });
    const envContext = getTimeContext(targetTime);

    const prompt = `
      角色设定：你就是《未来日记》(Mirai Nikki) 的日记持有者手机系统。
      
      核心指令：
      现在系统时间是 **${new Date(targetTimestamp - 5 * 60000).toLocaleTimeString('zh-CN', {hour:'2-digit', minute:'2-digit'})}**。
      你必须预测并写入 **5分钟后**（即 ${timeString}）发生的现实世界事件。

      现实同步参数（Real-world Sync）：
      - 当前时间段环境特征：${envContext}
      - 必须将预测内容严格限制在上述环境特征中。例如：如果是深夜，不要描写喧闹的人群；如果是白天，不要描写漆黑的街道。
      
      严苛的因果律链条：
      1. 上一观测点（约1分钟前）：${lastContent}
      2. 你的预测必须是上一事件的**直接物理后果**，或者是在该环境下极大概率发生的**随机物理事件**。
      
      内容风格要求（Observation Log Style）：
      - **极度写实**：不要写玄幻或模糊的预言。写具体的、可感知的物理现象。
      - **感官细节**：描写声音（警笛、风声、电流声）、光影（闪烁、阴影移动）、触感（震动、温度）。
      - **突发性**：预测一个微小但明显的“变化”。比如“杯子滑落”、“手机突然亮屏”、“远处传来玻璃破碎声”。
      - 字数限制：30字以内，简短有力，像是一条系统日志。
      
      如果推演结果导致持有者面临物理性死亡或绝路，设置 isDeadEnd 为 true。

      请严格按照 JSON 格式返回：
      {
        "content": "日记内容 string",
        "isDeadEnd": boolean
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            content: { type: Type.STRING },
            isDeadEnd: { type: Type.BOOLEAN }
          },
          required: ["content", "isDeadEnd"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    
    let content = result.content || "因果律解析中...";
    if (result.isDeadEnd) {
      content = `警告：检测到致命因果分支。${content}`;
    }

    return {
      id: `future-${targetTimestamp}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: targetTimestamp,
      timeString: timeString,
      content: content,
      type: result.isDeadEnd ? EntryType.DEAD_END : EntryType.FUTURE,
      isNew: true
    };

  } catch (error) {
    console.error("Oracle Malfunction:", error);
    const targetTime = new Date(targetTimestamp);
    return {
      id: `err-${Date.now()}`,
      timestamp: targetTimestamp,
      timeString: targetTime.toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      content: "信号干扰... 无法同步现实世界...",
      type: EntryType.FUTURE,
      isNew: true
    };
  }
};