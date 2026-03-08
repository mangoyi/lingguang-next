import type { NextApiRequest, NextApiResponse } from 'next'

const inspirations: Map<string, any> = new Map()

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { id } = req.query
    const idStr = Array.isArray(id) ? id[0] : id
    
    if (!idStr || !inspirations.has(idStr)) {
      return res.status(404).json({ success: false, error: '灵感不存在' })
    }

    const inspiration = inspirations.get(idStr)
    
    const expansions = [
      {
        direction: '扩展方向1',
        content: `基于「${inspiration.summary}」，可以从${inspiration.tags[0] || '某个角度'}深入展开...`,
        suggestions: ['角度A', '角度B', '角度C']
      },
      {
        direction: '扩展方向2',
        content: '从另一个维度来看，这个问题还可以理解为...',
        suggestions: ['视角X', '视角Y', '视角Z']
      },
      {
        direction: '扩展方向3',
        content: '如果结合实际应用场景，可以考虑...',
        suggestions: ['场景1', '场景2', '场景3']
      }
    ]

    inspiration.expansions = expansions

    res.status(200).json({
      success: true,
      original: inspiration,
      expansions
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '延展失败' })
  }
}
