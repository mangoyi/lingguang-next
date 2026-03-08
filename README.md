# 灵光智记 (Lingguang AI) - Next.js 版本

🧠 您的全能AI学习与灵感副驾

基于 AIGC 技术的智能化学习、记忆强化与灵感管理工具。

## ✨ 特点

- **全栈 Next.js** - 前后端一体，部署更简单
- **TypeScript** - 类型安全
- **Tailwind CSS** - 现代美观的 UI
- **API Routes** - 内置后端 API

## 🚀 快速开始

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建生产版本
npm run build

# 启动生产版本
npm start
```

## 📦 部署

### Vercel（推荐）
```bash
npm i -g vercel
vercel
```

### 腾讯云 CloudBase
```bash
npm i -g @cloudbase/cli
tcb deploy
```

### Docker
```bash
docker build -t lingguang-ai .
docker run -p 3000:3000 lingguang-ai
```

## 📁 项目结构

```
lingguang-next/
├── src/
│   └── app/
│       ├── api/           # API 路由
│       │   ├── quiz/      # AI背书
│       │   ├── notes/     # 智能笔记
│       │   ├── inspiration/ # 灵感捕捉
│       │   └── teacher/   # AI老师
│       ├── page.tsx       # 主页面
│       ├── layout.tsx     # 布局
│       └── globals.css    # 全局样式
├── package.json
└── README.md
```

## 🛠️ 技术栈

- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS

## 📝 License

MIT
