import React, { useEffect, useRef } from 'react';
import './App.css';
// import './monacoLoader.js';
// import './game.js';
import icon from './assets/bg/icon.png';

// NOTE: This JSX mirrors the DOM structure from index.html so existing styles
// and ids keep working. You can move this into react-codingquest/src later.

export default function ReactApp() {
  const monacoRef = useRef(null);
  const xtermContainerRef = useRef(null);
  const xtermInstanceRef = useRef(null);

  useEffect(() => {
    // If the legacy initMonacoEditor is available on window, call it
    if (typeof window !== 'undefined' && typeof window.initMonacoEditor === 'function') {
      window.initMonacoEditor();
    }
    // Dynamically load xterm.js and initialize terminal
    // Keep compatibility: game.js continues writing to #outputText; we mirror it into xterm
    let observer;
    let loaded = false;
    const ensureXterm = () => new Promise((resolve) => {
      if (window.Terminal) return resolve();
      // load CSS
      const cssId = 'xterm-css-cdn';
      if (!document.getElementById(cssId)) {
        const link = document.createElement('link');
        link.id = cssId;
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/xterm@5.4.0/css/xterm.css';
        document.head.appendChild(link);
      }
      // load JS
      const jsId = 'xterm-js-cdn';
      if (!document.getElementById(jsId)) {
        const script = document.createElement('script');
        script.id = jsId;
        script.src = 'https://unpkg.com/xterm@5.4.0/lib/xterm.js';
        script.async = true;
        script.onload = () => resolve();
        document.body.appendChild(script);
      } else {
        resolve();
      }
    });

    const initXterm = async () => {
      try {
        await ensureXterm();
        if (loaded) return;
        loaded = true;
        if (!xtermContainerRef.current || !window.Terminal) return;
        const term = new window.Terminal({
          convertEol: true,
          cursorBlink: true,
          fontFamily: "Consolas, 'Courier New', monospace",
          fontSize: 14,
          theme: { background: '#0b1226' }
        });
        term.open(xtermContainerRef.current);
        xtermInstanceRef.current = term;

        // Mirror legacy #outputText into xterm
        const legacy = document.getElementById('outputText');
        if (legacy) {
          let lastText = legacy.textContent || '';
          if (lastText) term.writeln(lastText);
          observer = new MutationObserver(() => {
            const current = legacy.textContent || '';
            if (current === lastText) return;
            // Write only the appended diff to avoid duplications
            const diff = current.startsWith(lastText) ? current.slice(lastText.length) : current;
            if (diff) term.write(diff.replace(/\r?\n/g, '\r\n'));
            lastText = current;
          });
          observer.observe(legacy, { childList: true, characterData: true, subtree: true });
        }

        // Provide a convenience API for future writes
        window.writeToTerminal = (text) => {
          if (xtermInstanceRef.current) xtermInstanceRef.current.write((text || '').toString().replace(/\r?\n/g, '\r\n'));
        };
        window.writelnToTerminal = (text) => {
          if (xtermInstanceRef.current) xtermInstanceRef.current.writeln((text || '').toString());
        };
      } catch (e) {
        // swallow
      }
    };

    initXterm();

    return () => {
      if (observer) observer.disconnect();
      if (xtermInstanceRef.current) {
        try { xtermInstanceRef.current.dispose(); } catch (_) { }
        xtermInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div>
      <button className="exit-btn" onClick={() => window.exitGame && window.exitGame()}>🚪 Exit</button>

      <div id="languageScreen" className="screen">
        <div className="title-card">
          <h1 className="game-title">
            <img src={icon} className="title-icon" alt="CodingQuest RPG Icon" />
            <span> CodingQuest RPG </span>
            <img src={icon} className="title-icon" alt="CodingQuest RPG Icon" />
          </h1>
          <p className="subtitle">เลือกภาษาที่ต้องการเรียนรู้</p>
        </div>
        <div className="language-grid">
          <div className="language-card" onClick={() => window.selectLanguage && window.selectLanguage('python')}>
            <div className="lang-icon">🐍</div>
            <h3>Python</h3>
            <p>เริ่มต้นง่าย syntax กระชับ</p>
          </div>
          <div className="language-card" onClick={() => window.selectLanguage && window.selectLanguage('javascript')}>
            <div className="lang-icon">⚡</div>
            <h3>JavaScript</h3>
            <p>ภาษาของ Web Developer</p>
          </div>
          <div className="language-card" onClick={() => window.selectLanguage && window.selectLanguage('java')}>
            <div className="lang-icon">☕</div>
            <h3>Java</h3>
            <p>OOP แบบเข้มข้น</p>
          </div>
          <div className="language-card" onClick={() => window.selectLanguage && window.selectLanguage('cpp')}>
            <div className="lang-icon">⚙️</div>
            <h3>C++</h3>
            <p>Performance สูงสุด</p>
          </div>
          <div className="language-card" onClick={() => window.selectLanguage && window.selectLanguage('html')}>
            <div className="lang-icon">🌐</div>
            <h3>HTML</h3>
            <p>โครงสร้างหน้าเว็บ</p>
          </div>
          <div className="language-card" onClick={() => window.selectLanguage && window.selectLanguage('css')}>
            <div className="lang-icon">🎨</div>
            <h3>CSS</h3>
            <p>ตกแต่งและจัดเลย์เอาต์</p>
          </div>
          <div className="language-card" onClick={() => window.selectLanguage && window.selectLanguage('c')}>
            <div className="lang-icon">🧩</div>
            <h3>C</h3>
            <p>ภาษาพื้นฐานเชิงระบบ</p>
          </div>
        </div>
      </div>

      <div id="gameScreen" className="screen" style={{ display: 'none' }}>
        <div className="battle-area">
          <div className="boss-section">
            <div className="boss-card">
              <div className="boss-name">Bug Dragon</div>
              <div className="boss-hp-bar">
                <div className="boss-hp-fill" id="bossHpBar">
                  <span id="bossHpText">1000/1000</span>
                </div>
              </div>
            </div>
          </div>
          <div className="player-section">
            <div className="player-sprite" id="playerSprite">🧙‍♂️</div>
          </div>
        </div>

        <div className="input-container">
          <div className="code-editor">
            <div className="editor-header">
              <span className="lang-badge" id="currentLang">Python</span>
              <span className="editor-language-indicator" id="editorLanguage">🐍 Python</span>
            </div>
            <div className="editor-challenge">
              <span className="challenge-text" id="challengeText">// เขียนคำสั่งแสดงผล "Hello World"</span>
            </div>
            <div id="monacoEditor" ref={monacoRef} className="monaco-editor-container" />
            <textarea className="code-input" id="codeInput" placeholder="เขียนโค้ดที่นี่..." spellCheck={false} style={{ display: 'none' }} />
            <div className="output-section">
              <div className="output-label">🖥️ Terminal:</div>
              {/* New xterm terminal container */}
              <div className="output-display" style={{ padding: 0 }}>
                <div ref={xtermContainerRef} style={{ width: '100%', height: '200px' }} />
              </div>
              {/* Keep legacy outputText hidden so game.js can still write to it. We'll mirror to xterm. */}
              <div id="outputText" style={{ display: 'none' }} />
              <div className="input-prompt" id="inputPrompt" style={{ display: 'none' }}>
                <input type="text" className="input-inline" id="inputInline" placeholder="พิมพ์ค่าแล้วกด Enter..." />
              </div>
            </div>
            <div className="editor-footer">
              <button className="btn-submit" onClick={() => window.submitCode && window.submitCode()}>
                ⚔️ โจมตี (Ctrl+Enter)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


