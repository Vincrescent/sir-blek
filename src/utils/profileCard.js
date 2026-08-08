const { createCanvas, loadImage } = require('@napi-rs/canvas');
const path = require('path');
const fs = require('fs');

function formatCompactNumber(num) {
  if (num === null || num === undefined) return '0';
  if (num === Infinity || Number(num) >= 1e300 || String(num).includes('Infinity')) return '∞ Unlimited';
  num = Number(num);
  if (isNaN(num)) return '0';

  if (num >= 1e24) return (num / 1e24).toFixed(1).replace(/\.0$/, '') + ' Septillion';
  if (num >= 1e21) return (num / 1e21).toFixed(1).replace(/\.0$/, '') + ' Sextillion';
  if (num >= 1e18) return (num / 1e18).toFixed(1).replace(/\.0$/, '') + ' Quintillion';
  if (num >= 1e15) return (num / 1e15).toFixed(1).replace(/\.0$/, '') + ' Quadrillion';
  if (num >= 1e12) return (num / 1e12).toFixed(1).replace(/\.0$/, '') + ' Triliun';
  if (num >= 1e9)  return (num / 1e9).toFixed(1).replace(/\.0$/, '') + ' Miliar';
  if (num >= 1e6)  return (num / 1e6).toFixed(1).replace(/\.0$/, '') + ' Juta';
  if (num >= 1e3)  return (num / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';

  return Math.floor(num).toLocaleString();
}

function cleanTextForCanvas(str) {
  if (!str) return '';
  return String(str)
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
    .replace(/<:[a-zA-Z0-9_]+:[0-9]+>/g, '')
    .replace(/<a:[a-zA-Z0-9_]+:[0-9]+>/g, '')
    .replace(/[\uE000-\uF8FF]/g, '')
    .replace(/[^\x00-\x7F\u00C0-\u024F]/g, '')
    .trim();
}

async function generateProfileCard(userStats, avatarUrl) {
  const isSloth = (userStats.id === '379604922716389408');

  const width = 960;
  const height = 540;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // --- 1. DEEP MEDIEVAL MAHOGANY & OBSIDIAN BACKGROUND ---
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#120b0e');
  grad.addColorStop(0.5, '#1e1218');
  grad.addColorStop(1, '#0d070a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Antique Decorative Outer Border Trim (Royal Gold Filigree Frame)
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  strokeRoundedRect(ctx, 10, 10, width - 20, height - 20, 16);
  ctx.strokeStyle = '#8b0000';
  ctx.lineWidth = 1.5;
  strokeRoundedRect(ctx, 16, 16, width - 32, height - 32, 12);

  // --- 2. MEDIEVAL ROYAL HEADER PANEL ---
  const headerX = 30;
  const headerY = 25;
  const headerW = 900;
  const headerH = 110;

  ctx.fillStyle = 'rgba(38, 22, 28, 0.94)';
  fillRoundedRect(ctx, headerX, headerY, headerW, headerH, 14);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2.5;
  strokeRoundedRect(ctx, headerX, headerY, headerW, headerH, 14);

  // Avatar Setup with Royal Crest Ring
  const avatarX = headerX + 65;
  const avatarY = headerY + headerH / 2;
  const avatarRadius = 42;

  ctx.save();
  ctx.beginPath();
  ctx.arc(avatarX, avatarY, avatarRadius, 0, Math.PI * 2, true);
  ctx.closePath();
  ctx.clip();

  if (avatarUrl) {
    try {
      const avatarImg = await loadImage(avatarUrl);
      ctx.drawImage(avatarImg, avatarX - avatarRadius, avatarY - avatarRadius, avatarRadius * 2, avatarRadius * 2);
    } catch (e) {
      drawFallbackAvatar(ctx, avatarX, avatarY, avatarRadius, userStats.username);
    }
  } else {
    drawFallbackAvatar(ctx, avatarX, avatarY, avatarRadius, userStats.username);
  }
  ctx.restore();

  // Multi-Ring Royal Gold & Crimson Avatar Frame
  ctx.strokeStyle = '#f3e5ab'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(avatarX, avatarY, avatarRadius + 2, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8b0000'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(avatarX, avatarY, avatarRadius + 6, 0, Math.PI * 2); ctx.stroke();

  // User Info (Medieval Gothic Style)
  const textX = avatarX + avatarRadius + 20;
  const cleanUser = cleanTextForCanvas(userStats.username || 'Hero Player') || 'Hero Player';

  ctx.fillStyle = '#fef08a'; ctx.font = 'bold 24px Arial, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(truncateText(ctx, cleanUser, 340), textX, headerY + 40);

  const classes = require('../data/classes');
  const classData = classes[userStats.class];
  const className = isSloth ? 'WARGA DESA 🧑‍🌾 (TANPA CLASS)' : (cleanTextForCanvas(classData ? classData.name : userStats.class) || 'Adventurer');

  ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText(`CLASS PAHLAWAN: ${className.toUpperCase()}`, textX, headerY + 68);

  const rebirthCount = userStats.rebirth_count || userStats.rebirthCount || 0;
  ctx.fillStyle = '#f59e0b'; ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText(isSloth ? '[🌾] REBIRTH 0 WARGA BIASA' : `[⚔️] REBIRTH ${rebirthCount} PAHLAWAN LEGENDARIS`, textX, headerY + 92);

  // LEVEL & TIER ANCIENT SCROLL BOXES
  // Level Box
  const lvlBoxX = 635; const lvlBoxY = headerY + 22; const lvlBoxW = 125; const lvlBoxH = 66;
  ctx.fillStyle = 'rgba(25, 14, 18, 0.95)';
  fillRoundedRect(ctx, lvlBoxX, lvlBoxY, lvlBoxW, lvlBoxH, 10);
  ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 2;
  strokeRoundedRect(ctx, lvlBoxX, lvlBoxY, lvlBoxW, lvlBoxH, 10);

  ctx.fillStyle = '#fef08a'; ctx.font = 'bold 12px Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('LEVEL', lvlBoxX + lvlBoxW / 2, lvlBoxY + 24);

  const lvlStr = isSloth ? '1' : formatCompactNumber(userStats.level || 1);
  let lvlFontSize = 20;
  ctx.font = `bold ${lvlFontSize}px Arial, sans-serif`;
  while (ctx.measureText(lvlStr).width > lvlBoxW - 12 && lvlFontSize > 11) {
    lvlFontSize -= 1;
    ctx.font = `bold ${lvlFontSize}px Arial, sans-serif`;
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillText(lvlStr, lvlBoxX + lvlBoxW / 2, lvlBoxY + 50);

  // Tier Box
  const tierBoxX = 775; const tierBoxY = headerY + 22; const tierBoxW = 135; const tierBoxH = 66;
  ctx.fillStyle = 'rgba(45, 12, 16, 0.95)';
  fillRoundedRect(ctx, tierBoxX, tierBoxY, tierBoxW, tierBoxH, 10);
  ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
  strokeRoundedRect(ctx, tierBoxX, tierBoxY, tierBoxW, tierBoxH, 10);

  ctx.fillStyle = '#fca5a5'; ctx.font = 'bold 12px Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('CLASS TIER', tierBoxX + tierBoxW / 2, tierBoxY + 24);
  ctx.fillStyle = '#f87171'; ctx.font = 'bold 20px Arial, sans-serif';
  ctx.fillText(isSloth ? 'TIER 1' : `TIER ${userStats.class_tier || 1}`, tierBoxX + tierBoxW / 2, tierBoxY + 52);

  // --- 3. MEDIEVAL ANCIENT BANNER DIVIDER ---
  const bannerY = 146;
  ctx.fillStyle = 'rgba(139, 0, 0, 0.45)'; ctx.fillRect(30, bannerY, 900, 22);
  ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 1.5; ctx.strokeRect(30, bannerY, 900, 22);

  ctx.fillStyle = '#fef08a'; ctx.font = 'bold 11px Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('⚔️ REGISTER GUILD PAHLAWAN KERAJAAN // RPG KINGDOM 3.0 ZERO POINT GENESIS', width / 2, bannerY + 15);

  // --- 4. LEFT SYSTEM PANEL (ATRIBUT KERAJAAN) ---
  const panelY = 178; const panelH = 340; const leftPanelX = 30; const panelW = 440;
  ctx.fillStyle = 'rgba(26, 15, 20, 0.92)';
  fillRoundedRect(ctx, leftPanelX, panelY, panelW, panelH, 12);
  ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 1.5;
  strokeRoundedRect(ctx, leftPanelX, panelY, panelW, panelH, 12);

  ctx.fillStyle = '#fef08a'; ctx.font = 'bold 14px Arial, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('ATRIBUT KEKUATAN PAHLAWAN', leftPanelX + 16, panelY + 26);

  const leftStats = [
    { label: '⚔️ ATK (SERANGAN)', val: isSloth ? '5' : formatCompactNumber(userStats.totalAttack || userStats.attack || 0), color: '#ef4444', textColor: '#f87171' },
    { label: '🛡️ DEF (PERTAHANAN)', val: isSloth ? '2' : formatCompactNumber(userStats.totalDefense || userStats.defense || 0), color: '#38bdf8', textColor: '#60a5fa' },
    { label: '🪙 GOLD KERAJAAN', val: isSloth ? '10' : formatCompactNumber(userStats.gold || 0), color: '#f59e0b', textColor: '#fbbf24' },
    { label: '💎 PERMATA GEMS', val: isSloth ? '0' : formatCompactNumber(userStats.gems || 0), color: '#a855f7', textColor: '#d8b4fe' },
    { label: '🌀 PRESTIGE POINTS', val: isSloth ? '0 PP' : `${formatCompactNumber(userStats.prestige_points || 0)} PP`, color: '#d4af37', textColor: '#fef08a' },
    { label: '🏆 TROFI PAHLAWAN', val: isSloth ? '0' : formatCompactNumber(userStats.trophies || 100), color: '#facc15', textColor: '#fde047' }
  ];

  const rowStartY = panelY + 42; const rowH = 44;
  leftStats.forEach((st, idx) => {
    const rY = rowStartY + idx * (rowH + 4);
    ctx.fillStyle = 'rgba(18, 10, 14, 0.85)'; fillRoundedRect(ctx, leftPanelX + 12, rY, panelW - 24, rowH, 8);
    ctx.strokeStyle = st.color; ctx.lineWidth = 1; strokeRoundedRect(ctx, leftPanelX + 12, rY, panelW - 24, rowH, 8);

    ctx.fillStyle = st.color; ctx.fillRect(leftPanelX + 12, rY, 6, rowH);
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Arial, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(st.label, leftPanelX + 26, rY + 27);

    ctx.fillStyle = st.textColor; ctx.font = 'bold 14px Arial, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(st.val, leftPanelX + panelW - 24, rY + 27);
  });

  // --- 5. RIGHT SYSTEM PANEL (PERLENGKAPAN & REALM) ---
  const rightPanelX = 490;
  ctx.fillStyle = 'rgba(26, 15, 20, 0.92)';
  fillRoundedRect(ctx, rightPanelX, panelY, panelW, panelH, 12);
  ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 1.5;
  strokeRoundedRect(ctx, rightPanelX, panelY, panelW, panelH, 12);

  ctx.fillStyle = '#fef08a'; ctx.font = 'bold 14px Arial, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('PERLENGKAPAN & STATUS REALM', rightPanelX + 16, panelY + 26);

  // HP Bar (Ruby Red)
  const hpY = rowStartY;
  const currentHp = isSloth ? 50 : (userStats.hp || userStats.effectiveMaxHp || 100);
  const maxHp = isSloth ? 50 : (userStats.effectiveMaxHp || userStats.max_hp || 100);
  const hpPercent = Math.min(1, Math.max(0, currentHp / maxHp));

  ctx.fillStyle = 'rgba(18, 10, 14, 0.85)'; fillRoundedRect(ctx, rightPanelX + 12, hpY, panelW - 24, rowH, 8);
  ctx.fillStyle = 'rgba(185, 28, 28, 0.85)'; fillRoundedRect(ctx, rightPanelX + 12, hpY, Math.max(16, (panelW - 24) * hpPercent), rowH, 8);
  ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1; strokeRoundedRect(ctx, rightPanelX + 12, hpY, panelW - 24, rowH, 8);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`❤️ HP: ${formatCompactNumber(currentHp)} / ${formatCompactNumber(maxHp)}`, rightPanelX + panelW / 2, hpY + 27);

  // EXP Bar (Amethyst Purple)
  const expY = rowStartY + rowH + 4;
  const currentExp = isSloth ? 0 : (userStats.exp || 0);
  const reqExp = isSloth ? 100 : Math.floor(100 * Math.pow(userStats.level || 1, 1.6));
  const expPercent = Math.min(1, Math.max(0, currentExp / reqExp));

  ctx.fillStyle = 'rgba(18, 10, 14, 0.85)'; fillRoundedRect(ctx, rightPanelX + 12, expY, panelW - 24, rowH, 8);
  ctx.fillStyle = 'rgba(126, 34, 206, 0.85)'; fillRoundedRect(ctx, rightPanelX + 12, expY, Math.max(16, (panelW - 24) * expPercent), rowH, 8);
  ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 1; strokeRoundedRect(ctx, rightPanelX + 12, expY, panelW - 24, rowH, 8);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`🔮 EXP: ${formatCompactNumber(currentExp)} / ${formatCompactNumber(reqExp)}`, rightPanelX + panelW / 2, expY + 27);

  // Location Row
  const locY = rowStartY + (rowH + 4) * 2;
  const currentArea = isSloth ? 1 : (userStats.current_area || 1);
  const currentWorldNum = isSloth ? 1 : Math.min(10, Math.floor((currentArea - 1) / 10) + 1);

  ctx.fillStyle = 'rgba(18, 10, 14, 0.85)'; fillRoundedRect(ctx, rightPanelX + 12, locY, panelW - 24, rowH, 8);
  ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 1; strokeRoundedRect(ctx, rightPanelX + 12, locY, panelW - 24, rowH, 8);
  ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Arial, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🏰 LOKASI REALM', rightPanelX + 24, locY + 27);
  ctx.fillStyle = '#fef08a'; ctx.font = 'bold 13px Arial, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(`World ${currentWorldNum} • Area ${currentArea}`, rightPanelX + panelW - 24, locY + 27);

  // Weapon Row
  const wpnY = rowStartY + (rowH + 4) * 3;
  const weaponStr = isSloth ? 'Ranting Kayu' : (cleanTextForCanvas(userStats.weaponName || 'Tangan Kosong') || 'Tangan Kosong');
  ctx.fillStyle = 'rgba(18, 10, 14, 0.85)'; fillRoundedRect(ctx, rightPanelX + 12, wpnY, panelW - 24, rowH, 8);
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1; strokeRoundedRect(ctx, rightPanelX + 12, wpnY, panelW - 24, rowH, 8);
  ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 12px Arial, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🗡️ SENJATA', rightPanelX + 24, wpnY + 27);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px Arial, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(truncateText(ctx, weaponStr, 250), rightPanelX + panelW - 24, wpnY + 27);

  // Armor Row
  const armY = rowStartY + (rowH + 4) * 4;
  const armorStr = isSloth ? 'Baju Lumat' : (cleanTextForCanvas(userStats.armorName || 'Baju Biasa') || 'Baju Biasa');
  ctx.fillStyle = 'rgba(18, 10, 14, 0.85)'; fillRoundedRect(ctx, rightPanelX + 12, armY, panelW - 24, rowH, 8);
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1; strokeRoundedRect(ctx, rightPanelX + 12, armY, panelW - 24, rowH, 8);
  ctx.fillStyle = '#60a5fa'; ctx.font = 'bold 12px Arial, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🛡️ ZIRAH PELINDUNG', rightPanelX + 24, armY + 27);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px Arial, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(truncateText(ctx, armorStr, 250), rightPanelX + panelW - 24, armY + 27);

  // Crimson Coins Row
  const coinY = rowStartY + (rowH + 4) * 5;
  ctx.fillStyle = 'rgba(18, 10, 14, 0.85)'; fillRoundedRect(ctx, rightPanelX + 12, coinY, panelW - 24, rowH, 8);
  ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1; strokeRoundedRect(ctx, rightPanelX + 12, coinY, panelW - 24, rowH, 8);
  ctx.fillStyle = '#f87171'; ctx.font = 'bold 12px Arial, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🪙 KOIN CRIMSON', rightPanelX + 24, coinY + 27);
  ctx.fillStyle = '#fca5a5'; ctx.font = 'bold 13px Arial, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(isSloth ? '0 Coins' : `${formatCompactNumber(userStats.crimson_coin || 0)} Coins`, rightPanelX + panelW - 24, coinY + 27);

  return canvas.toBuffer('image/png');
}

function drawFallbackAvatar(ctx, x, y, r, username) {
  ctx.fillStyle = '#2a1a1f';
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.fillStyle = '#d4af37';
  ctx.font = 'bold 32px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText((username || 'H')[0].toUpperCase(), x, y + 10);
}

function fillRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath(); ctx.moveTo(x + radius, y); ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius); ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height); ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius); ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y); ctx.closePath(); ctx.fill();
}

function strokeRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath(); ctx.moveTo(x + radius, y); ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius); ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height); ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius); ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y); ctx.closePath(); ctx.stroke();
}

function truncateText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 0 && ctx.measureText(truncated + '...').width > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return truncated + '...';
}

module.exports = { generateProfileCard };
