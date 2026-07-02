/* 클로드 코드 키보드 연습소 — 실제 클로드 코드 터미널 화면을 재현한 연습 트레이너 */
(function () {
  "use strict";

  const app = document.getElementById("app");
  const progressFill = document.getElementById("progressFill");
  const progressText = document.getElementById("progressText");
  const resetBtn = document.getElementById("resetBtn");

  // 운영체제 선택: 저장된 설정이 있으면 그걸 쓰고, 없으면 윈도우 기준으로 시작(수강생 다수가 윈도우).
  const detectedMac = /Mac|iPhone|iPad/.test(navigator.platform) || /Mac/.test(navigator.userAgent);
  const PLAT_KEY = "cc-keyboard-platform";
  let isMac = (localStorage.getItem(PLAT_KEY) || "win") === "mac";
  let MOD = isMac ? "⌘" : "Ctrl";

  const STORE_KEY = "cc-keyboard-progress";
  function loadProgress() {
    try { return new Set(JSON.parse(localStorage.getItem(STORE_KEY) || "[]")); }
    catch { return new Set(); }
  }
  function saveProgress(set) { localStorage.setItem(STORE_KEY, JSON.stringify([...set])); }
  let done = loadProgress();

  const kbd = (t) => `<span class="kbd">${t}</span>`;
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // ---------- 레슨 정의 (모두 실제 클로드 코드 상황을 재현) ----------
  // MOD(⌘/Ctrl)이 들어가는 문구가 있어, OS 토글 시 다시 만들 수 있도록 함수로 감쌉니다.
  function buildLessons() {
    return [
    {
      id: "arrows",
      title: "방향키로 메뉴 선택하기",
      desc: "클로드가 무언가 실행하기 전 물어보는 “허용 메뉴”를 방향키로 고릅니다.",
      keys: ["↑", "↓", "Enter"],
      task: "방향키(↑ ↓)로 ❯ 화살표를 목표 항목으로 옮긴 뒤 Enter를 누르세요.",
      mount: mountArrows,
    },
    {
      id: "space",
      title: "스페이스로 여러 개 선택하기",
      desc: "여러 파일을 컨텍스트에 추가할 때 스페이스바로 체크(◉)합니다.",
      keys: ["↑", "↓", "Space", "Enter"],
      task: "방향키로 이동하며 스페이스바로 표시된 파일만 선택하고 Enter로 확인하세요.",
      mount: mountSpace,
    },
    {
      id: "tab",
      title: "Shift+Tab으로 모드 바꾸기",
      desc: "클로드 코드의 작동 모드(일반 / 플랜 / 자동수락)를 Shift+Tab으로 전환합니다.",
      keys: ["Shift", "Tab"],
      task: "Shift+Tab을 눌러 “⏸ plan mode(플랜 모드)”로 전환하세요.",
      mount: mountTab,
    },
    {
      id: "copy",
      title: "복사·붙여넣기",
      desc: `명령어를 ${MOD}+C로 복사해 프롬프트 창에 ${MOD}+V로 붙여넣습니다.`,
      keys: [MOD, "C", "V"],
      task: `위 명령어를 복사(${MOD}+C)해서 아래 프롬프트 창에 붙여넣으세요(${MOD}+V).`,
      mount: mountCopy,
    },
    {
      id: "drag",
      title: "드래그 앤 드롭으로 이미지 넣기",
      desc: "스크린샷 같은 이미지를 프롬프트 창으로 끌어다 놓아 클로드에게 보여줍니다.",
      keys: ["🖱️ 끌기"],
      task: "이미지 파일을 마우스로 끌어서 프롬프트 창 안에 놓으세요.",
      mount: mountDrag,
    },
    {
      id: "enter",
      title: "Enter 전송 vs 줄바꿈",
      desc: "Enter는 곧바로 전송! 여러 줄을 쓰려면 Shift+Enter로 줄을 바꿉니다.",
      keys: ["Shift", "Enter"],
      task: "첫 줄을 쓰고 Shift+Enter로 줄바꿈, 둘째 줄을 쓴 뒤 Enter로 전송하세요.",
      mount: mountEnter,
    },
    {
      id: "esc",
      title: "Esc로 작업 중단하기",
      desc: "클로드가 원치 않는 작업을 시작하면, Esc 한 번으로 즉시 멈춥니다.",
      keys: ["Esc"],
      task: "클로드가 작업하는 중입니다. Esc를 눌러 멈춰보세요.",
      mount: mountEsc,
    },
    {
      id: "slash",
      title: "슬래시(/) 명령어 쓰기",
      desc: "/ 를 입력하면 명령어 메뉴가 뜹니다. 방향키로 고르고 Enter로 실행합니다.",
      keys: ["/", "↑", "↓", "Enter"],
      task: "프롬프트에 / 를 입력하고, 방향키로 /init 을 골라 Enter를 누르세요.",
      mount: mountSlash,
    },
    {
      id: "at",
      title: "@로 파일 지목하기",
      desc: "@ 를 입력하면 파일 목록이 떠서, 특정 파일을 콕 집어 알려줄 수 있습니다.",
      keys: ["@", "↑", "↓", "Enter"],
      task: "프롬프트에 @ 를 입력하고, 방향키로 src/report.js 를 골라 Enter를 누르세요.",
      mount: mountAt,
    },
    ];
  }
  let lessons = buildLessons();

  function refreshProgress() {
    const pct = Math.round((done.size / lessons.length) * 100);
    progressFill.style.width = pct + "%";
    progressText.textContent = `${done.size} / ${lessons.length} 완료`;
  }
  function markDone(id) {
    if (!done.has(id)) {
      done.add(id); saveProgress(done); refreshProgress(); celebrate();
    }
  }

  // ---------- 홈 ----------
  function renderHome() {
    cleanupKeyHandler();
    const cards = lessons.map((l, i) => {
      const isDone = done.has(l.id) ? "completed" : "";
      const keyChips = l.keys.map((k) => kbd(k)).join("");
      return `
        <button class="lesson-card ${isDone}" data-id="${l.id}">
          <span class="done-badge">완료 ✓</span>
          <span class="num">${i + 1}</span>
          <h3>${l.title}</h3>
          <p>${l.desc}</p>
          <div class="keys">${keyChips}</div>
        </button>`;
    }).join("");

    app.innerHTML = `
      <section class="intro">
        <h2>실제 클로드 코드 화면 그대로, 키보드를 손에 익혀요 ✋⌨️</h2>
        <p>아래 연습들은 클로드 코드를 쓰면서 <strong>매일 마주치는 실제 장면</strong>입니다.
        똑같은 화면에서 미리 연습해 두면, 실제 작업이 훨씬 편안해집니다. 틀려도 괜찮으니 될 때까지 해보세요!</p>
      </section>
      <div class="lesson-grid">${cards}</div>
    `;
    app.querySelectorAll(".lesson-card").forEach((btn) =>
      btn.addEventListener("click", () => openLesson(btn.dataset.id))
    );
    refreshProgress();
  }

  // ---------- 키 핸들러 관리 ----------
  let activeKeyHandler = null;
  function setKeyHandler(fn) {
    cleanupKeyHandler();
    activeKeyHandler = fn;
    window.addEventListener("keydown", fn);
  }
  function cleanupKeyHandler() {
    if (activeKeyHandler) { window.removeEventListener("keydown", activeKeyHandler); activeKeyHandler = null; }
  }

  function openLesson(id) {
    const lesson = lessons.find((l) => l.id === id);
    if (!lesson) return;
    cleanupKeyHandler();
    app.innerHTML = `
      <div class="lesson-view">
        <button class="back-btn" id="backBtn">← 목록으로</button>
        <div class="lesson-head">
          <h2>${lesson.title}</h2>
          <div class="task">${lesson.task}</div>
        </div>
        <div class="stage" id="stage"></div>
      </div>`;
    document.getElementById("backBtn").addEventListener("click", renderHome);
    lesson.mount(document.getElementById("stage"), () => onLessonComplete(lesson));
  }

  function onLessonComplete(lesson) {
    markDone(lesson.id);
    cleanupKeyHandler();
    const stage = document.getElementById("stage");
    if (!stage) return;
    const idx = lessons.findIndex((l) => l.id === lesson.id);
    const next = lessons[idx + 1];
    const allDone = done.size === lessons.length;
    stage.innerHTML = `
      <div class="success-panel">
        <div class="emoji">${allDone ? "🎉" : "🔥"}</div>
        <h3>${allDone ? "모든 연습을 마쳤어요!" : "잘하셨어요!"}</h3>
        <p>${allDone
          ? "이제 클로드 코드 조작이 한결 편해질 거예요. 실전에서도 자신 있게! 💪"
          : "실제 클로드 코드에서도 똑같이 하시면 됩니다."}</p>
        <div class="btn-row">
          ${next ? `<button class="btn" id="nextBtn">다음 연습: ${next.title} →</button>` : ""}
          <button class="btn ghost" id="homeBtn">목록으로</button>
        </div>
      </div>`;
    document.getElementById("homeBtn").addEventListener("click", renderHome);
    if (next) document.getElementById("nextBtn").addEventListener("click", () => openLesson(next.id));
  }

  /* ============================================================
     레슨 1 — 방향키로 허용 메뉴 선택 (실제 권한 프롬프트 재현)
  ============================================================ */
  function mountArrows(stage, done) {
    const options = [
      "예",
      "예, 이번 세션 동안 이런 수정을 모두 허용",
      "아니요, 클로드에게 다르게 하라고 알려주기 (esc)",
    ];
    const targetIdx = 1;
    let cur = 0;

    stage.innerHTML = `
      <div class="term">
        <div class="term-box">
          <div class="term-title"><span class="dot">✻</span> Edit file</div>
          <div class="term-dim">src/app.js</div>
          <div class="term-sep"></div>
          <div class="term-q">이 수정을 진행할까요?</div>
          <div id="opts"></div>
        </div>
        <div class="term-foot">↑/↓ 이동 · Enter 선택 · esc 취소</div>
      </div>
      <p class="hint">클로드가 파일을 고치기 전엔 늘 이렇게 물어봅니다. <strong>화살표 ❯ 를 “예, 모두 허용”에 맞추고 Enter</strong>를 누르세요.</p>
      <div class="status" id="st"></div>`;
    const opts = stage.querySelector("#opts");
    const st = stage.querySelector("#st");

    function draw() {
      opts.innerHTML = options.map((o, i) => {
        const sel = i === cur;
        return `<div class="term-opt ${sel ? "sel" : ""}">
          <span class="ptr">${sel ? "❯" : " "}</span>
          <span class="idx">${i + 1}.</span>
          <span class="txt">${esc(o)}</span>
        </div>`;
      }).join("");
    }
    draw();

    setKeyHandler((e) => {
      if (e.key === "ArrowUp") { e.preventDefault(); cur = (cur - 1 + options.length) % options.length; draw(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); cur = (cur + 1) % options.length; draw(); }
      else if (e.key === "Enter") {
        e.preventDefault();
        if (cur === targetIdx) {
          st.textContent = "정확히 선택했어요! ✅ 클로드가 수정을 이어서 진행합니다.";
          st.className = "status ok";
          setTimeout(done, 800);
        } else {
          st.textContent = "목표 항목이 아니에요. ↑/↓ 로 “예, 모두 허용”에 맞춘 뒤 Enter를 눌러보세요.";
          st.className = "status warn";
        }
      }
    });
  }

  /* ============================================================
     레슨 2 — 스페이스로 여러 파일 선택 (파일 추가 체크리스트 재현)
  ============================================================ */
  function mountSpace(stage, done) {
    const files = [
      { name: "src/report.js" },
      { name: "src/activity-log.js", want: true },
      { name: "README.md" },
      { name: "src/utils.js", want: true },
      { name: "package.json" },
    ];
    const want = new Set(files.map((f, i) => (f.want ? i : -1)).filter((i) => i >= 0));
    let cur = 0;
    const sel = new Set();

    stage.innerHTML = `
      <div class="term">
        <div class="term-box">
          <div class="term-title"><span class="dot">✻</span> 컨텍스트에 추가할 파일 선택</div>
          <div class="term-sep"></div>
          <div id="opts"></div>
        </div>
        <div class="term-foot">↑/↓ 이동 · space 선택 · Enter 확인</div>
      </div>
      <p class="hint">${kbd("↑")} ${kbd("↓")} 이동, ${kbd("Space")} 로 ◉ 표시, ${kbd("Enter")} 확인.
        <strong>“추가” 표시가 붙은 파일만</strong> 골라주세요.</p>
      <div class="status" id="st"></div>`;
    const opts = stage.querySelector("#opts");
    const st = stage.querySelector("#st");

    function draw() {
      opts.innerHTML = files.map((f, i) => {
        const on = sel.has(i);
        const isCur = i === cur;
        const tag = f.want ? `<span class="want">추가</span>` : "";
        return `<div class="term-opt ${isCur ? "sel" : ""}">
          <span class="ptr">${isCur ? "❯" : " "}</span>
          <span class="check">${on ? "◉" : "◯"}</span>
          <span class="txt">${esc(f.name)}</span>${tag}
        </div>`;
      }).join("");
    }
    draw();

    setKeyHandler((e) => {
      if (e.key === "ArrowUp") { e.preventDefault(); cur = (cur - 1 + files.length) % files.length; draw(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); cur = (cur + 1) % files.length; draw(); }
      else if (e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        sel.has(cur) ? sel.delete(cur) : sel.add(cur);
        draw();
      } else if (e.key === "Enter") {
        e.preventDefault();
        const ok = sel.size === want.size && [...want].every((i) => sel.has(i));
        if (ok) {
          st.textContent = "정확히 선택했어요! 📎 두 파일이 컨텍스트에 추가됩니다.";
          st.className = "status ok";
          setTimeout(done, 800);
        } else {
          st.textContent = "아직 정확하지 않아요. “추가” 표시가 붙은 파일만 ◉ 로 선택해 보세요.";
          st.className = "status warn";
        }
      }
    });
  }

  /* ============================================================
     레슨 3 — Shift+Tab 모드 전환 (실제 모드 라인 재현)
  ============================================================ */
  function mountTab(stage, done) {
    // 실제 클로드 코드 순환: 일반 → plan mode → auto-accept → 일반 ...
    const modes = [
      { label: "", foot: "" },
      { label: "⏸ plan mode on", cls: "mode-plan", foot: "(shift+tab 으로 순환)" },
      { label: "⏵⏵ auto-accept edits on", cls: "mode-auto", foot: "(shift+tab 으로 순환)" },
    ];
    let m = 0;

    stage.innerHTML = `
      <div class="term">
        <div class="term-box prompt">
          <span class="caret">&gt;</span>
          <span class="ph">클로드에게 시킬 일을 입력하는 창입니다…</span>
        </div>
        <div class="mode-line" id="modeLine">&nbsp;</div>
        <div class="term-foot">Shift+Tab 을 눌러 모드를 바꿔보세요</div>
      </div>
      <p class="hint"><strong>Shift+Tab</strong> 을 누를 때마다 모드가 바뀝니다:
        일반 → <span class="mode-plan">⏸ 플랜 모드</span> → <span class="mode-auto">⏵⏵ 자동수락</span> → 다시 일반.
        <br>목표는 <span class="mode-plan">⏸ plan mode</span> 로 맞추는 거예요.</p>
      <div class="status" id="st"></div>`;
    const modeLine = stage.querySelector("#modeLine");
    const st = stage.querySelector("#st");

    function draw() {
      const cur = modes[m];
      modeLine.className = "mode-line " + (cur.cls || "");
      modeLine.innerHTML = cur.label ? `${cur.label} <span class="mode-hint">${cur.foot}</span>` : "&nbsp;";
    }
    draw();

    setKeyHandler((e) => {
      if (e.key === "Tab" && e.shiftKey) {
        e.preventDefault();
        m = (m + 1) % modes.length;
        draw();
        if (m === 1) {
          st.textContent = "플랜 모드로 전환했어요! ⏸ 클로드가 먼저 계획을 세우고 실행 전 확인합니다.";
          st.className = "status ok";
          setTimeout(done, 900);
        } else {
          st.textContent = "";
          st.className = "status";
        }
      } else if (e.key === "Tab") {
        // 일반 Tab은 막아서 포커스가 창 밖으로 튀지 않게
        e.preventDefault();
        st.textContent = "Shift 키를 함께 눌러야 모드가 바뀝니다 — Shift+Tab!";
        st.className = "status warn";
      }
    });
  }

  /* ============================================================
     레슨 4 — 복사·붙여넣기 (프롬프트 창에 명령어 붙여넣기)
  ============================================================ */
  function mountCopy(stage, done) {
    const phrase = "npm run dev";

    stage.innerHTML = `
      <div class="copy-lead">
        <span class="copy-lead-label">복사할 명령어</span>
        <code class="source-inline" id="src" tabindex="0">${esc(phrase)}</code>
      </div>
      <div class="term">
        <div class="term-box prompt paste-prompt">
          <span class="caret">&gt;</span>
          <input type="text" id="dst" class="term-input" placeholder="여기를 클릭하고 ${MOD}+V 로 붙여넣기" autocomplete="off" />
        </div>
        <div class="term-foot">? for shortcuts</div>
      </div>
      <p class="hint">
        위 명령어를 마우스로 <strong>드래그해 선택</strong>하세요 (클릭 한 번이면 전체가 선택돼요) →
        ${kbd(MOD)}+${kbd("C")} 복사 → 프롬프트 창을 클릭하고 ${kbd(MOD)}+${kbd("V")} 붙여넣기.
      </p>
      <div class="status" id="st"></div>`;
    const dst = stage.querySelector("#dst");
    const st = stage.querySelector("#st");

    function check() {
      if (dst.value.trim() === phrase) {
        st.textContent = "정확히 붙여넣었어요! 📋 이제 Enter만 누르면 클로드가 실행합니다.";
        st.className = "status ok";
        setTimeout(done, 800);
      } else if (dst.value.trim().length > 0) {
        st.textContent = "붙여넣은 내용이 조금 달라요. 명령어를 다시 복사해 붙여넣어 볼까요?";
        st.className = "status warn";
      }
    }
    dst.addEventListener("input", check);
    dst.addEventListener("paste", () => setTimeout(check, 0));
  }

  /* ============================================================
     레슨 5 — 드래그 앤 드롭 (이미지를 프롬프트 창에 넣기)
  ============================================================ */
  function mountDrag(stage, done) {
    const files = [
      { id: "f1", icon: "📄", name: "회의록.pdf" },
      { id: "f2", icon: "🖼️", name: "오류_스크린샷.png", want: true },
      { id: "f3", icon: "📊", name: "점검표.xlsx" },
    ];
    const targetId = "f2";

    stage.innerHTML = `
      <div class="dnd-wrap">
        <div class="file-tray" id="tray">
          ${files.map((f) => `
            <div class="file" draggable="true" data-id="${f.id}">
              <span class="ficon">${f.icon}</span>
              <span>${f.name}</span>
              ${f.want ? `<span class="want">이 파일!</span>` : ""}
            </div>`).join("")}
        </div>
        <div class="term dnd-term">
          <div class="term-box prompt dropzone" id="zone">
            <span class="caret">&gt;</span>
            <span class="ph" id="zoneLabel">이미지를 여기로 끌어다 놓으세요…</span>
          </div>
          <div class="term-foot">이미지를 넣으면 클로드가 화면을 보고 도와줍니다</div>
        </div>
      </div>
      <p class="hint">파일을 마우스로 <strong>꾹 눌러 끌어서(drag)</strong> 프롬프트 창에 <strong>놓으면(drop)</strong> 됩니다.
        스크린샷을 클로드에게 보여줄 때 자주 쓰는 방법이에요.</p>
      <div class="status" id="st"></div>`;

    const zone = stage.querySelector("#zone");
    const zoneLabel = stage.querySelector("#zoneLabel");
    const st = stage.querySelector("#st");
    const fileEls = [...stage.querySelectorAll(".file")];
    let draggingId = null;

    fileEls.forEach((el) => {
      el.addEventListener("dragstart", (e) => {
        draggingId = el.dataset.id;
        el.classList.add("dragging");
        e.dataTransfer.setData("text/plain", el.dataset.id);
        e.dataTransfer.effectAllowed = "copy";
      });
      el.addEventListener("dragend", () => el.classList.remove("dragging"));
    });

    zone.addEventListener("dragover", (e) => { e.preventDefault(); zone.classList.add("over"); });
    zone.addEventListener("dragleave", () => zone.classList.remove("over"));
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      zone.classList.remove("over");
      const id = e.dataTransfer.getData("text/plain") || draggingId;
      const f = files.find((x) => x.id === id);
      if (!f) return;
      if (id === targetId) {
        const el = stage.querySelector(`.file[data-id="${id}"]`);
        if (el) el.classList.add("placed");
        zone.classList.add("filled");
        zoneLabel.textContent = `[이미지 ${f.name} 첨부됨]`;
        st.textContent = "드래그 앤 드롭 성공! 🎯 이제 무엇을 도와달라고 입력하면 됩니다.";
        st.className = "status ok";
        setTimeout(done, 900);
      } else {
        st.textContent = `“${f.name}” 말고, 표시된 이미지 파일을 끌어다 놓아 주세요.`;
        st.className = "status warn";
      }
    });
  }

  /* ============================================================
     레슨 6 — Enter 전송 vs 줄바꿈 (여러 줄 메시지 보내기)
  ============================================================ */
  function mountEnter(stage, done) {
    stage.innerHTML = `
      <div class="term">
        <div class="term-box prompt multiline">
          <span class="caret">&gt;</span>
          <textarea id="ta" class="term-input area" rows="1"
            placeholder="첫 줄 입력 → Shift+Enter 줄바꿈 → 둘째 줄 입력 → Enter 전송"></textarea>
        </div>
        <div class="term-foot">Enter 전송 · Shift+Enter 줄바꿈</div>
      </div>
      <p class="hint">
        클로드 코드에선 <strong>Enter를 누르는 순간 바로 전송</strong>됩니다.
        여러 줄로 길게 쓰고 싶을 땐 ${kbd("Shift")}+${kbd("Enter")} 로 줄을 바꾼 뒤, 마지막에 ${kbd("Enter")} 로 보내세요.
      </p>
      <div class="status" id="st"></div>`;
    const ta = stage.querySelector("#ta");
    const st = stage.querySelector("#st");
    const grow = () => { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px"; };
    setTimeout(() => ta.focus(), 50);

    ta.addEventListener("input", grow);
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.shiftKey) {
        e.preventDefault();
        const s = ta.selectionStart, en = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + "\n" + ta.value.slice(en);
        ta.selectionStart = ta.selectionEnd = s + 1;
        grow();
        st.textContent = "좋아요! Shift+Enter로 줄을 바꿨어요. 이어서 입력한 뒤 Enter로 보내보세요.";
        st.className = "status";
      } else if (e.key === "Enter") {
        e.preventDefault();
        const lines = ta.value.split("\n").filter((l) => l.trim().length);
        if (ta.value.includes("\n") && lines.length >= 2) {
          st.textContent = "전송 완료! 📨 여러 줄 메시지를 성공적으로 보냈습니다.";
          st.className = "status ok";
          setTimeout(done, 800);
        } else {
          st.textContent = "먼저 Shift+Enter로 줄을 바꿔 두 줄 이상 입력해 보세요. (Enter만 누르면 바로 전송돼요!)";
          st.className = "status warn";
        }
      }
    });
  }

  /* ============================================================
     레슨 7 — Esc로 작업 중단 (실행 중 인터럽트 재현)
  ============================================================ */
  function mountEsc(stage, done) {
    stage.innerHTML = `
      <div class="term">
        <div class="term-box" id="box">
          <div class="working" id="work">
            <span class="spinner">✻</span> 파일을 수정하는 중…
            <span class="term-dim">(esc 를 누르면 중단)</span>
          </div>
        </div>
        <div class="term-foot">클로드가 작업 중일 때, 멈추고 싶으면 Esc</div>
      </div>
      <p class="hint">
        클로드가 내가 원하지 않는 걸 시작했나요? 당황하지 말고 ${kbd("Esc")} <strong>한 번이면 즉시 멈춥니다.</strong>
        가장 중요한 “비상 정지” 버튼이에요.
      </p>
      <div class="status" id="st"></div>`;
    const work = stage.querySelector("#work");
    const st = stage.querySelector("#st");

    setKeyHandler((e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        work.innerHTML = `<span class="interrupted">⎿ 사용자가 중단함 (Interrupted by user)</span>`;
        st.textContent = "잘했어요! ⏹ Esc로 작업을 안전하게 멈췄습니다.";
        st.className = "status ok";
        setTimeout(done, 900);
      }
    });
  }

  /* ============================================================
     자동완성 메뉴 공통 (슬래시 명령어 / @ 파일)
  ============================================================ */
  function mountMenuLesson(stage, done, cfg) {
    stage.innerHTML = `
      <div class="term">
        <div class="term-box prompt">
          <span class="caret">&gt;</span>
          <input id="inp" class="term-input" placeholder="${cfg.placeholder}" autocomplete="off" spellcheck="false" />
        </div>
        <div class="ac-menu" id="menu"></div>
        <div class="term-foot">${cfg.foot}</div>
      </div>
      <p class="hint">${cfg.hint}</p>
      <div class="status" id="st"></div>`;
    const inp = stage.querySelector("#inp");
    const menu = stage.querySelector("#menu");
    const st = stage.querySelector("#st");
    let filtered = [];
    let cursor = 0;
    setTimeout(() => inp.focus(), 50);

    function recompute() {
      const v = inp.value;
      if (!v.startsWith(cfg.trigger)) { filtered = []; render(); return; }
      const q = v.slice(cfg.trigger.length).toLowerCase();
      filtered = cfg.items.filter((it) => it.name.toLowerCase().includes(q));
      if (cursor >= filtered.length) cursor = 0;
      render();
    }
    function render() {
      if (!filtered.length) { menu.classList.remove("open"); menu.innerHTML = ""; return; }
      menu.classList.add("open");
      menu.innerHTML = filtered.map((it, i) => `
        <div class="ac-item ${i === cursor ? "sel" : ""}">
          <span class="ptr">${i === cursor ? "❯" : " "}</span>
          <span class="ac-name">${cfg.trigger}${esc(it.name)}</span>
          <span class="ac-desc">${esc(it.desc || "")}</span>
        </div>`).join("");
    }

    inp.addEventListener("input", () => { cursor = 0; recompute(); });
    inp.addEventListener("keydown", (e) => {
      if (!menu.classList.contains("open")) return;
      if (e.key === "ArrowDown") { e.preventDefault(); cursor = (cursor + 1) % filtered.length; render(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); cursor = (cursor - 1 + filtered.length) % filtered.length; render(); }
      else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = filtered[cursor];
        inp.value = cfg.trigger + chosen.name;
        menu.classList.remove("open"); menu.innerHTML = "";
        if (chosen.name === cfg.targetName) {
          st.textContent = cfg.successMsg;
          st.className = "status ok";
          setTimeout(done, 800);
        } else {
          st.textContent = cfg.wrongMsg;
          st.className = "status warn";
        }
      }
    });
  }

  /* 레슨 8 — 슬래시 명령어 */
  function mountSlash(stage, done) {
    mountMenuLesson(stage, done, {
      trigger: "/",
      placeholder: "/ 를 입력해 명령어 메뉴 열기",
      foot: "/ 로 명령 메뉴 · ↑/↓ 이동 · Enter 실행",
      hint: `프롬프트에 ${kbd("/")} 를 입력하면 명령어 목록이 떠요. ${kbd("↑")} ${kbd("↓")} 로 고르고 ${kbd("Enter")}.
        <strong>/init</strong> 을 골라보세요. (글자를 더 입력하면 목록이 좁혀집니다)`,
      items: [
        { name: "help", desc: "도움말 보기" },
        { name: "clear", desc: "대화 비우기" },
        { name: "init", desc: "프로젝트 문서 만들기" },
        { name: "model", desc: "모델 바꾸기" },
        { name: "review", desc: "코드 리뷰" },
        { name: "config", desc: "설정 열기" },
      ],
      targetName: "init",
      successMsg: "정확해요! ⚡ /init 명령을 실행합니다.",
      wrongMsg: "다른 명령이에요. ↑/↓ 로 /init 을 골라 Enter를 눌러보세요.",
    });
  }

  /* 레슨 9 — @로 파일 지목 */
  function mountAt(stage, done) {
    mountMenuLesson(stage, done, {
      trigger: "@",
      placeholder: "@ 를 입력해 파일 목록 열기",
      foot: "@ 로 파일 목록 · ↑/↓ 이동 · Enter 선택",
      hint: `프롬프트에 ${kbd("@")} 를 입력하면 파일 목록이 떠요. ${kbd("↑")} ${kbd("↓")} 로 고르고 ${kbd("Enter")}.
        <strong>src/report.js</strong> 를 골라보세요.`,
      items: [
        { name: "src/report.js", desc: "보고서 생성" },
        { name: "src/activity-log.js", desc: "활동 로그" },
        { name: "src/utils.js", desc: "공용 함수" },
        { name: "README.md", desc: "설명 문서" },
        { name: "package.json", desc: "설정" },
      ],
      targetName: "src/report.js",
      successMsg: "정확해요! 📎 src/report.js 파일을 클로드에게 알려줬어요.",
      wrongMsg: "다른 파일이에요. ↑/↓ 로 src/report.js 를 골라 Enter를 눌러보세요.",
    });
  }

  /* ---------- 축하 효과 ---------- */
  function celebrate() {
    const colors = ["#e5432e", "#f79b2c", "#f6c454", "#1f9d63"];
    for (let i = 0; i < 40; i++) {
      const c = document.createElement("div");
      c.className = "confetti";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = 1.6 + Math.random() * 1.4 + "s";
      c.style.animationDelay = Math.random() * 0.3 + "s";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 3400);
    }
  }

  resetBtn.addEventListener("click", () => {
    if (confirm("진행 기록을 모두 지울까요?")) {
      done = new Set(); saveProgress(done); renderHome();
    }
  });

  /* ---------- 운영체제(윈도우/맥) 토글 ---------- */
  const osToggle = document.getElementById("osToggle");
  function updateOsUI() {
    osToggle.querySelectorAll(".os-btn").forEach((b) => {
      const active = (b.dataset.os === "mac") === isMac;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }
  function setPlatform(mac) {
    if (mac === isMac) return;
    isMac = mac;
    MOD = isMac ? "⌘" : "Ctrl";
    localStorage.setItem(PLAT_KEY, isMac ? "mac" : "win");
    lessons = buildLessons();   // MOD가 들어간 레슨 문구 다시 생성
    updateOsUI();
    renderHome();               // 현재 화면을 새 단축키 기준으로 다시 그림
  }
  osToggle.querySelectorAll(".os-btn").forEach((b) =>
    b.addEventListener("click", () => setPlatform(b.dataset.os === "mac"))
  );
  updateOsUI();

  renderHome();
})();
