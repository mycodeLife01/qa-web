# QA Agent Frontend

一个优雅、现代的智能问答系统前端应用，与基于 Go 的后端 API 完全集成。

## 🌟 特性

- **🎨 现代化设计**：基于 Tailwind CSS 的精美 UI，支持响应式布局
- **🔐 用户认证**：完整的注册、登录、JWT 认证系统
- **📄 文档管理**：支持上传、删除、查看文件列表
- **🤖 AI 智能问答**：与后端 AI 服务集成，提供智能文档问答
- **💬 聊天界面**：优雅的实时对话界面，支持历史记录
- **📱 移动端适配**：完全响应式设计，支持各种设备
- **🚀 高性能**：基于 Next.js 14 和 React 19，提供卓越性能

## 🛠️ 技术栈

- **框架**：Next.js 14 (App Router)
- **UI 库**：React 19, Tailwind CSS
- **状态管理**：React Context API
- **表单处理**：React Hook Form + Zod
- **HTTP 客户端**：Axios
- **图标**：Lucide React
- **类型检查**：TypeScript

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 环境配置

创建 `.env.local` 文件并配置环境变量：

```env
# 后端API基础URL
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080

# 应用配置
NEXT_PUBLIC_APP_NAME=QA Agent
NEXT_PUBLIC_APP_VERSION=1.0.0
```

### 启动开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看应用。

## 📁 项目结构

```
src/
├── app/                    # Next.js App Router 页面
│   ├── chat/              # 聊天页面
│   ├── history/           # 历史记录页面
│   ├── login/             # 登录页面
│   ├── register/          # 注册页面
│   ├── upload/            # 文档上传页面
│   ├── globals.css        # 全局样式
│   ├── layout.tsx         # 根布局
│   └── page.tsx           # 首页
├── components/            # React 组件
│   ├── ui/               # 基础 UI 组件
│   └── layout/           # 布局组件
├── contexts/             # React Context
│   └── AuthContext.tsx   # 认证状态管理
└── lib/                  # 工具函数和API客户端
    ├── api.ts            # API 客户端
    └── utils.ts          # 工具函数
```

## 🔗 API 集成

应用与以下后端 API 端点集成：

### 认证相关
- `POST /auth/login` - 用户登录
- `POST /auth/register` - 用户注册
- `POST /auth/logout` - 用户登出
- `GET /auth/refresh_token` - 刷新令牌

### 文件管理
- `POST /file/upload` - 上传文件
- `GET /file/list` - 获取用户文件列表
- `DELETE /file/delete` - 删除文件

### AI 问答
- `POST /ai/ask` - AI 问答

### 用户管理
- `GET /user/all` - 获取所有用户
- `GET /user/find` - 查找用户
- `POST /user/add` - 添加用户
- `PUT /user/update` - 更新用户
- `DELETE /user/remove` - 删除用户

## 🎨 UI 组件

### 基础组件
- `Button` - 按钮组件，支持多种样式和尺寸
- `Input` - 输入框组件
- `Card` - 卡片组件
- `Textarea` - 文本域组件
- `Loading` - 加载状态组件

### 布局组件
- `Navbar` - 导航栏，支持响应式菜单
- `Footer` - 页脚组件

## 📱 功能特性

### 用户认证
- 用户注册（用户名、邮箱、密码验证）
- 用户登录（JWT 认证）
- 自动 token 刷新
- 受保护的路由

### 文档管理
- 支持拖拽上传文件
- 文件类型验证
- 文件大小限制（50MB）
- 文件列表展示
- 文件删除功能

### AI 聊天
- 实时对话界面
- 消息历史记录
- 复制消息功能
- 响应式聊天界面

### 历史记录
- 聊天历史查看
- 搜索和筛选功能
- 统计信息展示

## 🌐 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## 📝 开发脚本

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm start

# 运行 ESLint
npm run lint
```

## 🔧 配置说明

### Tailwind CSS 配置
- 支持自定义主题色彩
- 响应式断点配置
- 自定义动画

### TypeScript 配置
- 严格类型检查
- 路径别名配置
- Next.js 类型支持

## 🚀 部署

### Vercel (推荐)
1. 将代码推送到 GitHub
2. 在 Vercel 中导入项目
3. 配置环境变量
4. 自动部署

### 其他平台
```bash
npm run build
npm start
```

## 🤝 贡献

欢迎提交 Issues 和 Pull Requests！

## 📄 许可证

MIT License

## 📞 支持

如有问题，请提交 Issue 或联系开发团队。