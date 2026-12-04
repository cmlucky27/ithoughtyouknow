
function checkMilestone() {
  const screen = location.hash;   
    if (screen === "#chat-gui") {          
    localStorage.setItem("messages", "found");
  } else if (screen === "#hidden") {       
    localStorage.setItem("photos", "found");
  } else if (screen === "#feed") {        
    localStorage.setItem("instagram", "found");
  } else if (screen === "#player") {      
    localStorage.setItem("music", "found");
  } else if (screen === "#memo-unsent") {  
    localStorage.setItem("memos", "found");
  } else if (screen === "#reset") {        
    localStorage.clear();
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
  if (localStorage.getItem("memos") === "found") {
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
    if (localStorage.getItem(name) === "found") {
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


window.addEventListener("hashchange", checkMilestone);
window.addEventListener("hashchange", showUnlocked);  

checkMilestone();
showProgress();
showDiscoveries();
window.addEventListener("hashchange", checkMilestone);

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