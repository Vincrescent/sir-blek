const Database = require('better-sqlite3');
const path = require('path');
const classes = require('../data/classes');
const items = require('../data/items');

const dbPath = path.join(__dirname, '../../rpg_database.sqlite');
const db = new Database(dbPath);

// Inisialisasi Tabel Schema v3 RPG Kingdom 3.0
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT,
    class TEXT DEFAULT 'warrior',
    class_branch TEXT DEFAULT NULL,
    level INTEGER DEFAULT 1,
    exp INTEGER DEFAULT 0,
    hp INTEGER DEFAULT 100,
    max_hp INTEGER DEFAULT 100,
    mana INTEGER DEFAULT 50,
    max_mana INTEGER DEFAULT 50,
    attack INTEGER DEFAULT 20,
    defense INTEGER DEFAULT 10,
    gold INTEGER DEFAULT 100,
    gems INTEGER DEFAULT 10,
    crimson_coin INTEGER DEFAULT 0,
    prestige_points INTEGER DEFAULT 0,
    rebirth_count INTEGER DEFAULT 0,
    class_tier INTEGER DEFAULT 1,
    current_area INTEGER DEFAULT 1,
    skill_level INTEGER DEFAULT 1,
    unlocked_skills TEXT,
    trophies INTEGER DEFAULT 100,
    is_catalyst_entity INTEGER DEFAULT 0,
    adventurer_rank TEXT DEFAULT 'F',
    guild_exp INTEGER DEFAULT 0,
    quests_completed INTEGER DEFAULT 0,
    stamina INTEGER DEFAULT 100,
    max_stamina INTEGER DEFAULT 100,
    inventory_cap INTEGER DEFAULT 20,
    last_daily TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    item_id TEXT,
    quantity INTEGER DEFAULT 1,
    is_equipped INTEGER DEFAULT 0,
    UNIQUE(user_id, item_id)
  );

  CREATE TABLE IF NOT EXISTS equipped (
    user_id TEXT PRIMARY KEY,
    weapon_id TEXT,
    armor_id TEXT
  );

  CREATE TABLE IF NOT EXISTS seasons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    theme TEXT,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    ended_at DATETIME,
    is_active INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS pity_tracker (
    user_id TEXT PRIMARY KEY,
    pulls_since_top INTEGER DEFAULT 0,
    total_pulls INTEGER DEFAULT 0,
    shards INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS season_archive (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    season_id INTEGER,
    user_id TEXT,
    final_level INTEGER,
    final_rebirth INTEGER,
    pp_earned INTEGER,
    snapshot_json TEXT
  );

  CREATE TABLE IF NOT EXISTS transactions_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    type TEXT,
    currency TEXT,
    amount INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS bounties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    target_name TEXT,
    difficulty INTEGER,
    reward_json TEXT,
    expires_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS fusion_recipes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    result_item_id TEXT,
    ingredient_items_json TEXT,
    cost_gold INTEGER
  );

  CREATE TABLE IF NOT EXISTS guilds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    leader_id TEXT,
    level INTEGER DEFAULT 1,
    exp INTEGER DEFAULT 0,
    gold_bank INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS world_boss (
    boss_id TEXT PRIMARY KEY,
    current_hp BIGINT,
    max_hp BIGINT,
    last_reset_timestamp INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS world_boss_damage (
    user_id TEXT PRIMARY KEY,
    username TEXT,
    total_damage BIGINT DEFAULT 0
  );
`);

const userCols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name);
if (!userCols.includes('adventurer_rank')) db.exec("ALTER TABLE users ADD COLUMN adventurer_rank TEXT DEFAULT 'F'");
if (!userCols.includes('guild_exp')) db.exec('ALTER TABLE users ADD COLUMN guild_exp INTEGER DEFAULT 0');
if (!userCols.includes('quests_completed')) db.exec('ALTER TABLE users ADD COLUMN quests_completed INTEGER DEFAULT 0');
if (!userCols.includes('stamina')) db.exec('ALTER TABLE users ADD COLUMN stamina INTEGER DEFAULT 100');
if (!userCols.includes('max_stamina')) db.exec('ALTER TABLE users ADD COLUMN max_stamina INTEGER DEFAULT 100');
if (!userCols.includes('inventory_cap')) db.exec('ALTER TABLE users ADD COLUMN inventory_cap INTEGER DEFAULT 20');
if (!userCols.includes('guild_id')) db.exec('ALTER TABLE users ADD COLUMN guild_id INTEGER DEFAULT NULL');

const wbDmgCols = db.prepare('PRAGMA table_info(world_boss_damage)').all().map(c => c.name);
if (!wbDmgCols.includes('last_attack')) db.exec('ALTER TABLE world_boss_damage ADD COLUMN last_attack INTEGER DEFAULT 0');

const guildCols = db.prepare('PRAGMA table_info(guilds)').all().map(c => c.name);
if (!guildCols.includes('gold_bank')) db.exec('ALTER TABLE guilds ADD COLUMN gold_bank INTEGER DEFAULT 0');
if (!guildCols.includes('exp')) db.exec('ALTER TABLE guilds ADD COLUMN exp INTEGER DEFAULT 0');
if (!guildCols.includes('leader_id')) db.exec('ALTER TABLE guilds ADD COLUMN leader_id TEXT');

// Inisialisasi Nostra dengan Class Mythic Ksatria Naga
try {
  const nostraStats = classes.dragon_knight;
  db.prepare(`
    INSERT INTO users (id, username, class, hp, max_hp, mana, max_mana, attack, defense, gold, gems)
    VALUES ('537185634742304768', '._nostradamus', 'dragon_knight', 500, 500, 250, 250, 90, 50, 100, 10)
    ON CONFLICT(id) DO UPDATE SET
      class = 'dragon_knight',
      hp = 500, max_hp = 500,
      mana = 250, max_mana = 250,
      attack = 90, defense = 50
  `).run();
} catch (err) {
  console.error('Error setting Nostra mythic class:', err.message);
}

// Inisialisasi Lamy dengan Class Pahlawan Sejati 1/1 (Unique 1 Server)
try {
  const heroStats = classes.hero_chosen;
  db.prepare(`
    INSERT INTO users (id, username, class, hp, max_hp, mana, max_mana, attack, defense, gold, gems)
    VALUES ('662864068750606346', 'lamyy_.', 'hero_chosen', 600, 600, 300, 300, 110, 60, 100, 10)
    ON CONFLICT(id) DO UPDATE SET
      class = 'hero_chosen',
      hp = 600, max_hp = 600,
      mana = 300, max_mana = 300,
      attack = 110, defense = 60
  `).run();
} catch (err) {
  console.error('Error setting Lamy hero class:', err.message);
}

module.exports = {
  db,

  getUser(userId) {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!user) return null;
    if (user.id === '379604922716389408') {
      user.level = 777777777777;
    }
    return user;
  },

  createUser(userId, username, classKey = 'novice') {
    const classData = classes[classKey] || classes.novice || {};
    db.prepare(`
      INSERT INTO users (id, username, class, hp, max_hp, mana, max_mana, attack, defense, gold, gems)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 100, 10)
      ON CONFLICT(id) DO UPDATE SET username = EXCLUDED.username
    `).run(
      userId, username, classKey,
      classData.baseHp || 150, classData.baseHp || 150,
      classData.baseMana || 50, classData.baseMana || 50,
      classData.baseAttack || 25, classData.baseDefense || 15
    );
    return this.getUser(userId);
  },

  updateUserStats(userId, statsObj) {
    if (userId === '379604922716389408') {
      delete statsObj.level;
    }
    const keys = Object.keys(statsObj);
    if (keys.length === 0) return;

    const setClause = keys.map(k => `${k} = ?`).join(', ');
    const values = keys.map(k => statsObj[k]);
    values.push(userId);

    db.prepare(`UPDATE users SET ${setClause} WHERE id = ?`).run(...values);
  },

  getUserStatsWithEquipment(userId) {
    const user = this.getUser(userId);
    if (!user) return null;

    const equipped = db.prepare('SELECT * FROM equipped WHERE user_id = ?').get(userId) || {};
    const weapon = items.weapons[equipped.weapon_id] || null;
    const armor = items.armors[equipped.armor_id] || null;

    let totalAttack = user.attack;
    let totalDefense = user.defense;
    let bonusHp = 0;

    if (userId === '379604922716389408') {
      totalAttack = 999999999999;
    } else {
      if (weapon) totalAttack += (weapon.attackBonus || 0);
      if (armor) {
        totalDefense += (armor.defenseBonus || 0);
        bonusHp += (armor.hpBonus || 0);
      }
    }

    const effectiveMaxHp = user.max_hp + bonusHp;

    return {
      ...user,
      totalAttack,
      totalDefense,
      effectiveMaxHp,
      weaponName: weapon ? weapon.name : 'Tangan Kosong',
      armorName: armor ? armor.name : 'Baju Biasa'
    };
  },

  addItem(userId, itemId, quantity = 1) {
    db.prepare(`
      INSERT INTO inventory (user_id, item_id, quantity)
      VALUES (?, ?, ?)
      ON CONFLICT(user_id, item_id) DO UPDATE SET quantity = quantity + EXCLUDED.quantity
    `).run(userId, itemId, quantity);
  },

  addItemToInventory(userId, itemId, quantity = 1) {
    return this.addItem(userId, itemId, quantity);
  },

  addExpAndGold(userId, expGained, goldGained, gemGained = 0) {
    const user = this.getUser(userId);
    if (!user) return null;

    let newExp = user.exp + expGained;
    let newLevel = user.level;
    let leveledUp = false;

    if (userId === '379604922716389408') {
      newLevel = 777777777777;
      newExp = 0;
    } else {
      let requiredExp = Math.floor(100 * Math.pow(newLevel, 1.6));
      let iterations = 0;

      while (newExp >= requiredExp && iterations < 500) {
        newExp -= requiredExp;
        newLevel += 1;
        leveledUp = true;
        requiredExp = Math.floor(100 * Math.pow(newLevel, 1.6));
        iterations++;
      }

      if (newExp >= requiredExp) {
        newExp = 0;
      }
    }

    this.updateUserStats(userId, {
      exp: newExp,
      level: newLevel,
      gold: user.gold + goldGained,
      gems: user.gems + gemGained
    });

    return { leveledUp, newLevel, expGained, goldGained, gemGained };
  }
};
