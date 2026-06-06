const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');

const dbDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new Database(path.join(dbDir, 'xyla.db'), { verbose: null });
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize all tables
db.exec(`
  CREATE TABLE IF NOT EXISTS guilds (
    guild_id TEXT PRIMARY KEY,
    prefix TEXT DEFAULT '!',
    language TEXT DEFAULT 'en',
    timezone TEXT DEFAULT 'UTC',
    setup_done INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS premium_users (
    user_id TEXT PRIMARY KEY,
    added_by TEXT,
    added_at INTEGER DEFAULT (strftime('%s','now')),
    expires_at INTEGER,
    tier INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS premium_guilds (
    guild_id TEXT PRIMARY KEY,
    added_by TEXT,
    added_at INTEGER DEFAULT (strftime('%s','now')),
    expires_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS whitelist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    user_id TEXT,
    added_by TEXT,
    added_at INTEGER DEFAULT (strftime('%s','now')),
    UNIQUE(guild_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS bypass (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    user_id TEXT,
    type TEXT DEFAULT 'user',
    module TEXT DEFAULT 'all',
    added_by TEXT,
    UNIQUE(guild_id, user_id, module)
  );

  CREATE TABLE IF NOT EXISTS blacklist (
    user_id TEXT PRIMARY KEY,
    reason TEXT,
    added_by TEXT,
    added_at INTEGER DEFAULT (strftime('%s','now'))
  );

  CREATE TABLE IF NOT EXISTS warnings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    user_id TEXT,
    moderator_id TEXT,
    reason TEXT,
    created_at INTEGER DEFAULT (strftime('%s','now'))
  );

  CREATE TABLE IF NOT EXISTS mod_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    action TEXT,
    target_id TEXT,
    moderator_id TEXT,
    reason TEXT,
    duration INTEGER,
    created_at INTEGER DEFAULT (strftime('%s','now'))
  );

  CREATE TABLE IF NOT EXISTS automod_config (
    guild_id TEXT PRIMARY KEY,
    enabled INTEGER DEFAULT 0,
    anti_link INTEGER DEFAULT 0,
    anti_invite INTEGER DEFAULT 0,
    anti_spam INTEGER DEFAULT 0,
    anti_caps INTEGER DEFAULT 0,
    anti_mention INTEGER DEFAULT 0,
    anti_emoji INTEGER DEFAULT 0,
    max_mentions INTEGER DEFAULT 5,
    max_emoji INTEGER DEFAULT 10,
    caps_threshold INTEGER DEFAULT 70,
    log_channel TEXT,
    action TEXT DEFAULT 'warn'
  );

  CREATE TABLE IF NOT EXISTS automod_words (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    word TEXT,
    UNIQUE(guild_id, word)
  );

  CREATE TABLE IF NOT EXISTS automod_whitelist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    type TEXT,
    target_id TEXT,
    UNIQUE(guild_id, type, target_id)
  );

  CREATE TABLE IF NOT EXISTS antinuke_config (
    guild_id TEXT PRIMARY KEY,
    enabled INTEGER DEFAULT 0,
    anti_ban INTEGER DEFAULT 1,
    anti_kick INTEGER DEFAULT 1,
    anti_channel_delete INTEGER DEFAULT 1,
    anti_channel_create INTEGER DEFAULT 0,
    anti_role_delete INTEGER DEFAULT 1,
    anti_role_create INTEGER DEFAULT 0,
    anti_webhook INTEGER DEFAULT 1,
    anti_bot INTEGER DEFAULT 1,
    threshold INTEGER DEFAULT 3,
    punishment TEXT DEFAULT 'ban',
    log_channel TEXT
  );

  CREATE TABLE IF NOT EXISTS antinuke_whitelist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    user_id TEXT,
    UNIQUE(guild_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS welcome_config (
    guild_id TEXT PRIMARY KEY,
    enabled INTEGER DEFAULT 0,
    channel_id TEXT,
    message TEXT DEFAULT 'Welcome {user} to {server}!',
    embed INTEGER DEFAULT 1,
    color TEXT DEFAULT '#5865F2',
    image INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS leave_config (
    guild_id TEXT PRIMARY KEY,
    enabled INTEGER DEFAULT 0,
    channel_id TEXT,
    message TEXT DEFAULT 'Goodbye {user}!'
  );

  CREATE TABLE IF NOT EXISTS welcome_roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    role_id TEXT,
    UNIQUE(guild_id, role_id)
  );

  CREATE TABLE IF NOT EXISTS log_config (
    guild_id TEXT PRIMARY KEY,
    channel_id TEXT,
    message_delete INTEGER DEFAULT 1,
    message_edit INTEGER DEFAULT 1,
    member_join INTEGER DEFAULT 1,
    member_leave INTEGER DEFAULT 1,
    member_ban INTEGER DEFAULT 1,
    member_unban INTEGER DEFAULT 1,
    role_create INTEGER DEFAULT 1,
    role_delete INTEGER DEFAULT 1,
    channel_create INTEGER DEFAULT 1,
    channel_delete INTEGER DEFAULT 1,
    voice_join INTEGER DEFAULT 0,
    voice_leave INTEGER DEFAULT 0,
    nickname_change INTEGER DEFAULT 1,
    invite_create INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS levels (
    guild_id TEXT,
    user_id TEXT,
    xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 0,
    messages INTEGER DEFAULT 0,
    PRIMARY KEY (guild_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS level_config (
    guild_id TEXT PRIMARY KEY,
    enabled INTEGER DEFAULT 1,
    xp_min INTEGER DEFAULT 15,
    xp_max INTEGER DEFAULT 40,
    xp_rate REAL DEFAULT 1.0,
    channel_id TEXT,
    message TEXT DEFAULT 'GG {user}, you leveled up to **Level {level}**! 🎉'
  );

  CREATE TABLE IF NOT EXISTS level_roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    level INTEGER,
    role_id TEXT,
    UNIQUE(guild_id, level)
  );

  CREATE TABLE IF NOT EXISTS economy (
    user_id TEXT PRIMARY KEY,
    wallet INTEGER DEFAULT 0,
    bank INTEGER DEFAULT 0,
    total_earned INTEGER DEFAULT 0,
    last_daily INTEGER DEFAULT 0,
    last_weekly INTEGER DEFAULT 0,
    last_monthly INTEGER DEFAULT 0,
    last_work INTEGER DEFAULT 0,
    last_crime INTEGER DEFAULT 0,
    last_rob INTEGER DEFAULT 0,
    last_fish INTEGER DEFAULT 0,
    last_hunt INTEGER DEFAULT 0,
    last_mine INTEGER DEFAULT 0,
    streak INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    item_id TEXT,
    quantity INTEGER DEFAULT 1,
    UNIQUE(user_id, item_id)
  );

  CREATE TABLE IF NOT EXISTS shop_items (
    item_id TEXT PRIMARY KEY,
    name TEXT,
    description TEXT,
    price INTEGER,
    emoji TEXT DEFAULT '📦',
    type TEXT DEFAULT 'cosmetic',
    role_id TEXT,
    max_per_user INTEGER DEFAULT -1
  );

  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    channel_id TEXT,
    user_id TEXT,
    status TEXT DEFAULT 'open',
    topic TEXT,
    created_at INTEGER DEFAULT (strftime('%s','now')),
    closed_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS ticket_config (
    guild_id TEXT PRIMARY KEY,
    enabled INTEGER DEFAULT 0,
    category_id TEXT,
    log_channel TEXT,
    support_role TEXT,
    message TEXT DEFAULT 'Click the button below to create a ticket',
    panel_channel TEXT,
    panel_message_id TEXT,
    max_tickets INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS giveaways (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    channel_id TEXT,
    message_id TEXT UNIQUE,
    host_id TEXT,
    prize TEXT,
    winners INTEGER DEFAULT 1,
    ends_at INTEGER,
    ended INTEGER DEFAULT 0,
    paused INTEGER DEFAULT 0,
    required_role TEXT,
    required_invites INTEGER DEFAULT 0,
    entries TEXT DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS polls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    channel_id TEXT,
    message_id TEXT UNIQUE,
    creator_id TEXT,
    question TEXT,
    options TEXT,
    votes TEXT DEFAULT '{}',
    ends_at INTEGER,
    ended INTEGER DEFAULT 0,
    anonymous INTEGER DEFAULT 0,
    multiple INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS suggestions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    user_id TEXT,
    message_id TEXT,
    channel_id TEXT,
    content TEXT,
    status TEXT DEFAULT 'pending',
    response TEXT,
    created_at INTEGER DEFAULT (strftime('%s','now'))
  );

  CREATE TABLE IF NOT EXISTS suggestion_config (
    guild_id TEXT PRIMARY KEY,
    channel_id TEXT,
    log_channel TEXT,
    auto_thread INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    name TEXT,
    content TEXT,
    owner_id TEXT,
    uses INTEGER DEFAULT 0,
    created_at INTEGER DEFAULT (strftime('%s','now')),
    UNIQUE(guild_id, name)
  );

  CREATE TABLE IF NOT EXISTS tag_aliases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    alias TEXT,
    tag_name TEXT,
    UNIQUE(guild_id, alias)
  );

  CREATE TABLE IF NOT EXISTS starboard (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    original_message_id TEXT,
    starboard_message_id TEXT,
    channel_id TEXT,
    stars INTEGER DEFAULT 0,
    UNIQUE(guild_id, original_message_id)
  );

  CREATE TABLE IF NOT EXISTS starboard_config (
    guild_id TEXT PRIMARY KEY,
    channel_id TEXT,
    emoji TEXT DEFAULT '⭐',
    threshold INTEGER DEFAULT 3,
    ignore_bots INTEGER DEFAULT 1,
    self_star INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS reaction_roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    channel_id TEXT,
    message_id TEXT,
    emoji TEXT,
    role_id TEXT,
    type TEXT DEFAULT 'normal',
    UNIQUE(guild_id, message_id, emoji)
  );

  CREATE TABLE IF NOT EXISTS reminders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    channel_id TEXT,
    guild_id TEXT,
    reminder TEXT,
    remind_at INTEGER,
    created_at INTEGER DEFAULT (strftime('%s','now')),
    dm INTEGER DEFAULT 0,
    completed INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS invites (
    guild_id TEXT,
    user_id TEXT,
    total INTEGER DEFAULT 0,
    real INTEGER DEFAULT 0,
    bonus INTEGER DEFAULT 0,
    fake INTEGER DEFAULT 0,
    left INTEGER DEFAULT 0,
    PRIMARY KEY (guild_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS invite_tracker (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    invitee_id TEXT,
    inviter_id TEXT,
    joined_at INTEGER DEFAULT (strftime('%s','now'))
  );

  CREATE TABLE IF NOT EXISTS invite_config (
    guild_id TEXT PRIMARY KEY,
    enabled INTEGER DEFAULT 0,
    channel_id TEXT,
    message TEXT DEFAULT '{user} joined using {inviter}\'s invite! They now have {count} invites.'
  );

  CREATE TABLE IF NOT EXISTS ai_config (
    guild_id TEXT PRIMARY KEY,
    channel_id TEXT,
    enabled INTEGER DEFAULT 1,
    model TEXT DEFAULT 'gemini',
    system_prompt TEXT DEFAULT 'You are Xyla, a helpful Discord bot assistant.'
  );

  CREATE TABLE IF NOT EXISTS birthdays (
    user_id TEXT PRIMARY KEY,
    day INTEGER,
    month INTEGER,
    year INTEGER,
    timezone TEXT DEFAULT 'UTC'
  );

  CREATE TABLE IF NOT EXISTS birthday_config (
    guild_id TEXT PRIMARY KEY,
    channel_id TEXT,
    role_id TEXT,
    message TEXT DEFAULT 'Happy Birthday {user}! 🎂'
  );

  CREATE TABLE IF NOT EXISTS custom_commands (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    trigger TEXT,
    response TEXT,
    type TEXT DEFAULT 'text',
    creator_id TEXT,
    uses INTEGER DEFAULT 0,
    UNIQUE(guild_id, trigger)
  );

  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    name TEXT,
    questions TEXT,
    channel_id TEXT,
    role_id TEXT,
    enabled INTEGER DEFAULT 1,
    UNIQUE(guild_id, name)
  );

  CREATE TABLE IF NOT EXISTS application_responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    app_name TEXT,
    user_id TEXT,
    answers TEXT,
    status TEXT DEFAULT 'pending',
    message_id TEXT,
    created_at INTEGER DEFAULT (strftime('%s','now'))
  );

  CREATE TABLE IF NOT EXISTS snipes (
    guild_id TEXT,
    channel_id TEXT,
    user_id TEXT,
    content TEXT,
    deleted_at INTEGER DEFAULT (strftime('%s','now')),
    PRIMARY KEY (guild_id, channel_id)
  );

  CREATE TABLE IF NOT EXISTS no_xp_channels (
    guild_id TEXT,
    channel_id TEXT,
    PRIMARY KEY (guild_id, channel_id)
  );

  CREATE TABLE IF NOT EXISTS no_xp_roles (
    guild_id TEXT,
    role_id TEXT,
    PRIMARY KEY (guild_id, role_id)
  );
`);

logger.info('Database initialized successfully');
module.exports = db;
