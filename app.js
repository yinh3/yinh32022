// 選取 HTML 元素
const chatWindow = document.getElementById("chat-window");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const nameElement = document.getElementById("name");
const bioList = document.getElementById("bio-list");

// --- API 設定 ---
const API_BASE_URL = "https://unrash-merri-unogled.ngrok-free.dev";
let currentChatId = null; // 用來儲存對話 ID，達到記憶功能

// 1. 自動讀取並顯示 settings.json 的內容 (保持不變)
async function loadSettings() {
    try {
        const response = await fetch('settings.json');
        const data = await response.json();

        nameElement.textContent = data.name;

        const infoHtml = `
            <ul style="list-style: none; padding: 0; margin: 5px 0; font-size: 0.85em; color: #333;">
                <li>📍 <strong>地點：</strong> ${data.location}</li>
                <li>🎓 <strong>階段：</strong> ${data.education_stage}</li>
                <li>🧠 <strong>學習：</strong> ${data.learning_style.join('、')}</li>
                <li>🎨 <strong>藝術興趣：</strong> ${data.interests.art.slice(0, 3).join('、')}...</li>
                <li>💻 <strong>科技領域：</strong> ${data.interests.technology.slice(0, 2).join('、')}</li>
            </ul>
        `;
        bioList.innerHTML = infoHtml;

    } catch (error) {
        console.error("無法讀取 settings.json:", error);
        nameElement.textContent = "謝乙安";
        bioList.innerHTML = "<p>資料載入失敗，請確認檔案路徑。</p>";
    }
}

loadSettings();

// 2. 聊天室訊息處理功能
function addMessage(text, className) {
    const msg = document.createElement("div");
    msg.className = `message ${className}`;
    // 使用 innerText 確保後端的換行符號 \n 能正確顯示
    msg.innerText = text;
    chatWindow.appendChild(msg);
    
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return msg;
}

// 3. 呼叫後端 API
async function callChatApi(message) {
    try {
        const response = await fetch(`${API_BASE_URL}/chat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                // 這是繞過 ngrok 警告頁面的關鍵 Header
                "ngrok-skip-browser-warning": "true"
            },
            body: JSON.stringify({
                message: message,
                chat_id: currentChatId
            })
        });

        if (!response.ok) throw new Error("網路請求失敗");

        const data = await response.json();
        currentChatId = data.chat_id; // 儲存回傳的 chat_id
        return data.response;
    } catch (error) {
        console.error("API 錯誤:", error);
        return "抱歉，我的大腦連線似乎出了點問題 😅。請確認後端是否正常運作中？";
    }
}

// 傳送按鈕點擊事件
sendBtn.addEventListener("click", async () => {
    const text = userInput.value.trim();
    if (!text) return;

    // 1. 顯示使用者訊息
    addMessage(text, "user");
    userInput.value = "";

    // 2. 顯示思考中的狀態
    const loadingMsg = addMessage("正在思考中...", "bot");

    // 3. 呼叫 API 獲取回覆
    const aiResponse = await callChatApi(text);

    // 4. 更新機器人回覆內容
    loadingMsg.innerText = aiResponse;
});

// 支援 Enter 鍵傳送
userInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        sendBtn.click();
    }
});