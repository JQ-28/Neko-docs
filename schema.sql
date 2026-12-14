-- 群聊申请记录表
CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    qq TEXT NOT NULL,
    group_number TEXT NOT NULL,
    group_name TEXT,
    group_size TEXT,
    group_atmosphere TEXT,
    applicant_role TEXT,
    screenshot_url TEXT DEFAULT '',
    reason TEXT,
    status TEXT DEFAULT 'pending',  -- pending, approved, rejected
    admin_reply TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 每个来源保留最新快照，id 为 nonebot 或 watchdog
CREATE TABLE IF NOT EXISTS bot_status (
    id TEXT PRIMARY KEY,
    payload TEXT NOT NULL,
    updated_at INTEGER NOT NULL
);

-- 看门狗每分钟一条，按分钟序号取模覆盖，不记录账号或聊天数据
CREATE TABLE IF NOT EXISTS bot_status_minutes (
    slot INTEGER PRIMARY KEY,
    minute INTEGER NOT NULL,
    services TEXT NOT NULL,
    cpu REAL,
    memory REAL
);

-- 创建索引提升查询性能
CREATE INDEX IF NOT EXISTS idx_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_created_at ON applications(created_at);
CREATE INDEX IF NOT EXISTS idx_qq ON applications(qq);