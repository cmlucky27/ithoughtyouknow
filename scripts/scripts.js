
// ========== Sound Effects ==========

const sounds = {
  unlock: "audio/unlock.mp3",
  recovery: "audio/recovery.mp3",
  complete: "audio/complete.mp3",
  send: "audio/send.mp3",
  error: "audio/error.mp3",
  typing: "audio/typing.mp3"
};

const gameSound = new Audio();
let soundTimer;

function stopGameSound() {
  clearTimeout(soundTimer);
  gameSound.pause();
}

function playSound(name) {
  if (!soundEffectsEnabled()) {
    return;
  }

  stopGameSound();

  gameSound.src = sounds[name];
  gameSound.volume = 0.4;

  gameSound.play().then(() => {
    if (name === "typing") {
      soundTimer = setTimeout(() => {
        gameSound.pause();
      }, 150);
    }
  }).catch(() => {});
}

function checkMilestone(screen = location.hash, playEffect = false) {
  const previousProgress = getProgress();

  if (screen === "#chat-gui") {
    localStorage.setItem("messages", "found");

  } else if (screen === "#hidden") {
    localStorage.setItem("photos", "found");

  } else if (screen === "#feed") {
    localStorage.setItem("instagram", "found");

  } else if (screen === "#player") {
    localStorage.setItem("music", "found");

  } else if (screen === "#memo-july") {
    localStorage.setItem("memos", "july-found");

  } else if (screen === "#reset") {
    const progress = [
      "messages",
      "photos",
      "instagram",
      "music",
      "memos",
      "introSeen"
    ];

    progress.forEach((name) => {
      localStorage.removeItem(name);
    });
  }

  const newProgress = getProgress();

  if (playEffect && newProgress > previousProgress) {
    if (newProgress === 100) {
      playSound("complete");
    } else {
      playSound("recovery");
    }
  }
}

function getProgress() {
  let percent = 0;

  if (localStorage.getItem("messages") === "found") {
    percent = percent + 25;
  }
  if (localStorage.getItem("photos") === "found") {
    percent = percent + 25;
  }
  if (localStorage.getItem("instagram") === "found") {
    percent = percent + 20;
  }
  if (localStorage.getItem("music") === "found") {
    percent = percent + 10;
  }
  if (localStorage.getItem("memos") === "july-found") {
    percent = percent + 20;
  }

  return percent;
}

function showProgress() {
  const number = document.querySelector(".widget-number");
  const fill = document.querySelector(".widget-fill");
  const hint = document.querySelector(".widget-hint");
  const widget = document.querySelector(".widget-progress");

  if (number === null) {
    return;
  }

  const percent = getProgress();
  number.textContent = percent + "%";
  fill.style.width = percent + "%";
  widget.classList.toggle("is-complete", percent === 100);

  if (percent === 100) {
    hint.textContent = "All memories recovered. Tap to continue.";
    widget.href = "ending.html";
  }
}

function showDiscoveries() {
  const names = ["messages", "photos", "instagram", "music", "memos"];
  let count = 0;                                    // 第 29 步加：数一数找到了几个

  names.forEach((name) => {
    const item = document.querySelector("#item-" + name);
    if (item === null) {
      return;
    }
    if (localStorage.getItem(name) === (name === "memos" ? "july-found" : "found")) {
      item.classList.add("done");
      item.querySelector(".discover-status").textContent = "Found";
      count = count + 1;                            // 第 29 步加
    }
  });

  // 第 29 步加：把数量写进进度卡片（只有 Discoveries 有这一行）
  const countText = document.querySelector(".discover-count");
  if (countText !== null) {
    countText.textContent = count + " of 5 memories recovered";
  }
}

function showUnlocked() {
  const row = document.querySelector(".album-row");

  // 只有 Photos 有这张卡片
  if (row === null) {
    return;
  }

  if (localStorage.getItem("photos") === "found") {
    row.classList.add("unlocked");
  }
}


checkMilestone();
showProgress();
showDiscoveries();
showUnlocked();                                     


window.addEventListener("hashchange", () => checkMilestone());
window.addEventListener("hashchange", showUnlocked);  


function showRealTime() {
  const now = new Date();

  let hours = now.getHours();
  let minutes = now.getMinutes();

  hours = hours % 12;
  if (hours === 0) {
    hours = 12;
  }

  if (minutes < 10) {
    minutes = "0" + minutes;
  }

  const clocks = document.querySelectorAll(".real-time");
  for (const clock of clocks) {
    clock.textContent = hours + ":" + minutes;
  }
}

showRealTime();
setInterval(showRealTime, 1000);


function setupIntro() {
  const intro = document.querySelector("#intro");

  if (intro === null) {
    return;
  }

  if (localStorage.getItem("introSeen") === "yes") {
    return;
  }

  const slides = intro.querySelectorAll(".intro-slide");
  const dots = intro.querySelectorAll(".intro-dot");
  const nextButton = intro.querySelector(".intro-next");
  const skipButton = intro.querySelector(".intro-skip");
  let current = 0;                       // 现在显示第几张（从 0 开始数）

  intro.hidden = false;                  // 去掉 hidden，引导层出现
  nextButton.focus();                    // 键盘玩家可以直接按 Enter

  // 换到第 number 张卡片
  function showSlide(number) {
    slides[current].classList.remove("active");
    dots[current].classList.remove("active");

    current = number;

    slides[current].classList.add("active");
    dots[current].classList.add("active");

  
    if (current === slides.length - 1) {
      nextButton.textContent = "Start";
    }
  }

  // 关闭引导层
  function closeIntro() {
    localStorage.setItem("introSeen", "yes");
    intro.classList.add("closing");      // 播放淡出动画

    setTimeout(() => {
      intro.hidden = true;               // 0.3 秒后真正藏起来
      intro.classList.remove("closing");
         // 让 Unlock 按钮发光
      const unlock = document.querySelector(".unlock-btn");
      unlock.classList.add("hint");
      unlock.addEventListener("click", () => {
        unlock.classList.remove("hint");
      });
    }, 300);
  }

  nextButton.addEventListener("click", () => {
    if (current < slides.length - 1) {
      showSlide(current + 1);            // 还没到最后一张：翻下一页
    } else {
      closeIntro();                      // 已经是最后一张：关闭
    }
  });

  skipButton.addEventListener("click", closeIntro);
}

setupIntro();

// ========== Settings：深色模式、字体大小、减少动态效果 ==========

// 按照存下来的设置，给 <html> 加上或去掉 class（每个页面都会执行）
function applySettings() {
  const root = document.documentElement;   // 就是 <html> 这个元素

  root.classList.toggle("dark", localStorage.getItem("dark") === "on");
  root.classList.toggle("reduce-motion", localStorage.getItem("motion") === "reduce");

  root.classList.remove("text-small", "text-large");
  const size = localStorage.getItem("textSize");
  if (size === "small" || size === "large") {
    root.classList.add("text-" + size);
  }
}

// System sound effects are independent of music and voice recordings.
function soundEffectsEnabled() {
  return localStorage.getItem("soundEffects") !== "off";
}

// 让 Settings 页面上的开关和按钮起作用（只有 index.html 有）
function setupSettings() {
  const darkToggle = document.querySelector("#dark-toggle");

  if (darkToggle === null) {
    return;
  }

  const motionToggle = document.querySelector("#motion-toggle");
  const soundEffectsToggle = document.querySelector("#sound-effects-toggle");
  const sizeOptions = document.querySelectorAll('input[name="text-size"]');
  const replayButton = document.querySelector("#replay-intro");

  // 1. 打开页面时，让开关显示成之前存的状态
  darkToggle.checked = localStorage.getItem("dark") === "on";
  motionToggle.checked = localStorage.getItem("motion") === "reduce";
  if (soundEffectsToggle !== null) {
    soundEffectsToggle.checked = soundEffectsEnabled();
  }

  const savedSize = localStorage.getItem("textSize") || "default";
  sizeOptions.forEach((option) => {
    option.checked = option.value === savedSize;
  });

  // 2. 深色模式开关
  darkToggle.addEventListener("change", () => {
    if (darkToggle.checked) {
      localStorage.setItem("dark", "on");
    } else {
      localStorage.removeItem("dark");
    }
    applySettings();
  });

  // 3. 减少动态效果开关
  motionToggle.addEventListener("change", () => {
    if (motionToggle.checked) {
      localStorage.setItem("motion", "reduce");
    } else {
      localStorage.removeItem("motion");
    }
    applySettings();
  });

  // Save the sound effects preference for every game page.
  if (soundEffectsToggle !== null) {
    soundEffectsToggle.addEventListener("change", () => {
      localStorage.setItem("soundEffects", soundEffectsToggle.checked ? "on" : "off");
    });
  }

  // 4. 字体大小：三个选项哪个被选中，就存哪个
  sizeOptions.forEach((option) => {
    option.addEventListener("change", () => {
      localStorage.setItem("textSize", option.value);
      applySettings();
    });
  });

  // 5. 重新显示引导卡片
  replayButton.addEventListener("click", () => {
    localStorage.removeItem("introSeen");
    location.hash = "lock";      // 回到锁屏
    location.reload();           // 重新载入页面，引导卡片就会出现
  });
}

applySettings();
setupSettings();

// ========== 已经解开的密码，不用再输一次 ==========
function skipSolvedPasscodes() {

  // Photos：Hidden 相册那一行，直接通向相册
  const albumRow = document.querySelector(".album-row");
  if (albumRow !== null && localStorage.getItem("photos") === "found") {
    albumRow.href = "#hidden";
  }

 // Voice Memos：解锁后更新录音卡片
const lockedMemo = document.querySelector(".memo-locked");

if (lockedMemo !== null &&
    localStorage.getItem("memos") === "july-found") {

  lockedMemo.href = "#memo-july";

  // 获取另一条已解锁录音的图标
  const openMemo = document.querySelector(".memo-open");

  // 替换锁定图标
  lockedMemo.querySelector(".memo-icon").innerHTML =
    openMemo.querySelector(".memo-icon").innerHTML;

  lockedMemo.querySelector(".memo-btn").innerHTML =
    openMemo.querySelector(".memo-btn").innerHTML;

  // 移除锁定提示
  lockedMemo.querySelector(".memo-note").remove();

  // 将黄色锁定样式替换成绿色解锁样式
  lockedMemo.classList.replace("memo-locked", "memo-open");
}

  // Instagram：打开 App 时，如果已经登录过，直接跳到首页
  const login = document.querySelector("#ig-login");
  if (login !== null && localStorage.getItem("instagram") === "found") {
    if (location.hash === "" || location.hash === "#ig-login") {
      location.replace("#feed");
    }
  }
}

skipSolvedPasscodes();
window.addEventListener("hashchange", skipSolvedPasscodes);

// Swipe right from the phone's left edge to return Home.
function setupSwipeHome() {
  const phoneScreen = document.querySelector(".phone-screen");
  if (!phoneScreen || document.querySelector(".ending-page")) return;

  const edgeWidth = 36;
  const swipeDistance = 75;
  let start = null;
  let wheelDistance = 0;
  let lastWheelTime = 0;
  let returningHome = false;

  function inApp() {
    const active = document.querySelector(".screen:target") ||
      document.querySelector(".screen.start");
    return active !== null && active.classList.contains("app-screen");
  }

  function isControl(target) {
    return target instanceof Element &&
      target.closest("a, button, input, textarea, select, label, summary, audio") !== null;
  }

  function startAtEdge(x, y, target) {
    const left = phoneScreen.getBoundingClientRect().left;
    if (inApp() && !isControl(target) && x >= left && x <= left + edgeWidth) {
      start = { x, y };
    } else {
      start = null;
    }
  }

  function finishSwipe(x, y) {
    if (start === null) return;
    const dx = x - start.x;
    const dy = y - start.y;
    start = null;
    if (dx >= swipeDistance && dx > Math.abs(dy) * 1.5) {
      goHome();
    }
  }

  function goHome() {
    if (!inApp() || returningHome) return;
    returningHome = true;
    location.href = "index.html#home";
    // Settings is on index.html, so allow another swipe after a hash change.
    setTimeout(() => { returningHome = false; }, 500);
  }

  // Touchscreen: preserve vertical scrolling and only claim a rightward edge swipe.
  phoneScreen.addEventListener("touchstart", (event) => {
    if (event.touches.length !== 1) { start = null; return; }
    const point = event.touches[0];
    startAtEdge(point.clientX, point.clientY, event.target);
  }, { passive: true });

  phoneScreen.addEventListener("touchmove", (event) => {
    if (start === null || event.touches.length !== 1) return;
    const point = event.touches[0];
    const dx = point.clientX - start.x;
    const dy = point.clientY - start.y;
    if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
      start = null;
    } else if (dx > 12 && dx > Math.abs(dy) * 1.5 && event.cancelable) {
      event.preventDefault();
    }
  }, { passive: false });

  phoneScreen.addEventListener("touchend", (event) => {
    const point = event.changedTouches[0];
    if (point) finishSwipe(point.clientX, point.clientY);
  });
  phoneScreen.addEventListener("touchcancel", () => { start = null; });

  // Desktop mouse: drag horizontally from the same left edge.
  phoneScreen.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button === 0) {
      startAtEdge(event.clientX, event.clientY, event.target);
    }
  });
  window.addEventListener("pointerup", (event) => {
    if (event.pointerType === "mouse") finishSwipe(event.clientX, event.clientY);
  });
  window.addEventListener("pointercancel", () => { start = null; });

  // Trackpads: a deliberate rightward horizontal gesture, not ordinary scrolling.
  phoneScreen.addEventListener("wheel", (event) => {
    if (!inApp() || isControl(event.target) || event.ctrlKey ||
        event.deltaX >= 0 || Math.abs(event.deltaX) < Math.abs(event.deltaY) * 1.5) return;
    if (event.cancelable) event.preventDefault();
    const now = Date.now();
    if (now - lastWheelTime > 250) wheelDistance = 0;
    lastWheelTime = now;
    wheelDistance += Math.abs(event.deltaX) * (event.deltaMode === 1 ? 16 : 1);
    if (wheelDistance >= swipeDistance) {
      wheelDistance = 0;
      goHome();
    }
  }, { passive: false });
}

setupSwipeHome();

function setupSoundEffects() {

  // 手机解锁
  const unlockButton = document.querySelector(".unlock-btn");

  if (unlockButton !== null) {
    unlockButton.addEventListener("click", () => {
      playSound("unlock");
    });
  }

// 最终回复与发送按钮
const replyInput = document.querySelector("#reply-text");
const sendButton = document.querySelector(".send-link");

if (replyInput !== null && sendButton !== null) {

  function updateSendButton() {
    sendButton.disabled = replyInput.value.trim() === "";
  }

  updateSendButton();

  replyInput.addEventListener("input", () => {
    updateSendButton();
    playSound("typing");
  });

  sendButton.addEventListener("click", () => {
    if (sendButton.disabled) return;

    playSound("send");
    location.hash = "after-reply";
  });

}

  // 点击并恢复记忆
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a");

    if (link === null) return;

  if (link.classList.contains("unlock-link")) {
  const input = link.closest(".passcode-box").querySelector(".passcode");

  if (!input.checkValidity()) {
    event.preventDefault();
    input.classList.add("has-error");
    playSound("error");
    input.focus();
    return;
  }

  input.classList.remove("has-error");
}

    const destination = link.getAttribute("href");

    const memoryScreens = [
      "#chat-gui",
      "#hidden",
      "#feed",
      "#player",
      "#memo-july"
    ];

    if (memoryScreens.includes(destination)) {
      checkMilestone(destination, true);
    }
  });

  // 密码输入和错误音效
document.querySelectorAll(".passcode").forEach((input) => {

  input.addEventListener("input", () => {
    input.classList.remove("has-error");
    playSound("typing");
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();

      const button = input.closest(".passcode-box")
        .querySelector(".unlock-link");

      button.click();
    }
  });

});
}

setupSoundEffects();
