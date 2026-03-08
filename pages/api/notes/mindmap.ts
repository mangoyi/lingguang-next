import type { NextApiRequest, NextApiResponse } from 'next'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { text, title = '思维导图' } = req.body
    
    if (!text) {
      return res.status(400).json({ success: false, error: '请提供文本内容' })
    }

    const paragraphs = text.split('\n').filter((p: string) => p.trim())
    
    const mindmap = {
      root: title,
      branches: paragraphs.slice(0, 6).map((p: string, i: number) => ({
        title: p.substring(0, 30) + (p.length > 30 ? '...' : ''),
        content: p
      }))
    }

    res.status(200).json({
      success: true,
      mindmap,
      title
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '生成失败' })
  }
}
