import React, { useEffect } from 'react';

// Test panel converted from test.html to JSX.
// This component assumes the game logic in `game.js` is loaded globally
// and available on `window` (e.g., openShop, openBag, gameState, etc.).

export default function TestPanel() {
  useEffect(() => {
    // Ensure icon rendering works from project root: prefix 'public/' for asset paths
    (function () {
      const original = window.getIconHtml;
      window.getIconHtml = function (icon) {
        const isImage = typeof icon === 'string' && (icon.endsWith('.png') || icon.endsWith('.jpg') || icon.endsWith('.webp'));
        if (isImage) {
          const src = icon && icon.startsWith('asset/') ? ('public/' + icon) : icon;
          return `<img src="${src}" alt="icon" style="width:36px;height:36px;vertical-align:middle;object-fit:contain;">`;
        }
        return original ? original(icon) : icon;
      };
    })();

    function updateDisplay() {
      try {
        const gs = window.gameState;
        if (!gs) return;
        const setText = (id, text) => {
          const el = document.getElementById(id);
          if (el) el.textContent = text;
        };
        setText('displayLevel', gs.player?.level ?? '1');
        setText('displayHP', `${gs.player?.hp ?? 100}/${gs.player?.maxHp ?? 100}`);
        setText('displayATK', gs.player?.atk ?? '25');
        setText('displayGold', gs.player?.gold ?? '50');
        setText('displayBoss', gs.bossesDefeated ?? '0');
        setText('displaySP', gs.skillPoints ?? '0');
      } catch (_) {
        // ignore
      }
    }

    const intervalId = window.setInterval(updateDisplay, 2000);
    window.setTimeout(updateDisplay, 500);
    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="container">
      {/* Inline styles from original test.html */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Courier New', 'Angsana New', monospace; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%); color: #fff; min-height: 100vh; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; }
        h1 { text-align: center; font-size: 3rem; background: linear-gradient(45deg, #00d4ff, #ff00ff, #00ff88); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; margin-bottom: 30px; }
        .section { background: rgba(255, 255, 255, 0.05); border: 2px solid rgba(0, 212, 255, 0.3); border-radius: 15px; padding: 20px; margin-bottom: 20px; backdrop-filter: blur(10px); }
        .section h2 { color: #00d4ff; margin-bottom: 15px; font-size: 1.5rem; }
        .button-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; }
        .test-btn { padding: 15px 20px; background: linear-gradient(135deg, #00d4ff, #0984e3); border: 2px solid rgba(0, 212, 255, 0.5); border-radius: 10px; color: #fff; font-size: 1rem; font-weight: bold; cursor: pointer; transition: all 0.3s; text-align: center; }
        .test-btn:hover { transform: translateY(-3px); box-shadow: 0 10px 30px rgba(0, 212, 255, 0.4); background: linear-gradient(135deg, #0984e3, #00d4ff); }
        .test-btn.danger { background: linear-gradient(135deg, #ff6b9d, #c44569); border-color: rgba(255, 107, 157, 0.5); }
        .test-btn.danger:hover { background: linear-gradient(135deg, #c44569, #ff6b9d); box-shadow: 0 10px 30px rgba(255, 107, 157, 0.4); }
        .test-btn.success { background: linear-gradient(135deg, #00ff88, #00d4aa); border-color: rgba(0, 255, 136, 0.5); }
        .test-btn.success:hover { background: linear-gradient(135deg, #00d4aa, #00ff88); box-shadow: 0 10px 30px rgba(0, 255, 136, 0.4); }
        .test-btn.warning { background: linear-gradient(135deg, #ffc107, #ff9800); border-color: rgba(255, 193, 7, 0.5); }
        .test-btn.warning:hover { background: linear-gradient(135deg, #ff9800, #ffc107); box-shadow: 0 10px 30px rgba(255, 193, 7, 0.4); }
        .stats-display { background: rgba(0, 0, 0, 0.4); border-radius: 10px; padding: 15px; margin-top: 15px; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
        .stat-item { text-align: center; padding: 10px; background: rgba(255, 255, 255, 0.05); border-radius: 8px; }
        .stat-label { color: #00d4ff; font-size: 0.9rem; margin-bottom: 5px; }
        .stat-value { font-size: 1.5rem; font-weight: bold; color: #fff; }
        .input-group { margin: 10px 0; }
        .input-group label { display: block; color: #00d4ff; margin-bottom: 5px; }
        .input-group input, .input-group select { width: 100%; padding: 10px; background: rgba(0, 0, 0, 0.4); border: 2px solid rgba(0, 212, 255, 0.3); border-radius: 8px; color: #fff; font-size: 1rem; }
        .back-link { display: inline-block; margin-bottom: 20px; padding: 10px 20px; background: rgba(255, 255, 255, 0.1); border: 2px solid rgba(255, 255, 255, 0.3); border-radius: 8px; color: #fff; text-decoration: none; transition: all 0.3s; }
        .back-link:hover { background: rgba(255, 255, 255, 0.2); transform: translateX(-5px); }
      `,
        }}
      />

      <a href="index.html" className="back-link">← กลับสู่เกม</a>
      <h1>🧪 CodeQuest RPG - Test Panel</h1>

      {/* Stats Display */}
      <div className="section">
        <h2>📊 สถานะปัจจุบัน</h2>
        <div className="stats-display">
          <div className="stat-item">
            <div className="stat-label">Level</div>
            <div className="stat-value" id="displayLevel">1</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">HP</div>
            <div className="stat-value" id="displayHP">100/100</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">ATK</div>
            <div className="stat-value" id="displayATK">25</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Gold</div>
            <div className="stat-value" id="displayGold">50</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Boss Defeated</div>
            <div className="stat-value" id="displayBoss">0</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Skill Points</div>
            <div className="stat-value" id="displaySP">0</div>
          </div>
        </div>
      </div>

      {/* Modal Controls */}
      <div className="section">
        <h2>🎭 เปิด Modal / หน้าต่าง</h2>
        <div className="button-grid">
          <button className="test-btn" onClick={() => { window.openShop?.(); window.updateDisplay?.(); }}>🏪 เปิดร้านค้า</button>
          <button className="test-btn" onClick={() => { window.openBag?.(); window.updateDisplay?.(); }}>💼 เปิดกระเป๋า</button>
          <button className="test-btn" onClick={() => { window.openSkillTree?.(); window.updateDisplay?.(); }}>🌳 เปิด Skill Tree</button>
          <button className="test-btn" onClick={() => { window.openEquipment?.(); window.updateDisplay?.(); }}>⚙️ เปิดอุปกรณ์</button>
          <button className="test-btn" onClick={() => { window.openClassModal?.(); window.updateDisplay?.(); }}>⚔️ เลือกอาชีพ</button>
          <button className="test-btn" onClick={() => { if (!window.gameState?.currentChallenge) { window.loadChallenge?.(); } window.showTip?.(); window.updateDisplay?.(); }}>💡 แสดงคำใบ้</button>
        </div>
      </div>

      {/* Event Controls */}
      <div className="section">
        <h2>✨ ทดสอบ Events</h2>
        <div className="button-grid">
          <button className="test-btn success" onClick={() => { window.triggerRandomEvent?.(); window.updateDisplay?.(); }}>🎲 Random Event</button>
          <button className="test-btn" onClick={() => window.testSpecificEvent?.(4)}>🧝 พ่อค้าลึกลับ</button>
          <button className="test-btn" onClick={() => window.testSpecificEvent?.(5)}>🎰 เครื่องพนัน</button>
          <button className="test-btn" onClick={() => window.testSpecificEvent?.(6)}>🧪 หมอยาลึกลับ</button>
          <button className="test-btn success" onClick={() => {
            const goldEl = document.getElementById('goldReward');
            const expEl = document.getElementById('expReward');
            const itemEl = document.getElementById('itemReward');
            if (goldEl) goldEl.textContent = '100';
            if (expEl) expEl.textContent = '150';
            if (itemEl) itemEl.textContent = '🎁 ได้รับ ยาฟื้นเลือด 🧪';
            const modal = document.getElementById('victoryModal');
            if (modal) modal.style.display = 'flex';
            window.updateDisplay?.();
          }}>🎉 Victory Modal</button>
          <button className="test-btn danger" onClick={() => { window.gameOver?.(); window.updateDisplay?.(); }}>💀 Game Over</button>
        </div>
      </div>

      {/* Player Controls */}
      <div className="section">
        <h2>👤 จัดการผู้เล่น</h2>
        <div className="button-grid">
          <button className="test-btn warning" onClick={() => { if (window.gameState) { window.gameState.player.gold += 100; window.addLog?.(`💰 ได้รับ 100 Gold!`, 'log-defend'); window.updateUI?.(); } }}>💰 +100 Gold</button>
          <button className="test-btn warning" onClick={() => { if (window.gameState) { window.gameState.player.gold += 1000; window.addLog?.(`💰 ได้รับ 1000 Gold!`, 'log-defend'); window.updateUI?.(); } }}>💰 +1000 Gold</button>
          <button className="test-btn success" onClick={() => { if (window.gameState) { window.gameState.player.exp += 100; window.checkLevelUp?.(); window.addLog?.(`⭐ ได้รับ 100 EXP!`, 'log-defend'); window.updateUI?.(); } }}>⭐ +100 EXP</button>
          <button className="test-btn success" onClick={() => { if (window.gameState) { window.gameState.player.level++; window.gameState.player.maxHp += 20; window.gameState.player.hp = window.gameState.player.maxHp; window.gameState.player.atk += 5; window.gameState.skillPoints++; window.addLog?.(`🎊 Level Up! ขึ้นเป็น Level ${window.gameState.player.level}!`, 'log-defend'); window.updateUI?.(); } }}>🎊 Level Up</button>
          <button className="test-btn danger" onClick={() => { if (window.gameState) { window.gameState.player.hp = Math.max(0, window.gameState.player.hp - 50); window.addLog?.(`💢 ได้รับความเสียหาย 50!`, 'log-attack'); window.updateUI?.(); } }}>💢 -50 HP</button>
          <button className="test-btn success" onClick={() => { if (window.gameState) { window.gameState.player.hp = window.gameState.player.maxHp; window.addLog?.(`❤️ HP ฟื้นเต็ม!`, 'log-defend'); window.updateUI?.(); } }}>❤️ ฟื้น HP เต็ม</button>
          <button className="test-btn warning" onClick={() => { if (window.gameState) { window.gameState.skillPoints++; window.addLog?.(`📖 ได้รับ Skill Point +1!`, 'log-defend'); window.updateUI?.(); } }}>📖 +1 Skill Point</button>
          <button className="test-btn" onClick={() => { if (window.gameState) { Object.keys(window.gameState.inventory).forEach(k => { window.gameState.inventory[k] += 3; }); window.addLog?.(`🎁 ได้รับไอเทมทั้งหมด!`, 'log-defend'); window.updateUI?.(); } }}>🎁 เพิ่มไอเทมทั้งหมด</button>
        </div>
      </div>

      {/* Boss Controls */}
      <div className="section">
        <h2>👾 จัดการ Boss</h2>
        <div className="input-group">
          <label>ชื่อ Boss:</label>
          <input type="text" id="bossName" defaultValue="Test Boss" placeholder="ชื่อ Boss" />
        </div>
        <div className="input-group">
          <label>HP Boss:</label>
          <input type="number" id="bossHP" defaultValue={500} placeholder="HP" />
        </div>
        <div className="button-grid">
          <button className="test-btn" onClick={() => {
            const nameInput = document.getElementById('bossName');
            const hpInput = document.getElementById('bossHP');
            const name = nameInput && 'value' in nameInput ? nameInput.value : 'Test Boss';
            const hp = hpInput && 'value' in hpInput ? parseInt(hpInput.value, 10) : 500;
            if (window.gameState) {
              window.gameState.boss = { name, level: (window.gameState.bossesDefeated ?? 0) + 1, maxHp: hp, hp, atk: 30 };
              const bossNameEl = document.getElementById('bossName');
              if (bossNameEl) bossNameEl.textContent = `${name} (Lv.${window.gameState.boss.level})`;
              window.addLog?.(`🎯 ${name} ปรากฏตัว!`, 'log-info');
              window.updateUI?.();
            }
          }}>🎯 สร้าง Boss ใหม่</button>
          <button className="test-btn danger" onClick={() => { if (window.gameState) { window.gameState.boss.hp = 0; window.bossDefeated?.(); } }}>💥 ฆ่า Boss ทันที</button>
          <button className="test-btn" onClick={() => window.loadNextBoss?.()}>➡️ Boss ถัดไป</button>
        </div>
      </div>

      {/* Item Controls */}
      <div className="section">
        <h2>🎒 จัดการไอเทม</h2>
        <div className="button-grid">
          <button className="test-btn" onClick={() => { window.gameState && (window.gameState.inventory['health_potion'] += 5); window.addLog?.('🧪 +5 ยาฟื้นเลือด', 'log-defend'); window.updateUI?.(); }}>🧪 +5 ยาฟื้นเลือด</button>
          <button className="test-btn" onClick={() => { window.gameState && (window.gameState.inventory['exp_boost'] += 3); window.addLog?.('📚 +3 หนังสือ EXP', 'log-defend'); window.updateUI?.(); }}>📚 +3 หนังสือ EXP</button>
          <button className="test-btn" onClick={() => { window.gameState && (window.gameState.inventory['gold_boost'] += 3); window.addLog?.('💰 +3 ถุงทอง', 'log-defend'); window.updateUI?.(); }}>💰 +3 ถุงทอง</button>
          <button className="test-btn" onClick={() => { window.gameState && (window.gameState.inventory['full_heal'] += 2); window.addLog?.('✨ +2 ยาเทพ', 'log-defend'); window.updateUI?.(); }}>✨ +2 ยาเทพ</button>
          <button className="test-btn" onClick={() => { window.gameState && (window.gameState.inventory['shield'] += 3); window.addLog?.('🛡️ +3 โล่', 'log-defend'); window.updateUI?.(); }}>🛡️ +3 โล่</button>
          <button className="test-btn" onClick={() => { window.gameState && (window.gameState.inventory['damage_boost'] += 3); window.addLog?.('⚡ +3 น้ำยาพลัง', 'log-defend'); window.updateUI?.(); }}>⚡ +3 น้ำยาพลัง</button>
          <button className="test-btn" onClick={() => { window.gameState && (window.gameState.inventory['skill_point'] += 2); window.addLog?.('📖 +2 คัมภีร์ทักษะ', 'log-defend'); window.updateUI?.(); }}>📖 +2 คัมภีร์ทักษะ</button>
          <button className="test-btn danger" onClick={() => { if (window.gameState) { Object.keys(window.gameState.inventory).forEach(k => { window.gameState.inventory[k] = 0; }); window.addLog?.('🗑️ ล้างกระเป๋าแล้ว!', 'log-info'); window.updateUI?.(); } }}>🗑️ ล้างกระเป๋า</button>
        </div>
      </div>

      {/* Equipment Controls */}
      <div className="section">
        <h2>⚔️ จัดการอุปกรณ์</h2>
        <div className="button-grid">
          <button className="test-btn" onClick={() => { const pool = window.equipmentDatabase?.weapon || []; if (pool.length) { const eq = { ...pool[Math.floor(Math.random() * pool.length)], type: 'weapon' }; window.gameState?.equipmentInventory.push(eq); window.addLog?.(`✨ ได้รับ ${eq.name}!`, 'log-defend'); const prev = document.getElementById('equipIconPreview'); if (prev && typeof window.getIconHtml === 'function') { prev.innerHTML = `${window.getIconHtml(eq.icon)}\xA0${eq.name}`; } window.updateUI?.(); } else { window.addLog?.('⚠️ ไม่มีอุปกรณ์ประเภทนี้', 'log-info'); } }}>🗡️ สุ่มอาวุธ</button>
          <button className="test-btn" onClick={() => { const pool = window.equipmentDatabase?.armor || []; if (pool.length) { const eq = { ...pool[Math.floor(Math.random() * pool.length)], type: 'armor' }; window.gameState?.equipmentInventory.push(eq); window.addLog?.(`✨ ได้รับ ${eq.name}!`, 'log-defend'); window.updateUI?.(); } else { window.addLog?.('⚠️ ไม่มีอุปกรณ์ประเภทนี้', 'log-info'); } }}>🛡️ สุ่มเกราะ</button>
          <button className="test-btn" onClick={() => { const pool = window.equipmentDatabase?.accessory || []; if (pool.length) { const eq = { ...pool[Math.floor(Math.random() * pool.length)], type: 'accessory' }; window.gameState?.equipmentInventory.push(eq); window.addLog?.(`✨ ได้รับ ${eq.name}!`, 'log-defend'); window.updateUI?.(); } else { window.addLog?.('⚠️ ไม่มีอุปกรณ์ประเภทนี้', 'log-info'); } }}>💍 สุ่มเครื่องประดับ</button>
          <button className="test-btn success" onClick={() => { const w = window.equipmentDatabase?.weapon?.find(eq => eq.rarity === 'legendary'); if (w) window.gameState?.equipmentInventory.push({ ...w, type: 'weapon' }); const a = window.equipmentDatabase?.armor?.find(eq => eq.rarity === 'legendary'); if (a) window.gameState?.equipmentInventory.push({ ...a, type: 'armor' }); const acc = window.equipmentDatabase?.accessory?.find(eq => eq.rarity === 'legendary'); if (acc) window.gameState?.equipmentInventory.push({ ...acc, type: 'accessory' }); window.addLog?.('👑 ได้รับชุดอุปกรณ์ Legendary!', 'log-defend'); window.updateUI?.(); }}>👑 ชุดอุปกรณ์ Legendary</button>
          <button className="test-btn danger" onClick={() => { if (window.gameState) { window.gameState.equipmentInventory = []; window.gameState.equipment.weapon = null; window.gameState.equipment.armor = null; window.gameState.equipment.accessory = null; window.addLog?.('🗑️ ล้างอุปกรณ์แล้ว!', 'log-info'); window.updateUI?.(); } }}>🗑️ ล้างอุปกรณ์</button>
        </div>
        <div className="stats-display" style={{ marginTop: '15px' }}>
          <div className="stat-item">
            <div className="stat-label">Icon Preview</div>
            <div className="stat-value" id="equipIconPreview">-</div>
          </div>
        </div>
        <div className="stats-display" style={{ marginTop: '15px' }}>
          <div className="stat-item" style={{ gridColumn: '1 / -1', textAlign: 'left' }}>
            <div className="stat-label">Battle Log</div>
            <div id="logContent" style={{ minHeight: '80px', padding: '10px', background: 'rgba(0,0,0,0.3)', borderRadius: '8px' }}></div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="section">
        <h2>⚡ Quick Actions</h2>
        <div className="button-grid">
          <button className="test-btn success" onClick={() => { if (window.gameState) { window.gameState.player.level = 99; window.gameState.player.maxHp = 2000; window.gameState.player.hp = 2000; window.gameState.player.atk = 500; window.gameState.player.gold = 99999; window.gameState.skillPoints = 50; window.addLog?.('🚀 Max Stats!', 'log-defend'); window.updateUI?.(); } }}>🚀 Max Stats</button>
          <button className="test-btn warning" onClick={() => { if (window.confirm('ต้องการ Reset เกมหรือไม่?')) { window.location.reload(); } }}>🔄 Reset Game</button>
          <button className="test-btn" onClick={() => { const evt = new Event('force-update-display'); window.dispatchEvent(evt); }}>🔃 Refresh Display</button>
        </div>
      </div>

      {/* Reuse modals and structures from main page so IDs exist for game.js */}
      {/* Bag Modal */}
      <div id="bagModal" className="modal">
        <div className="modal-content bag-content">
          <div className="modal-header">
            <h2>💼 กระเป๋า</h2>
            <button className="close-btn" onClick={() => window.closeBag?.()}>✕</button>
          </div>
          <div className="bag-tabs">
            <button className="tab-btn active" id="tabItems" onClick={() => window.switchBagTab?.('items')}>📦 ไอเทม</button>
            <button className="tab-btn" id="tabSell" onClick={() => window.switchBagTab?.('sell')}>💰 ขายของ</button>
          </div>
          <div className="bag-grid" id="bagItems"></div>
          <div className="sell-grid" id="sellItems" style={{ display: 'none' }}></div>
          <div className="bag-footer">
            <span>💰 Gold: <span id="bagGold">50</span></span>
          </div>
        </div>
      </div>

      {/* Tip Modal */}
      <div id="tipModal" className="modal">
        <div className="modal-content tip-content">
          <div className="modal-header">
            <h2>💡 คำใบ้</h2>
            <button className="close-btn" onClick={() => window.closeTip?.()}>✕</button>
          </div>
          <div className="tip-body" id="tipBody">
            <div className="tip-section">
              <h3>🎯 เป้าหมาย:</h3>
              <p id="tipGoal"></p>
            </div>
            <div className="tip-section">
              <h3>📝 ตัวอย่าง:</h3>
              <div className="code-example" id="tipExample"></div>
            </div>
            <div className="tip-section">
              <h3>💭 คำแนะนำ:</h3>
              <p id="tipHint"></p>
            </div>
          </div>
        </div>
      </div>

      {/* Shop Modal */}
      <div id="shopModal" className="modal">
        <div className="modal-content shop-content">
          <div className="modal-header">
            <h2>🏪 ร้านค้า</h2>
            <button className="close-btn" onClick={() => window.closeShop?.()}>✕</button>
          </div>
          <p className="shop-welcome">ยินดีต้อนรับนักผจญภัย! มีของดีๆ มาฝากครับ</p>
          <div className="shop-grid" id="shopItems"></div>
          <div className="shop-footer">
            <span>💰 เงินของคุณ: <span id="shopGold">50</span></span>
          </div>
        </div>
      </div>

      {/* Event Modal */}
      <div id="eventModal" className="modal">
        <div className="modal-content event-content">
          <div className="event-icon" id="eventIcon">✨</div>
          <h2 id="eventTitle">Random Event!</h2>
          <p id="eventDescription"></p>
          <div id="eventChoices" className="event-choices" style={{ display: 'none' }}></div>
          <button className="btn-continue" onClick={() => window.closeEvent?.()}>ดำเนินการต่อ</button>
        </div>
      </div>

      {/* Victory Modal */}
      <div id="victoryModal" className="modal">
        <div className="modal-content victory-content">
          <div className="victory-icon">🎉</div>
          <h2>VICTORY!</h2>
          <div className="rewards">
            <p>💰 Gold: +<span id="goldReward">0</span></p>
            <p>⭐ EXP: +<span id="expReward">0</span></p>
            <p id="itemReward"></p>
          </div>
          <button className="btn-continue" onClick={() => window.nextStage?.()}>ดำเนินการต่อ</button>
        </div>
      </div>

      {/* Game Over Modal */}
      <div id="gameOverModal" className="modal">
        <div className="modal-content gameover-content">
          <div className="gameover-icon">💀</div>
          <h2>GAME OVER</h2>
          <div className="final-stats">
            <p>🏆 Boss ที่ปราบ: <span id="finalBoss">0</span></p>
            <p>🎖️ Level สูงสุด: <span id="finalLevel">1</span></p>
            <p>💰 Gold ที่เก็บได้: <span id="finalGold">0</span></p>
          </div>
          <button className="btn-restart" onClick={() => window.location.reload()}>🔄 เริ่มใหม่</button>
        </div>
      </div>

      {/* Class Selection Modal */}
      <div id="classModal" className="modal">
        <div className="modal-content class-content">
          <div className="modal-header">
            <h2>⚔️ เลือกอาชีพ</h2>
            <button className="close-btn" onClick={() => window.closeClassModal?.()}>✕</button>
          </div>
          <div className="language-grid" id="classGrid">
            <div className="language-card" onClick={() => window.selectClass?.('warrior')}>
              <div className="lang-icon">⚔️</div>
              <h3>นักรบ</h3>
              <p>พลังโจมตีสูง HP ปานกลาง</p>
              <div className="class-stats">
                <div>❤️ HP: 120</div>
                <div>⚔️ ATK: 35</div>
                <div>💥 Critical +10%</div>
              </div>
            </div>
            <div className="language-card" onClick={() => window.selectClass?.('mage')}>
              <div className="lang-icon">🔮</div>
              <h3>นักเวทย์</h3>
              <p>พลังโจมตีสูงมาก HP ต่ำ</p>
              <div className="class-stats">
                <div>❤️ HP: 80</div>
                <div>⚔️ ATK: 40</div>
                <div>✨ Damage +20%</div>
              </div>
            </div>
            <div className="language-card" onClick={() => window.selectClass?.('tank')}>
              <div className="lang-icon">🛡️</div>
              <h3>แทงค์</h3>
              <p>HP สูงมาก พลังโจมตีต่ำ</p>
              <div className="class-stats">
                <div>❤️ HP: 150</div>
                <div>⚔️ ATK: 20</div>
                <div>🛡️ Defense +15%</div>
              </div>
            </div>
            <div className="language-card" onClick={() => window.selectClass?.('rogue')}>
              <div className="lang-icon">🗡️</div>
              <h3>นักล่า</h3>
              <p>สมดุล Critical สูง</p>
              <div className="class-stats">
                <div>❤️ HP: 100</div>
                <div>⚔️ ATK: 30</div>
                <div>💥 Critical +15%</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Skill Tree Modal */}
      <div id="skillTreeModal" className="modal">
        <div className="modal-content skill-content">
          <div className="modal-header">
            <h2>🌳 Skill Tree</h2>
            <button className="close-btn" onClick={() => window.closeSkillTree?.()}>✕</button>
          </div>
          <div className="skill-header">
            <div className="skill-points">
              <span>⭐ Skill Points: <span id="skillPoints">0</span></span>
            </div>
          </div>
          <div className="skill-tree-container" id="skillTreeContainer"></div>
        </div>
      </div>

      {/* Equipment Modal */}
      <div id="equipmentModal" className="modal">
        <div className="modal-content equipment-content">
          <div className="modal-header">
            <h2>⚙️ อุปกรณ์</h2>
            <button className="close-btn" onClick={() => window.closeEquipment?.()}>✕</button>
          </div>
          <div className="equipment-section">
            <h3>🎒 สวมใส่อยู่</h3>
            <div className="equipped-items" id="equippedItems">
              <div className="equip-slot">
                <div className="slot-label">🗡️ อาวุธ</div>
                <div className="slot-item" id="equippedWeapon">-</div>
              </div>
              <div className="equip-slot">
                <div className="slot-label">🛡️ เกราะ</div>
                <div className="slot-item" id="equippedArmor">-</div>
              </div>
              <div className="equip-slot">
                <div className="slot-label">💍 เครื่องประดับ</div>
                <div className="slot-item" id="equippedAccessory">-</div>
              </div>
            </div>
          </div>
          <div className="equipment-section">
            <h3>📦 กระเป๋าอุปกรณ์</h3>
            <div className="equipment-inventory" id="equipmentInventory"></div>
          </div>
        </div>
      </div>
    </div>
  );
}


