# Spec Kit 使用示例

本文档提供完整的 Spec Kit 使用示例，展示从零开始构建一个照片相册应用的全过程。

## 📸 示例项目: 照片相册管理应用

### 项目背景

构建一个帮助用户组织照片的应用，支持：
- 创建、编辑、删除相册
- 按日期分组相册
- 拖拽重新组织相册
- 平铺式照片预览

---

## Step 1: 初始化项目

```bash
# 使用 Specify CLI 初始化
specify init photo-album-app --ai claude

# 进入项目目录
cd photo-album-app

# 启动 Claude Code
claude
```

---

## Step 2: 建立项目原则

在 Claude Code 中运行：

```
/speckit.constitution Create principles focused on:
- Code quality: Clean architecture, separation of concerns, modular design
- Testing standards: Unit tests for all components, integration tests for data layer
- User experience: Responsive design, drag-and-drop interactions, fast loading
- Performance: Initial load < 2s, drag-and-drop < 100ms response time
- Data privacy: All data stored locally, no cloud uploads
```

**生成的 constitution.md 示例**:

```markdown
# Photo Album App - Project Constitution

## Core Principles

### 1. Code Quality
- **Clean Architecture**: Separate UI, business logic, and data layers
- **Modular Design**: Each feature in its own module
- **Type Safety**: Use TypeScript for type checking
- **Code Review**: All code must be reviewed before merge

### 2. Testing Standards
- **Unit Tests**: Minimum 80% code coverage
- **Integration Tests**: All API endpoints tested
- **E2E Tests**: Critical user flows tested with Playwright
- **Performance Tests**: Load testing for 1000+ photos

### 3. User Experience
- **Responsive Design**: Mobile-first, supports all screen sizes
- **Accessibility**: WCAG 2.1 AA compliance
- **Interactions**: Smooth animations, < 100ms response time
- **Feedback**: Visual feedback for all user actions

### 4. Performance
- **Load Time**: Initial app load < 2s on 3G
- **Image Loading**: Lazy loading with progressive enhancement
- **Memory**: Efficient memory usage for large photo collections
- **Caching**: Smart caching for frequently accessed photos

### 5. Data Privacy
- **Local Storage**: All data stored on user's device
- **No Cloud Uploads**: Photos never leave the device
- **Export/Import**: Users can backup and restore data
- **Encryption**: Optional password protection for albums
```

---

## Step 3: 定义需求

```
/speckit.specify Build a photo album application with the following features:

Core Features:
- Users can create, edit, and delete photo albums
- Albums are automatically grouped by date (month/year)
- Users can manually reorganize albums via drag-and-drop
- Within each album, photos are displayed in a tile/grid layout
- Support for batch operations: upload multiple photos, delete multiple photos

Album Structure:
- Flat structure only (no nested albums)
- Each album has: name, date, description, cover photo
- Photos have: filename, upload date, optional tags

User Interactions:
- Drag-and-drop to reorder albums on main page
- Drag-and-drop to reorder photos within an album
- Double-click to view photo in full screen
- Right-click context menu for common actions

Technical Constraints:
- No image uploads to server
- Metadata stored in local SQLite database
- Support common image formats: JPG, PNG, HEIC
- Handle large photo collections (1000+ photos)
```

**生成的 spec.md 示例**:

```markdown
# Photo Album App - Functional Specification

## User Stories

### US-1: Create Album
**As a** user
**I want to** create a new photo album
**So that** I can organize my photos

**Acceptance Criteria**:
- Click "New Album" button
- Enter album name (required)
- Select date (default: today)
- Add description (optional)
- Album appears on main page

### US-2: Add Photos to Album
**As a** user
**I want to** add photos to an album
**So that** I can organize my collection

**Acceptance Criteria**:
- Click "Add Photos" in album
- Select multiple files from file picker
- Photos appear in tile layout
- First photo becomes cover photo

### US-3: Reorganize Albums
**As a** user
**I want to** drag-and-drop albums
**So that** I can customize the order

**Acceptance Criteria**:
- Drag album to new position
- Visual feedback during drag
- Order persists after refresh

## Edge Cases

### EC-1: Duplicate Album Names
- System allows duplicate names
- Albums differentiated by ID

### EC-2: Large Photo Collections
- Lazy loading for > 100 photos
- Virtual scrolling for performance
- Progress indicator during load

### EC-3: Unsupported File Format
- Show error message
- Skip file during batch upload
- Log to console for debugging
```

---

## Step 4: 创建技术计划

```
/speckit.plan Technical Implementation Plan:

Tech Stack:
- Frontend: Vite + vanilla JavaScript (minimal dependencies)
- Backend: Node.js + Express
- Database: SQLite (better-sqlite3)
- Image Processing: Sharp for thumbnails
- Testing: Vitest (unit), Playwright (E2E)

Architecture:
- Client-side: Single-page application (SPA)
- Server-side: RESTful API
- Data layer: SQLite with migrations
- File storage: Local filesystem

Data Model:
- albums table: id, name, date, description, cover_photo_id
- photos table: id, album_id, filename, filepath, upload_date, tags

API Endpoints:
- GET /api/albums - List all albums
- POST /api/albums - Create album
- PUT /api/albums/:id - Update album
- DELETE /api/albums/:id - Delete album
- POST /api/albums/:id/photos - Add photos to album
- GET /api/albums/:id/photos - Get album photos

File Structure:
/photo-album-app
  /client
    /src
      /components
      /utils
      /styles
    index.html
  /server
    /routes
    /models
    /migrations
  /tests
    /unit
    /e2e
```

**生成的 plan.md 示例**:

```markdown
# Photo Album App - Technical Implementation Plan

## 1. Technology Stack

### Frontend
- **Build Tool**: Vite 5.x
- **Language**: Vanilla JavaScript (ES2022+)
- **Styles**: CSS3 with CSS Variables
- **Dependencies**: Minimal (only essential libraries)

### Backend
- **Runtime**: Node.js 20.x LTS
- **Framework**: Express 4.x
- **Database**: SQLite (better-sqlite3)
- **Image Processing**: Sharp

### Development Tools
- **Testing**: Vitest (unit), Playwright (E2E)
- **Linting**: ESLint with Prettier
- **Type Checking**: JSDoc + TypeScript checkJS

## 2. Architecture

### System Overview
```
┌─────────────┐         ┌──────────────┐
│   Browser   │ <-----> │  Node.js API │
│  (Frontend) │  HTTP   │   (Backend)  │
└─────────────┘         └──────────────┘
                               │
                               ▼
                        ┌──────────────┐
                        │    SQLite    │
                        │   Database   │
                        └──────────────┘
                               │
                               ▼
                        ┌──────────────┐
                        │   Local FS   │
                        │  (Photos)    │
                        └──────────────┘
```

### Component Structure
- **UI Components**: Album list, Photo grid, Modal dialogs
- **Business Logic**: Album management, Photo operations
- **Data Access**: Database queries, File operations
- **Utilities**: Date formatting, File validation

## 3. Data Model

### Schema
```sql
-- Albums table
CREATE TABLE albums (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  date TEXT NOT NULL,
  description TEXT,
  cover_photo_id INTEGER,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cover_photo_id) REFERENCES photos(id)
);

-- Photos table
CREATE TABLE photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  album_id INTEGER NOT NULL,
  filename TEXT NOT NULL,
  filepath TEXT NOT NULL,
  thumbnail_path TEXT,
  upload_date TEXT DEFAULT CURRENT_TIMESTAMP,
  tags TEXT,
  FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX idx_albums_date ON albums(date);
CREATE INDEX idx_photos_album ON photos(album_id);
```

## 4. API Design

### RESTful Endpoints

#### Albums
- `GET /api/albums` - List all albums (ordered by date)
- `POST /api/albums` - Create new album
- `GET /api/albums/:id` - Get album details
- `PUT /api/albums/:id` - Update album
- `DELETE /api/albums/:id` - Delete album
- `PUT /api/albums/reorder` - Reorder albums

#### Photos
- `POST /api/albums/:id/photos` - Upload photos to album
- `GET /api/albums/:id/photos` - Get all photos in album
- `DELETE /api/photos/:id` - Delete photo
- `PUT /api/photos/reorder` - Reorder photos within album

#### Files
- `GET /api/photos/:id/file` - Serve photo file
- `GET /api/photos/:id/thumbnail` - Serve thumbnail

## 5. File Structure
```
/photo-album-app
  /client
    /src
      /components
        - album-list.js
        - photo-grid.js
        - modal.js
      /utils
        - api.js
        - date-utils.js
        - drag-drop.js
      /styles
        - main.css
        - variables.css
      index.html
      main.js
    package.json
    vite.config.js
  /server
    /routes
      - albums.js
      - photos.js
    /models
      - album.js
      - photo.js
    /migrations
      - 001_initial_schema.sql
    /middleware
      - error-handler.js
    app.js
    package.json
  /tests
    /unit
      - album.test.js
      - photo.test.js
    /e2e
      - album-flow.spec.js
    setup.js
  .gitignore
  README.md
```

## 6. Performance Considerations

### Frontend
- Lazy load images using Intersection Observer
- Virtual scrolling for large photo grids
- Debounce drag-and-drop events
- Cache thumbnails in localStorage

### Backend
- Connection pooling for SQLite
- Thumbnail generation on upload (background job)
- Stream large files (don't load into memory)
- Index frequently queried fields

## 7. Security

- Input validation on all API endpoints
- SQL injection prevention (parameterized queries)
- File type validation (magic numbers, not just extension)
- Path traversal prevention
- Rate limiting on upload endpoints
```

---

## Step 5: 生成任务列表

```
/speckit.tasks
```

**生成的 tasks.md 示例**:

```markdown
# Photo Album App - Implementation Tasks

## Phase 1: Project Setup (Day 1)

### 1.1 Initialize Project Structure
- [ ] Create root directory structure
- [ ] Initialize git repository
- [ ] Setup .gitignore
- [ ] Create README.md
- **Priority**: High
- **Estimate**: 1 hour

### 1.2 Setup Backend
- [ ] Initialize Node.js project (package.json)
- [ ] Install dependencies (express, better-sqlite3, sharp, multer)
- [ ] Create app.js entry point
- [ ] Setup basic middleware (CORS, JSON parsing)
- **Priority**: High
- **Estimate**: 1 hour

### 1.3 Setup Database
- [ ] Create SQLite database file
- [ ] Write initial migration script
- [ ] Create albums and photos tables
- [ ] Add indexes
- [ ] Test migrations
- **Priority**: High
- **Estimate**: 1.5 hours

### 1.4 Setup Frontend
- [ ] Initialize Vite project
- [ ] Create index.html
- [ ] Setup CSS variables
- [ ] Create basic component structure
- **Priority**: High
- **Estimate**: 1 hour

## Phase 2: Backend API (Day 2-3)

### 2.1 Album Routes
- [ ] Implement GET /api/albums
- [ ] Implement POST /api/albums
- [ ] Implement GET /api/albums/:id
- [ ] Implement PUT /api/albums/:id
- [ ] Implement DELETE /api/albums/:id
- [ ] Add input validation
- [ ] Write unit tests
- **Priority**: High
- **Estimate**: 3 hours

### 2.2 Photo Routes
- [ ] Implement POST /api/albums/:id/photos (upload)
- [ ] Implement GET /api/albums/:id/photos
- [ ] Implement DELETE /api/photos/:id
- [ ] Implement file serving endpoints
- [ ] Add thumbnail generation
- [ ] Add file validation
- [ ] Write unit tests
- **Priority**: High
- **Estimate**: 3 hours

### 2.3 Reorder Routes
- [ ] Implement PUT /api/albums/reorder
- [ ] Implement PUT /api/photos/reorder
- [ ] Write unit tests
- **Priority**: Medium
- **Estimate**: 1.5 hours

## Phase 3: Frontend Components (Day 3-4)

### 3.1 Album List Component
- [ ] Create album-list.js
- [ ] Render album cards
- [ ] Implement drag-and-drop reorder
- [ ] Add "New Album" button
- [ ] Add loading state
- **Priority**: High
- **Estimate**: 3 hours

### 3.2 Photo Grid Component
- [ ] Create photo-grid.js
- [ ] Render photo tiles
- [ ] Implement lazy loading
- [ ] Implement drag-and-drop reorder
- [ ] Add photo selection
- [ ] Add batch delete
- **Priority**: High
- **Estimate**: 3 hours

### 3.3 Modal Component
- [ ] Create modal.js
- [ ] Full-screen photo view
- [ ] Photo metadata display
- [ ] Navigation controls
- [ ] Close on click outside
- **Priority**: Medium
- **Estimate**: 2 hours

### 3.4 API Client
- [ ] Create api.js utility
- [ ] Implement all API calls
- [ ] Add error handling
- [ ] Add loading states
- **Priority**: High
- **Estimate**: 1.5 hours

## Phase 4: Integration (Day 5)

### 4.1 Connect Frontend to Backend
- [ ] Wire up album list to API
- [ ] Wire up photo grid to API
- [ ] Test create album flow
- [ ] Test upload photos flow
- [ ] Test delete operations
- **Priority**: High
- **Estimate**: 2 hours

### 4.2 Testing
- [ ] Write E2E test for album creation
- [ ] Write E2E test for photo upload
- [ ] Write E2E test for drag-and-drop
- [ ] Achieve 80% unit test coverage
- **Priority**: High
- **Estimate**: 3 hours

### 4.3 Performance Optimization
- [ ] Implement lazy loading
- [ ] Optimize thumbnail sizes
- [ ] Add caching headers
- [ ] Test with 1000+ photos
- **Priority**: Medium
- **Estimate**: 2 hours

## Phase 5: Polish (Day 6)

### 5.1 UI Polish
- [ ] Refine animations
- [ ] Improve loading states
- [ ] Add empty states
- [ ] Improve error messages
- **Priority**: Low
- **Estimate**: 2 hours

### 5.2 Documentation
- [ ] Update README
- [ ] Add API documentation
- [ ] Add user guide
- [ ] Add developer setup guide
- **Priority**: Low
- **Estimate**: 1.5 hours

### 5.3 Final Testing
- [ ] Full E2E test suite
- [ ] Cross-browser testing
- [ ] Mobile responsive testing
- [ ] Accessibility audit
- **Priority**: High
- **Estimate**: 2 hours

## Total Estimate: ~30 hours (6 days)
```

---

## Step 6: 执行实现

```
/speckit.implement
```

**AI Agent 将会**:
1. 按任务顺序执行
2. 创建所有必要的文件
3. 编写代码实现
4. 添加测试
5. 生成文档

---

## 📚 完整工作流回顾

```
初始化项目
   ↓
建立原则 (constitution)
   ↓
定义需求 (specify)
   ↓
技术计划 (plan)
   ↓
任务分解 (tasks)
   ↓
执行实现 (implement)
   ↓
测试验证
   ↓
部署上线
```

---

## 🎯 关键要点

### 1. 渐进式精炼
每个步骤都在前一步的基础上增加细节和具体性

### 2. AI 驱动
充分利用 AI 的能力理解和生成代码

### 3. 可追溯性
从需求到实现有清晰的文档记录

### 4. 可复用性
Constitution 和 spec 可以作为团队知识库

---

## 📖 相关资源

- [SKILL.md](./SKILL.md) - 完整 Spec Kit 文档
- [quick_init.sh](./quick_init.sh) - 快速初始化脚本
- [GitHub 仓库](https://github.com/github/spec-kit)
- [快速开始指南](https://github.com/github/spec-kit/blob/main/GETTING_STARTED.md)

---

**最后更新**: 2026-04-05
