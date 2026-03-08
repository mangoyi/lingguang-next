import type { NextApiRequest, NextApiResponse } from 'next'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { answer, correct_answer } = req.body
    
    if (!answer) {
      return res.status(400).json({ success: false, error: '请提供答案' })
    }

    const userAnswer = answer.trim()
    const correct = correct_answer.trim()
    
    const isCorrect = userAnswer === correct || correct.includes(userAnswer)
    
    res.status(200).json({
      correct: isCorrect,
      correct_answer: correct,
      user_answer: userAnswer,
      feedback: isCorrect ? '回答正确！🎉' : `参考答案：${correct}`
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '检查失败' })
  }
}
