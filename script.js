const FORMSPREE_ENDPOINT = "https://formspree.io/f/mgaykvjq";

const toggleSupportBtn = document.getElementById("toggle-support-btn");
const supportPanel = document.getElementById("support-panel");
const navSupportLink = document.getElementById("nav-support-link");
const heroSupportLink = document.getElementById("hero-support-link");

const tabButtons = document.querySelectorAll(".tab-btn");
const inquiryForm = document.getElementById("inquiry-form");
const bugForm = document.getElementById("bug-form");
const statusMessage = document.getElementById("status-message");

function setSupportOpen(isOpen) {
  supportPanel.classList.toggle("hidden", !isOpen);
  toggleSupportBtn.classList.toggle("open", isOpen);
  toggleSupportBtn.setAttribute("aria-expanded", String(isOpen));
  toggleSupportBtn.querySelector("span").textContent = isOpen
    ? "문의 / 오류 제보 창 닫기"
    : "문의 / 오류 제보 창 열기";
}

// 접기/펼치기 버튼 클릭
toggleSupportBtn.addEventListener("click", () => {
  const isCurrentlyClosed = supportPanel.classList.contains("hidden");
  setSupportOpen(isCurrentlyClosed);
});

// 상단 메뉴나 히어로 버튼에서 '문의 / 오류 제보'를 누르면 자동으로 펼침
[navSupportLink, heroSupportLink].forEach((link) => {
  if (link) {
    link.addEventListener("click", () => {
      setSupportOpen(true);
    });
  }
});

function showStatus(type, text) {
  statusMessage.textContent = text;
  statusMessage.className = `status-msg ${type}`;
}

function clearStatus() {
  statusMessage.textContent = "";
  statusMessage.className = "status-msg hidden";
}

// 탭 전환 (문의하기 <-> 오류 제보)
tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    clearStatus();

    const target = btn.dataset.tab;
    if (target === "inquiry") {
      inquiryForm.classList.remove("hidden");
      bugForm.classList.add("hidden");
    } else {
      bugForm.classList.remove("hidden");
      inquiryForm.classList.add("hidden");
    }
  });
});

// 개인정보/디바이스 수집 설명 토글
document.querySelectorAll(".detail-toggle").forEach((btn) => {
  btn.addEventListener("click", () => {
    const detailEl = document.getElementById(btn.dataset.target);
    detailEl.classList.toggle("hidden");
  });
});

// Formspree 전송 함수
async function sendToFormspree(payload) {
  const response = await fetch(FORMSPREE_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`HTTP 오류 (${response.status})`);
  }
}

// 문의하기 제출
inquiryForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearStatus();

  const name = document.getElementById("inq-name").value.trim();
  const phone = document.getElementById("inq-phone").value.trim();
  const title = document.getElementById("inq-title").value.trim();
  const description = document.getElementById("inq-desc").value.trim();
  const consent = document.getElementById("inq-consent").checked;

  if (!name || !phone || !title || !description) {
    showStatus("error", "이름, 전화번호, 제목, 설명을 모두 입력해 주세요.");
    return;
  }

  if (!consent) {
    showStatus("error", "[필수] 전화번호 수집 및 개인정보 수집에 동의해 주세요.");
    return;
  }

  const payload = {
    formType: "문의하기",
    name,
    phone,
    title,
    description,
    privacyConsent: "전화번호 수집 및 개인정보 수집 동의 완료",
    _subject: `[PMSG 문의] ${title}`,
  };

  try {
    await sendToFormspree(payload);
    showStatus("success", "제출이 완료되었습니다. 소중한 의견 감사합니다!");
    inquiryForm.reset();
  } catch (err) {
    showStatus("error", `전송 중 오류가 발생했습니다: ${err.message}`);
  }
});

// 오류 제보 제출
bugForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearStatus();

  const device = document.querySelector('input[name="bug-device"]:checked').value;
  const name = document.getElementById("bug-name").value.trim();
  const phone = document.getElementById("bug-phone").value.trim();
  const title = document.getElementById("bug-title").value.trim();
  const description = document.getElementById("bug-desc").value.trim();
  const consent = document.getElementById("bug-consent").checked;

  if (!name || !phone || !title || !description) {
    showStatus("error", "이름, 전화번호, 제목, 설명을 모두 입력해 주세요.");
    return;
  }

  if (!consent) {
    showStatus(
      "error",
      "[필수] 전화번호 수집 및 개인정보 수집, 사용자 디바이스 정보 수집에 동의해 주세요."
    );
    return;
  }

  const payload = {
    formType: "오류 제보",
    device,
    name,
    phone,
    title,
    description,
    privacyConsent:
      "전화번호 수집 및 개인정보 수집, 사용자 디바이스 정보 수집 동의 완료",
    _subject: `[PMSG 오류 제보 - ${device}] ${title}`,
  };

  try {
    await sendToFormspree(payload);
    showStatus("success", "제출이 완료되었습니다. 소중한 의견 감사합니다!");
    bugForm.reset();
  } catch (err) {
    showStatus("error", `전송 중 오류가 발생했습니다: ${err.message}`);
  }
});