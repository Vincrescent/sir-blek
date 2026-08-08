const dbHandler = require('../database/db');
const { EmbedBuilder } = require('discord.js');
const config = require('../config');

const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000; // 14 hari dalam milidetik

function getActiveSeasonInfo() {
  let activeSeason = dbHandler.db.prepare('SELECT * FROM seasons WHERE is_active = 1 LIMIT 1').get();

  if (!activeSeason) {
    dbHandler.db.prepare('INSERT INTO seasons (name, theme, started_at, is_active) VALUES (?, ?, CURRENT_TIMESTAMP, 1)').run(
      'Season 1: Zero Point Genesis',
      'Era Awal Kebangkitan Terstruktur'
    );
    activeSeason = dbHandler.db.prepare('SELECT * FROM seasons WHERE is_active = 1 LIMIT 1').get();
  }

  const startTime = new Date(activeSeason.started_at).getTime();
  const now = Date.now();
  const elapsed = now - startTime;
  const remainingMs = Math.max(0, FOURTEEN_DAYS_MS - elapsed);

  const daysLeft = Math.floor(remainingMs / (24 * 60 * 60 * 1000));
  const hoursLeft = Math.floor((remainingMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const minutesLeft = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000));

  return {
    season: activeSeason,
    startTime,
    remainingMs,
    isExpired: elapsed >= FOURTEEN_DAYS_MS,
    timeLeftFormatted: `${daysLeft} Hari ${hoursLeft} Jam ${minutesLeft} Menit`
  };
}

function triggerAutomatedSeasonReset() {
  const activeInfo = getActiveSeasonInfo();
  const activeSeason = activeInfo.season;

  console.log(`🌀 [AUTOMATED SEASON ENGINE] Memicu Season Reset Otomatis 14 Hari untuk ${activeSeason.name}...`);

  // 1. Snapshot all active players & calculate Prestige Points
  const allPlayers = dbHandler.db.prepare('SELECT * FROM users').all();
  let totalPPGranted = 0;

  allPlayers.forEach(p => {
    const totalExp = (p.exp || 0) + ((p.level || 1) * 1000);
    const rebirthStage = p.rebirth_count || 0;
    const areaCleared = p.current_area || 1;
    
    // Formula V3.md Section 3: PP = floor(sqrt(total_exp) / 1000) + (rebirth * 50) + (area * 5)
    const ppGained = Math.floor(Math.sqrt(totalExp) / 1000) + (rebirthStage * 50) + (areaCleared * 5);
    totalPPGranted += ppGained;

    // Snapshot
    dbHandler.db.prepare(`
      INSERT INTO season_archive (season_id, user_id, final_level, final_rebirth, pp_earned, snapshot_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(activeSeason.id, p.id, p.level, p.rebirth_count, ppGained, JSON.stringify(p));

    // Grant PP (Carries over permanently)
    dbHandler.db.prepare('UPDATE users SET prestige_points = COALESCE(prestige_points, 0) + ? WHERE id = ?').run(ppGained, p.id);
  });

  // 2. Reset non-catalyst players to Season 1 baseline
  dbHandler.db.prepare(`
    UPDATE users SET
      level = 1,
      exp = 0,
      gold = 100,
      gems = 10,
      rebirth_count = 0,
      class_tier = 1,
      hp = 100,
      max_hp = 100,
      mana = 50,
      max_mana = 50,
      attack = 20,
      defense = 10,
      current_area = 1
    WHERE id != '379604922716389408' AND is_catalyst_entity != 1
  `).run();

  // Clear non-cosmetic items from inventory
  dbHandler.db.prepare('DELETE FROM inventory WHERE item_id NOT LIKE "%cosmetic%" AND item_id NOT LIKE "%title%"').run();
  dbHandler.db.prepare('DELETE FROM equipped').run();

  // 3. Close active season & open new season
  dbHandler.db.prepare('UPDATE seasons SET is_active = 0, ended_at = CURRENT_TIMESTAMP WHERE id = ?').run(activeSeason.id);
  
  const newSeasonId = activeSeason.id + 1;
  dbHandler.db.prepare('INSERT INTO seasons (name, theme, started_at, is_active) VALUES (?, ?, CURRENT_TIMESTAMP, 1)').run(
    `Season ${newSeasonId}: Crimson Resurgence`,
    `Era Kebangkitan Baru Pasca Controlled Reset 14 Hari (Season ${activeSeason.id})`
  );

  console.log(`✅ [AUTOMATED SEASON ENGINE] Season ${newSeasonId} Resmi Dimulai Otomatis! Total PP Dibagikan: ${totalPPGranted} PP.`);

  return {
    oldSeason: activeSeason,
    newSeasonId,
    totalPPGranted
  };
}

function initAutomatedSeasonWorker() {
  console.log('⏰ Worker Season Reset Otomatis 14 Hari REALTIME AKTIF!');

  // Check immediately on startup
  const info = getActiveSeasonInfo();
  if (info.isExpired) {
    triggerAutomatedSeasonReset();
  }

  // Check every 30 minutes
  setInterval(() => {
    const currentInfo = getActiveSeasonInfo();
    if (currentInfo.isExpired) {
      triggerAutomatedSeasonReset();
    }
  }, 30 * 60 * 1000);
}

module.exports = {
  getActiveSeasonInfo,
  triggerAutomatedSeasonReset,
  initAutomatedSeasonWorker
};
