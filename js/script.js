function getCarouselRadius() {
  if(window.innerWidth < 600) return 250;     // スマホ
  if(window.innerWidth < 900) return 280;     // タブレット
  return 300;                                 // PC
}



// ▼ カルーセル本体と各項目を取得
const carousel = document.getElementById("carousel");
const items = [
  document.getElementById("item1"),
  document.getElementById("item2"),
  document.getElementById("item3"),
  document.getElementById("item4"),
  document.getElementById("item5")
];

// ▼ タッチ操作用のオフセット（指ドラッグ分）
let touchRotationOffset = 0;

// ▼ スクロール量から各アイテムの3D配置とアクティブ判定を決定
function updateItems(scrollY) {
  const angleOffset = scrollY / 5 + touchRotationOffset; // スクロール＋タッチ合成
  const itemCount = items.length;
  const angleStep = 360 / itemCount;     // アイテム間の等間隔角度

  items.forEach((item, index) => {
    const angle = angleOffset + index * angleStep;
    const rad = angle * Math.PI / 180;

    // 3D円周上のX/Z座標
 const radius = getCarouselRadius();

const x = radius * Math.sin(rad);
const z = radius * Math.cos(rad);



    // 配置・回転
    item.style.transform = `translateX(${x}px) translateZ(${z}px) rotateY(${angle}deg)`;

    // 正面に最も近いものをアクティブ
    const normalizedAngle = (angle % 360 + 360) % 360;
    if (normalizedAngle < angleStep / 2 || normalizedAngle > 360 - angleStep / 2) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });
}

// ▼ スクロール時にカルーセルを回転
window.addEventListener("scroll", () => {
  updateItems(window.scrollY);
});

// ▼ タッチ／マウスドラッグでカルーセルを直接回転
(function() {
  const container = document.querySelector('.carousel-container');
  if (!container) return;

  let startY = 0;
  let startOffset = 0;
  let isDragging = false;

  container.addEventListener('touchstart', (e) => {
    startY = e.touches[0].clientX; // X座標で横スクロール
    startOffset = touchRotationOffset;
    isDragging = true;
  }, { passive: true });

  container.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const deltaX = startY - e.touches[0].clientX; // 横の動き
    touchRotationOffset = startOffset - deltaX * 0.8;
    updateItems(window.scrollY);
  }, { passive: false });

  container.addEventListener('touchend', () => {
    isDragging = false;
  }, { passive: true });

  // PCマウスドラッグも横対応
  container.addEventListener('mousedown', (e) => {
    startY = e.clientX; // X座標
    startOffset = touchRotationOffset;
    isDragging = true;
    e.preventDefault();
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const deltaX = startY - e.clientX; // 横の動き
    touchRotationOffset = startOffset - deltaX * 0.8;
    updateItems(window.scrollY);
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });
})();

// ▼ 初期表示（リロード直後も反映）
updateItems(window.scrollY);



// ▼ 鍵穴クリックまたはEnterで入力欄を表示
const keyholeBtn = document.getElementById('keyholeBtn');
const keywordInput = document.getElementById('keywordInput');

// 鍵穴クリック or フォーカスで入力欄表示
keyholeBtn.addEventListener('click', function() {
  keywordInput.style.display = 'block';
  keywordInput.focus();
});
keyholeBtn.addEventListener('keydown', function(e) {
  if(e.key === 'Enter' || e.key === ' ') {
    keywordInput.style.display = 'block';
    keywordInput.focus();
  }
});

// キーワード入力後、Enterで判定
keywordInput.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') {
    const val = this.value.trim().toLowerCase();
    const secretKeyword = (
      window.STUDIO_SECRET_SALE &&
      window.STUDIO_SECRET_SALE.keyword
    ) ? window.STUDIO_SECRET_SALE.keyword.toLowerCase() : "magic";

    if (val === secretKeyword) {
      const releaseId = (
        window.STUDIO_SECRET_SALE &&
        window.STUDIO_SECRET_SALE.releaseId
      ) ? window.STUDIO_SECRET_SALE.releaseId : "secret";

      sessionStorage.setItem("studio_secret_access:" + releaseId, "1");
      window.location.href = "pages/secret/secret1.html";
    } else {
      alert("キーワードが違います");
      this.value = "";
    }
  }
});

// 鍵穴ボックス以外クリックで入力欄を隠す
document.addEventListener('click', function(e){
  if (!e.target.closest('.keyhole-box')) {
    keywordInput.style.display = 'none';
    keywordInput.value = '';
  }
});



document.querySelectorAll('.carousel-item').forEach(item => {
  item.addEventListener('click', function(e){
    e.preventDefault();

    const container = document.querySelector('.carousel-container');
    const link = this.getAttribute('href');

    if (container) {
      container.classList.add('slide-out-up');
    }

    setTimeout(() => {
      window.location.href = link;
    }, 850);
  });
});


window.addEventListener("resize", () => {
  updateItems(window.scrollY);
});
window.addEventListener("pageshow", function () {
  updateItems(window.scrollY);
});

window.addEventListener("pageshow", function () {
  const container = document.querySelector(".carousel-container");

  if (container) {
    container.classList.remove("slide-out-up");
    container.style.opacity = "";
    container.style.visibility = "";
    container.style.transform = "";
  }

  items.forEach(item => {
    if (!item) return;
    item.style.opacity = "";
    item.style.visibility = "";
  });

  updateItems(window.scrollY);
});



// ▼ 自動計算: 毎月最終土曜＋翌日曜（12月はスキップ）
function getLastWeekdayOfMonth(year, month, targetDay) {
  const lastDay = new Date(year, month + 1, 0);
  const diff = (lastDay.getDay() - targetDay + 7) % 7;
  return new Date(year, month, lastDay.getDate() - diff);
}

function getNextOpenDates() {
  const today = new Date();
  let year = today.getFullYear();
  let month = today.getMonth();

  while (true) {
    if (month === 11) { // December → skip
      month = 0;
      year++;
      continue;
    }

    const saturday = getLastWeekdayOfMonth(year, month, 6);
    const sunday = new Date(year, month, saturday.getDate() + 1);

    if (today > sunday) {
      month++;
      if (month > 11) { month = 0; year++; }
      continue;
    }

    return { saturday, sunday };
  }
}

function fmtDate(d) {
  return String(d.getDate()).padStart(2,'0') + ' ' +
         String(d.getMonth()+1).padStart(2,'0') + ' ' +
         d.getFullYear();
}

const nextDates = getNextOpenDates();
const satEl = document.getElementById("next-open-sat");
const sunEl = document.getElementById("next-open-sun");
if (satEl) satEl.textContent = fmtDate(nextDates.saturday);
if (sunEl) sunEl.textContent = fmtDate(nextDates.sunday);
const preload = new Image();
preload.src = "images/archive/archive_main.webp";

history.scrollRestoration = "manual";

window.addEventListener("load", () => {
  // スマホでは自動スクロールしない（インフォパネルを最初に表示）
  if (window.innerWidth >= 600) {
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo(0, maxScroll / 2);
  }
});