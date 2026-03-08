import type { NextApiRequest, NextApiResponse } from 'next'

// 内存存储
const inspirations: Map<string, any> = new Map()

function generateId() {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      const { content } = req.body
      
      if (!content) {
        return res.status(400).json({ success: false, error: '请提供灵感内容' })
      }

      const tags: string[] = []
      const keywords: Record<string, string[]> = {
        '学习': ['考研', '考试', '背书', '笔记', '学习'],
        '工作': ['会议', '项目', '客户', '方案', '工作'],
        '创意': ['想法', '灵感', '创意', '设计', '产品'],
        '生活': ['购物', '旅行', '美食', '健康', '生活']
      }

      for (const [category, words] of Object.entries(keywords)) {
        for (const word of words) {
          if (content.includes(word)) {
            if (!tags.includes(category)) tags.push(category)
            if (!tags.includes(word) && tags.length < 5) tags.push(word)
          }
        }
      }

      if (tags.length === 0) tags.push('灵感')

      const summary = content.length > 50 ? content.substring(0, 50) + '...' : content
      
      const inspiration = {
        id: generateId(),
        content,
        tags: tags.slice(0, 5),
        summary,
        created_at: new Date().toISOString()
      }

      inspirations.set(inspiration.id, inspiration)

      res.status(200).json({
        success: true,
        inspiration
      })
    } catch (error) {
      res.status(500).json({ success: false, error: '保存失败' })
    }
  } else if (req.method === 'GET') {
    const list = Array.from(inspirations.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    
    res.status(200).json({
      success: true,
      inspirations: list,
      total: list.length
    })
  } else {
    res.status(405).json({ error: 'Method not allowed' })
  }
}
