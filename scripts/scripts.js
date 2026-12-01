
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
  } else if (screen === "#reset") {        // 重新开始：清空进度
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

  names.forEach((name) => {
    const item = document.querySelector("#item-" + name);   // 例如 "#item-music"

    if (item === null) {
      return;
    }

    if (localStorage.getItem(name) === "found") {
      item.classList.add("done");
      item.querySelector(".discover-status").textContent = "Found";
    }
  });
}

checkMilestone();
showProgress();
showDiscoveries();
window.addEventListener("hashchange", checkMilestone);