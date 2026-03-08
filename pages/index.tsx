import { useState } from 'react'

// Types
interface QuizQuestion {
  question: string
  answer: string
  hint?: string
}

interface MindmapBranch {
  title: string
  content: string
}

interface Mindmap {
  root: string
  branches: MindmapBranch[]
}

interface Inspiration {
  id: string
  content: string
  tags: string[]
  summary: string
  created_at: string
  expansions?: Expansion[]
}

interface Expansion {
  direction: string
  content: string
  suggestions: string[]
}

export default function Home() {
  const [activeTab, setActiveTab] = useState('memorize')
  const [notesSubTab, setNotesSubTab] = useState<'mindmap' | 'polish' | null>(null)
  const [memorizeText, setMemorizeText] = useState('')
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [quizResults, setQuizResults] = useState<Record<number, { correct: boolean; feedback: string }>>({})
  
  // 笔记
  const [mindmapText, setMindmapText] = useState('')
  const [mindmapTitle, setMindmapTitle] = useState('')
  const [mindmap, setMindmap] = useState<Mindmap | null>(null)
  const [polishText, setPolishText] = useState('')
  const [polishedResult, setPolishedResult] = useState<string | null>(null)
  
  // 灵感
  const [inspirationText, setInspirationText] = useState('')
  const [inspirations, setInspirations] = useState<Inspiration[]>([])
  
  // AI老师
  const [concept, setConcept] = useState('')
  const [selectedPersona, setSelectedPersona] = useState('default')
  const [explanation, setExplanation] = useState<string | null>(null)
  
  // 加载状态
  const [loading, setLoading] = useState(false)

  // 生成挖空题
  const generateQuiz = async () => {
    if (!memorizeText.trim()) {
      alert('请输入需要背诵的文本')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: memorizeText })
      })
      const data = await res.json()
      if (data.success) {
        setQuestions(data.questions)
        setQuizResults({})
      }
    } catch (e) {
      // 客户端fallback
      const years = memorizeText.match(/\b(19|20)\d{2}\b/g) || []
      const numbers = memorizeText.match(/\b\d+(\.\d+)?\b/g) || []
      const keyTerms = [...new Set([...years, ...numbers])].slice(0, 15)
      const qs = keyTerms.map(term => ({
        question: memorizeText.replace(term, '_____'),
        answer: term,
        hint: `提示：${term.length}个字`
      }))
      setQuestions(qs)
      setQuizResults({})
    }
    setLoading(false)
  }

  // 检查答案
  const checkAnswer = async (index: number) => {
    const input = document.getElementById(`answer-${index}`) as HTMLInputElement
    const userAnswer = input.value
    const question = questions[index]
    const isCorrect = userAnswer === question.answer || question.answer.includes(userAnswer)
    setQuizResults(prev => ({ 
      ...prev, 
      [index]: { 
        correct: isCorrect, 
        feedback: isCorrect ? '回答正确！🎉' : `参考答案：${question.answer}` 
      } 
    }))
  }

  // 生成思维导图
  const generateMindmap = async () => {
    if (!mindmapText.trim()) {
      alert('请输入文章内容')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/notes/mindmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: mindmapText, title: mindmapTitle || '思维导图' })
      })
      const data = await res.json()
      if (data.success) {
        setMindmap(data.mindmap)
      }
    } catch (e) {
      const paragraphs = mindmapText.split('\n').filter(p => p.trim())
      setMindmap({
        root: mindmapTitle || '思维导图',
        branches: paragraphs.slice(0, 6).map((p, i) => ({
          title: p.substring(0, 30) + (p.length > 30 ? '...' : ''),
          content: p
        }))
      })
    }
    setLoading(false)
  }

  // 润色笔记
  const polishNote = async () => {
    if (!polishText.trim()) {
      alert('请输入笔记内容')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/notes/polish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: polishText })
      })
      const data = await res.json()
      if (data.success) {
        setPolishedResult(data.polished)
      }
    } catch (e) {
      setPolishedResult(`**润色后的笔记**\n\n${polishText}\n\n---\n\n**要点总结：**\n1. 核心要点1\n2. 核心要点2\n3. 核心要点3`)
    }
    setLoading(false)
  }

  // 捕捉灵感
  const captureInspiration = async () => {
    if (!inspirationText.trim()) {
      alert('请输入灵感内容')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/inspiration/capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: inspirationText })
      })
      const data = await res.json()
      if (data.success) {
        setInspirations([data.inspiration, ...inspirations])
        setInspirationText('')
      }
    } catch (e) {
      const newInspiration: Inspiration = {
        id: Date.now().toString(),
        content: inspirationText,
        tags: ['灵感'],
        summary: inspirationText.substring(0, 50),
        created_at: new Date().toISOString()
      }
      setInspirations([newInspiration, ...inspirations])
      setInspirationText('')
    }
    setLoading(false)
  }

  // 灵感碰撞
  const expandInspiration = async (id: string) => {
    try {
      const res = await fetch(`/api/inspiration/${id}/expand`, { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        setInspirations(inspirations.map(i => i.id === id ? data.original : i))
        let text = '\n\n💡 AI延展建议：\n'
        data.expansions.forEach((exp: Expansion, i: number) => {
          text += `\n${i + 1}. ${exp.direction}：${exp.content}\n`
        })
        alert(text)
      }
    } catch (e) {
      alert('灵感碰撞功能需要后端支持')
    }
  }

  // AI老师讲解
  const explainConcept = async () => {
    if (!concept.trim()) {
      alert('请输入要讲解的概念')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/teacher/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concept, persona: selectedPersona })
      })
      const data = await res.json()
      if (data.success) {
        setExplanation(data.explanation)
      }
    } catch (e) {
      const explanations: Record<string, string> = {
        default: `关于【${concept}】，让我来为你详细讲解...\n\n**核心要点：**\n1. ${concept}是某个领域的重要概念\n2. 它通常用于描述...\n3. 在实际应用中，需要注意...`,
        guodegang: `这么说吧，${concept}就好比...\n\n您各位想想，是不是这么个理儿？`,
        grandma: `孩子，${concept}啊，就跟咱们做饭似的...\n\n你看看，是不是这个理儿？`,
        professor: `从学术角度而言，${concept}是指...\n\n**理论框架：**\n1. 定义与范畴\n2. 理论发展脉络\n3. 研究方法论\n4. 实践应用`
      }
      setExplanation(explanations[selectedPersona] || explanations.default)
    }
    setLoading(false)
  }

  const tabs = [
    { id: 'memorize', label: 'AI背书', icon: '📚' },
    { id: 'notes', label: '智能笔记', icon: '📝' },
    { id: 'inspiration', label: '灵感捕捉', icon: '💡' },
    { id: 'teacher', label: 'AI老师', icon: '🎓' },
  ]

  const personas = [
    { id: 'default', name: 'AI老师', style: '专业、耐心', avatar: '👨‍🏫' },
    { id: 'guodegang', name: '郭德纲', style: '相声风格、幽默', avatar: '🎭' },
    { id: 'grandma', name: '老奶奶', style: '通俗易懂、亲切', avatar: '👵' },
    { id: 'professor', name: '教授', style: '学术严谨', avatar: '🎓' },
  ]

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="text-center py-10 px-4 text-white">
        <h1 className="text-4xl font-bold mb-2">🧠 灵光智记</h1>
        <p className="text-lg opacity-90">您的全能AI学习与灵感副驾</p>
        <div className="inline-block bg-white/20 px-5 py-2 rounded-full mt-4 text-sm font-medium">
          碎片灵感不丢失，硬核知识轻松记
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 pb-10">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          {/* Tabs */}
          <div className="flex bg-gray-50 border-b border-gray-200 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 text-sm font-medium whitespace-nowrap transition-all border-b-3 ${
                  activeTab === tab.id
                    ? 'text-indigo-600 border-indigo-600 bg-white'
                    : 'text-gray-500 border-transparent hover:text-indigo-600'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6">
            {/* AI背书 */}
            {activeTab === 'memorize' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    📄 输入需要背诵的文本
                  </label>
                  <textarea
                    value={memorizeText}
                    onChange={e => setMemorizeText(e.target.value)}
                    placeholder="粘贴你的学习材料、笔记、教材内容..."
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
                    rows={6}
                  />
                </div>
                <button
                  onClick={generateQuiz}
                  disabled={loading}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-all disabled:opacity-50"
                >
                  🎯 生成挖空题
                </button>

                {questions.length > 0 && (
                  <div className="mt-6">
                    <div className="bg-indigo-50 rounded-xl p-4 mb-4 inline-block">
                      <span className="text-indigo-700 font-semibold">共 {questions.length} 道题</span>
                    </div>
                    <div className="space-y-4">
                      {questions.map((q, i) => (
                        <div key={i} className="bg-gray-50 rounded-xl p-5">
                          <p className="font-medium mb-3">第{i + 1}题：{q.question}</p>
                          <div className="flex gap-3">
                            <input
                              id={`answer-${i}`}
                              type="text"
                              placeholder="请输入答案"
                              className="flex-1 p-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500"
                            />
                            <button
                              onClick={() => checkAnswer(i)}
                              className="bg-gray-200 text-gray-700 px-5 py-2 rounded-lg font-medium hover:bg-gray-300 transition-all"
                            >
                              检查
                            </button>
                          </div>
                          {quizResults[i] && (
                            <div className={`mt-3 p-3 rounded-lg ${
                              quizResults[i].correct ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {quizResults[i].feedback}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 智能笔记 */}
            {activeTab === 'notes' && (
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <button
                    onClick={() => {
                      setNotesSubTab('mindmap')
                      setActiveTab('notes')
                      setMindmapText(polishText)
                    }}
                    className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-2xl text-left hover:shadow-lg transition-all border-2 border-transparent hover:border-indigo-300"
                  >
                    <div className="text-3xl mb-3">🗺️</div>
                    <h3 className="font-semibold text-gray-800 mb-1">一键思维导图</h3>
                    <p className="text-sm text-gray-500">AI提取核心大纲，生成可编辑思维导图</p>
                  </button>
                  <button
                    onClick={() => {
                      setNotesSubTab('polish')
                      setActiveTab('notes')
                      setPolishText(mindmapText)
                    }}
                    className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl text-left hover:shadow-lg transition-all border-2 border-transparent hover:border-green-300"
                  >
                    <div className="text-3xl mb-3">✨</div>
                    <h3 className="font-semibold text-gray-800 mb-1">AI笔记润色</h3>
                    <p className="text-sm text-gray-500">自动排版、提炼要点</p>
                  </button>
                </div>

                {activeTab === 'notes' && notesSubTab === 'mindmap' && (
                  <div className="space-y-4">
                    <textarea
                      value={mindmapText}
                      onChange={e => setMindmapText(e.target.value)}
                      placeholder="粘贴长篇文章或课堂笔记..."
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-indigo-500"
                      rows={6}
                    />
                    <input
                      type="text"
                      value={mindmapTitle}
                      onChange={e => setMindmapTitle(e.target.value)}
                      placeholder="给思维导图起个标题"
                      className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500"
                    />
                    <button
                      onClick={generateMindmap}
                      disabled={loading}
                      className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50"
                    >
                      🗺️ 生成思维导图
                    </button>
                  </div>
                )}

                {activeTab === 'notes' && notesSubTab === 'polish' && (
                  <div className="space-y-4">
                    <textarea
                      value={polishText}
                      onChange={e => setPolishText(e.target.value)}
                      placeholder="粘贴你的课堂笔记草稿..."
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-indigo-500"
                      rows={6}
                    />
                    <button
                      onClick={polishNote}
                      disabled={loading}
                      className="bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 disabled:opacity-50"
                    >
                      ✨ 润色笔记
                    </button>
                  </div>
                )}

                {loading && (
                  <div className="text-center py-8">
                    <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-gray-200 border-t-indigo-600"></div>
                    <p className="text-gray-500 mt-2">AI正在处理...</p>
                  </div>
                )}

                {mindmap && (
                  <div className="bg-gray-50 rounded-2xl p-6 mt-4">
                    <div className="bg-indigo-600 text-white rounded-xl px-5 py-3 font-semibold mb-4">
                      {mindmap.root}
                    </div>
                    <div className="space-y-3 ml-4">
                      {mindmap.branches.map((branch, i) => (
                        <div key={i} className="bg-white rounded-lg p-4 border-l-4 border-green-500 shadow-sm">
                          <p className="font-medium">{i + 1}. {branch.title}</p>
                          <p className="text-gray-500 text-sm mt-1">{branch.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {polishedResult && (
                  <div className="bg-green-50 rounded-2xl p-6 mt-4">
                    <h4 className="text-green-800 font-semibold mb-3">✨ 润色结果</h4>
                    <pre className="whitespace-pre-wrap text-gray-700 leading-relaxed">{polishedResult}</pre>
                  </div>
                )}
              </div>
            )}

            {/* 灵感捕捉 */}
            {activeTab === 'inspiration' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    💡 记录你的灵感
                  </label>
                  <textarea
                    value={inspirationText}
                    onChange={e => setInspirationText(e.target.value)}
                    placeholder="记录你的灵感、想法、创意...AI会自动识别关键内容、打标签、提炼核心要点"
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-indigo-500"
                    rows={4}
                  />
                </div>
                <button
                  onClick={captureInspiration}
                  disabled={loading}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50"
                >
                  💾 存入灵感库
                </button>

                <div className="mt-8">
                  <h3 className="font-semibold text-gray-800 mb-4">📚 我的灵感库</h3>
                  {inspirations.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                      <div className="text-5xl mb-3">💭</div>
                      <p>暂无灵感记录<br />记录你的第一个灵感吧！</p>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-4">
                      {inspirations.map(insp => (
                        <div key={insp.id} className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                          <div className="flex flex-wrap gap-2 mb-3">
                            {insp.tags.map(tag => (
                              <span key={tag} className="px-3 py-1 bg-indigo-100 text-indigo-600 rounded-full text-xs">
                                {tag}
                              </span>
                            ))}
                          </div>
                          <p className="text-gray-700 mb-3">{insp.content}</p>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-400">
                              {new Date(insp.created_at).toLocaleString('zh-CN')}
                            </span>
                            <button
                              onClick={() => expandInspiration(insp.id)}
                              className="text-indigo-600 text-sm font-medium hover:underline"
                            >
                              💡 灵感碰撞
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* AI老师 */}
            {activeTab === 'teacher' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    🎓 选择讲解风格
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {personas.map(p => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedPersona(p.id)}
                        className={`p-4 rounded-xl text-center transition-all ${
                          selectedPersona === p.id
                            ? 'bg-indigo-100 border-2 border-indigo-500'
                            : 'bg-gray-50 border-2 border-transparent hover:border-gray-200'
                        }`}
                      >
                        <div className="text-3xl mb-2">{p.avatar}</div>
                        <div className="font-medium text-gray-800">{p.name}</div>
                        <div className="text-xs text-gray-500">{p.style}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    📖 输入要讲解的概念
                  </label>
                  <input
                    type="text"
                    value={concept}
                    onChange={e => setConcept(e.target.value)}
                    placeholder="例如：相对论、供给侧改革、蛋白质合成..."
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-indigo-500"
                  />
                </div>

                <button
                  onClick={explainConcept}
                  disabled={loading}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50"
                >
                  📚 开始讲解
                </button>

                {explanation && (
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl p-6 mt-4 border border-blue-200">
                    <h4 className="text-blue-800 font-semibold mb-3">📖 讲解内容</h4>
                    <pre className="whitespace-pre-wrap text-blue-900 leading-relaxed">{explanation}</pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
