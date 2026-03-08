import type { NextApiRequest, NextApiResponse } from 'next'

// 提取关键术语
function extractKeyTerms(text: string): string[] {
  const years = text.match(/\b(19|20)\d{2}\b/g) || []
  const numbers = text.match(/\b\d+(\.\d+)?\b/g) || []
  return [...new Set([...years, ...numbers])].slice(0, 20)
}

// 从文本创建挖空题
function createQuizFromText(text: string) {
  const keyTerms = extractKeyTerms(text)
  const questions = []

  for (const term of keyTerms) {
    if (term && term.length > 0) {
      const questionText = text.replace(term, '_____')
      if (questionText !== text) {
        questions.push({
          question: questionText,
          answer: term,
          hint: `提示：${term.length}个字`
        })
      }
    }
  }

  return questions.slice(0, 15)
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { text } = req.body
    
    if (!text) {
      return res.status(400).json({ success: false, error: '请提供文本内容' })
    }

    const questions = createQuizFromText(text)

    res.status(200).json({
      success: true,
      questions,
      total: questions.length
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '生成失败' })
  }
}
