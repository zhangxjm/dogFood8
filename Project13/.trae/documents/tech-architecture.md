## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A[Next.js App Router] --> B[3D虚拟教室 - Three.js/R3F]
        A --> C[WebRTC音视频]
        A --> D[Service Worker离线缓存]
    end
    subgraph "API层"
        E[Next.js API Routes] --> F[Socket.IO信令服务器]
        F --> G[WebRTC SFU/转发]
    end
    subgraph "数据层"
        H[SQLite - better-sqlite3] --> I[课程/用户/答题数据]
        J[Upstash Redis] --> K[边缘缓存/会话/限流]
    end
    subgraph "AI分析层"
        L[行为分析引擎] --> M[课堂报告生成]
        L --> N[注意力检测]
    end
    A --> E
    C --> F
    E --> H
    E --> J
    E --> L
```

## 2. 技术说明
- 前端：Next.js 14 (App Router) + TypeScript + Tailwind CSS
- 3D渲染：Three.js + @react-three/fiber + @react-three/drei + @react-three/postprocessing
- 实时通信：WebRTC (simple-peer) + Socket.IO 信令
- 后端：Next.js API Routes + Express (信令服务器)
- 数据库：SQLite (better-sqlite3)
- 缓存：Upstash Redis (边缘缓存/会话管理/限流)
- 离线支持：Service Worker + IndexedDB
- 状态管理：Zustand
- 动画：Framer Motion
- 图表：Recharts
- 图标：lucide-react

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 首页/大厅 |
| /classroom/[id] | 3D虚拟教室 |
| /tools | 虚拟教具中心 |
| /quiz/[id] | 在线答题 |
| /analytics | 学习数据中心 |
| /courses | 课程管理 |
| /profile | 个人中心 |
| /login | 登录页 |
| /register | 注册页 |

## 4. API定义

### 4.1 认证相关
```typescript
POST /api/auth/register
  Request: { email: string; password: string; name: string; role: "student" | "teacher" }
  Response: { user: User; token: string }

POST /api/auth/login
  Request: { email: string; password: string }
  Response: { user: User; token: string }

GET /api/auth/me
  Headers: { Authorization: "Bearer <token>" }
  Response: { user: User }
```

### 4.2 课程相关
```typescript
GET /api/courses
  Response: { courses: Course[] }

POST /api/courses
  Request: { title: string; description: string; scheduledAt: string }
  Response: { course: Course }

GET /api/courses/:id
  Response: { course: CourseDetail }

POST /api/courses/:id/join
  Response: { classroom: ClassroomInfo }

GET /api/courses/:id/progress
  Response: { progress: LearningProgress }
```

### 4.3 答题相关
```typescript
POST /api/quiz
  Request: { courseId: string; questions: Question[] }
  Response: { quiz: Quiz }

POST /api/quiz/:id/answer
  Request: { answers: Answer[] }
  Response: { result: QuizResult }

GET /api/quiz/:id/stats
  Response: { stats: QuizStats }
```

### 4.4 数据分析
```typescript
GET /api/analytics/overview
  Response: { overview: AnalyticsOverview }

GET /api/analytics/behavior
  Response: { behaviors: BehaviorData[] }

GET /api/analytics/ai-report/:courseId
  Response: { report: AIReport }
```

### 4.5 教具相关
```typescript
GET /api/tools
  Response: { tools: Tool[] }

POST /api/tools/:id/state
  Request: { state: ToolState }
  Response: { success: boolean }
```

## 5. 服务器架构图

```mermaid
graph LR
    subgraph "Next.js服务 (端口3000)"
        A[App Router页面] --> B[API Routes]
        B --> C[Service层]
        C --> D[Repository层]
        D --> E[SQLite数据库]
        C --> F[Upstash Redis]
    end
    subgraph "信令服务器 (端口3001)"
        G[Socket.IO Server] --> H[WebRTC信令]
        G --> I[房间管理]
        G --> J[用户状态同步]
    end
    subgraph "浏览器客户端"
        K[Next.js前端] --> L[Three.js 3D渲染]
        K --> M[WebRTC Peer]
        K --> N[Service Worker]
    end
    K -->|HTTP/WS| A
    M -->|信令| G
```

## 6. 数据模型

### 6.1 数据模型定义
```mermaid
erDiagram
    "User" ||--o{ "CourseEnrollment" : "enrolls"
    "User" ||--o{ "QuizAnswer" : "submits"
    "User" ||--o{ "LearningRecord" : "has"
    "Course" ||--o{ "CourseEnrollment" : "contains"
    "Course" ||--o{ "Quiz" : "has"
    "Course" ||--o{ "ClassroomSession" : "has"
    "Course" ||--o{ "LearningRecord" : "has"
    "Quiz" ||--o{ "QuizAnswer" : "receives"
    "Quiz" ||--o{ "Question" : "contains"
    "ClassroomSession" ||--o{ "BehaviorData" : "records"
    "Tool" ||--o{ "ToolState" : "has"

    "User" {
        int id PK
        string email
        string password_hash
        string name
        string role
        string avatar
        datetime created_at
    }
    "Course" {
        int id PK
        string title
        string description
        int teacher_id FK
        string status
        datetime scheduled_at
        string cover_image
        string cache_key
    }
    "CourseEnrollment" {
        int id PK
        int user_id FK
        int course_id FK
        float progress
        datetime enrolled_at
    }
    "Quiz" {
        int id PK
        int course_id FK
        string title
        int duration
        datetime created_at
    }
    "Question" {
        int id PK
        int quiz_id FK
        string content
        string type
        string options
        string answer
        int order_num
    }
    "QuizAnswer" {
        int id PK
        int quiz_id FK
        int user_id FK
        string answers
        float score
        int time_spent
        datetime submitted_at
    }
    "ClassroomSession" {
        int id PK
        int course_id FK
        datetime started_at
        datetime ended_at
        int participant_count
        string recording_url
    }
    "BehaviorData" {
        int id PK
        int session_id FK
        int user_id FK
        string behavior_type
        float duration
        string metadata
        datetime recorded_at
    }
    "LearningRecord" {
        int id PK
        int user_id FK
        int course_id FK
        float progress
        int time_spent
        string last_position
        datetime last_accessed
    }
    "Tool" {
        int id PK
        string name
        string type
        string config
    }
    "ToolState" {
        int id PK
        int tool_id FK
        int session_id FK
        string state
        datetime updated_at
    }
```

### 6.2 数据定义语言
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('student', 'teacher', 'admin')),
    avatar TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    teacher_id INTEGER NOT NULL REFERENCES users(id),
    status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'live', 'ended', 'archived')),
    scheduled_at DATETIME,
    cover_image TEXT,
    cache_key TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE course_enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    course_id INTEGER NOT NULL REFERENCES courses(id),
    progress REAL DEFAULT 0,
    enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id)
);

CREATE TABLE quizzes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL REFERENCES courses(id),
    title TEXT NOT NULL,
    duration INTEGER DEFAULT 300,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quiz_id INTEGER NOT NULL REFERENCES quizzes(id),
    content TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('single', 'multiple', 'truefalse', 'short')),
    options TEXT,
    answer TEXT NOT NULL,
    order_num INTEGER DEFAULT 0
);

CREATE TABLE quiz_answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quiz_id INTEGER NOT NULL REFERENCES quizzes(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    answers TEXT NOT NULL,
    score REAL DEFAULT 0,
    time_spent INTEGER DEFAULT 0,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE classroom_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL REFERENCES courses(id),
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    ended_at DATETIME,
    participant_count INTEGER DEFAULT 0,
    recording_url TEXT
);

CREATE TABLE behavior_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES classroom_sessions(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    behavior_type TEXT NOT NULL,
    duration REAL DEFAULT 0,
    metadata TEXT,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE learning_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    course_id INTEGER NOT NULL REFERENCES courses(id),
    progress REAL DEFAULT 0,
    time_spent INTEGER DEFAULT 0,
    last_position TEXT,
    last_accessed DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id)
);

CREATE TABLE tools (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    config TEXT
);

CREATE TABLE tool_states (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tool_id INTEGER NOT NULL REFERENCES tools(id),
    session_id INTEGER NOT NULL REFERENCES classroom_sessions(id),
    state TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_courses_teacher ON courses(teacher_id);
CREATE INDEX idx_enrollments_user ON course_enrollments(user_id);
CREATE INDEX idx_enrollments_course ON course_enrollments(course_id);
CREATE INDEX idx_quizzes_course ON quizzes(course_id);
CREATE INDEX idx_questions_quiz ON questions(quiz_id);
CREATE INDEX idx_answers_quiz_user ON quiz_answers(quiz_id, user_id);
CREATE INDEX idx_sessions_course ON classroom_sessions(course_id);
CREATE INDEX idx_behavior_session ON behavior_data(session_id);
CREATE INDEX idx_behavior_user ON behavior_data(user_id);
CREATE INDEX idx_learning_user ON learning_records(user_id);
CREATE INDEX idx_learning_course ON learning_records(course_id);
```

## 7. 端口规划
| 服务 | 端口 | 说明 |
|------|------|------|
| Next.js 应用 | 3000 | 前端页面 + API Routes |
| Socket.IO 信令服务器 | 3001 | WebRTC信令 + 实时通信 |
| Upstash Redis | - | 云服务，无需本地端口 |
| SQLite | - | 文件数据库，无需端口 |

## 8. Docker配置
| 镜像 | 用途 | 端口映射 |
|------|------|----------|
| node:20-alpine | 应用运行环境 | 3000:3000, 3001:3001 |
| redis:7-alpine | 本地Redis(Upstash备用) | 6379:6379 |
