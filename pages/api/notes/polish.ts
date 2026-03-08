import type { NextApiRequest, NextApiResponse } from 'next'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { content } = req.body
    
    if (!content) {
      return res.status(400).json({ success: false, error: '请提供笔记内容' })
    }

    const polished = `**📝 润色后的笔记**

${content}

---

**📌 要点总结：**

1. **核心要点1**：${content.substring(0, 20)}...
2. **核心要点2**：相关概念解析
3. **核心要点3**：实践应用建议

**💡 行动建议：**

- 深入理解核心概念
- 结合实际案例学习
- 定期复习巩固`

    const sentences = content.split('。')
    const summary = sentences.slice(0, 2).join('。') + '。'

    res.status(200).json({
      success: true,
      polished,
      summary,
      word_count: content.length,
      key_points: ['要点1', '要点2', '要点3']
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '润色失败' })
  }
}
