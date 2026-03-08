import type { NextApiRequest, NextApiResponse } from 'next'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { concept, persona = 'default' } = req.body
    
    if (!concept) {
      return res.status(400).json({ success: false, error: '请提供要讲解的概念' })
    }

    const personas: Record<string, { name: string; style: string }> = {
      default: { name: 'AI老师', style: '专业、耐心' },
      guodegang: { name: '郭德纲', style: '相声风格、幽默' },
      grandma: { name: '老奶奶', style: '通俗易懂、亲切' },
      professor: { name: '教授', style: '学术严谨' }
    }

    const p = personas[persona] || personas.default

    const explanations: Record<string, string> = {
      default: `关于【${concept}】，让我来为你详细讲解...\n\n**核心要点：**\n1. ${concept}是某个领域的重要概念\n2. 它通常用于描述...\n3. 在实际应用中，需要注意...\n\n**记忆技巧：**\n可以将${concept}与生活中的例子联系起来记忆。`,
      guodegang: `这么说吧，${concept}就好比...\n\n您各位想想，是不是这么个理儿？\n\n**通俗理解：**\n${concept}啊，就是那么回事儿，您明儿个跟人聊天也能用上。`,
      grandma: `孩子，${concept}啊，就跟咱们做饭似的...\n\n你看看，是不是这个理儿？\n\n**奶奶的话：**\n咱不用懂那么多，会用就行。`,
      professor: `从学术角度而言，${concept}是指...\n\n**理论框架：**\n1. 定义与范畴\n2. 理论发展脉络\n3. 研究方法论\n4. 实践应用\n\n**学术建议：**\n建议阅读相关经典文献深化理解。`
    }

    res.status(200).json({
      success: true,
      persona: p,
      explanation: explanations[persona] || explanations.default,
      concept
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '讲解失败' })
  }
}
