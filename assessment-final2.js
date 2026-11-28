const fortunes = [
    {
        name: "大大吉",
        message: "最高の一日になりそう！"
    },
    {
        name: "大吉",
        message: "素敵なことが起こる予感！"
    },
    {
        name: "吉",
        message: "幸せが訪れそう！"
    },
    {
        name: "中吉",
        message: "穏やかな一日になりそう！"
    },
    {
        name: "小吉",
        message: "小さな幸せを大切に！"
    },
    {
        name: "末吉",
        message: "これから運気が上がりそう！"
    },
    {
        name: "凶",
        message: "焦らずゆっくり過ごそう！"
    }
];

// ============================
// レベル別の排出確率
// ============================

// 大大吉、大吉、吉、中吉、小吉、末吉、凶の順
const levelProbabilities = [
    [1,  5,  5, 10, 10, 19, 50], // Lv.1
    [1, 10,  8, 12, 12, 17, 40], // Lv.2
    [1, 15, 11, 15, 14, 14, 30], // Lv.3
    [1, 20, 15, 17, 15, 12, 20], // Lv.4
    [5, 25, 17, 18, 15, 10, 10], // Lv.5
    [5, 30, 20, 20, 13,  7,  5], // Lv.6
    [10,35, 25, 15, 10,  5,  0]  // Lv.7
];


const taskCounts = [
    1,  // Lv.1
    3,  // Lv.2
    5,  // Lv.3
    10, // Lv.4
    15, // Lv.5
    20, // Lv.6
    30  // Lv.7
];

const MAX_LEVEL = 7;

const STORAGE_KEY = "dailyTaskData";

const drawButton =
    document.getElementById("draw-button");

const result =
    document.getElementById("result");

const message =
    document.getElementById("message");

const luckLevel =
    document.getElementById("luck-level");

const luckMessage =
    document.getElementById("luck-message");

const probabilityList =
    document.getElementById("probability-list");

const taskDate =
    document.getElementById("task-date");

const taskLevel =
    document.getElementById("task-level");

const taskStreak =
    document.getElementById("task-streak");

const taskCount =
    document.getElementById("task-count");

const taskLevelLabel =
    document.getElementById("task-level-label");

const taskStatusMessage =
    document.getElementById("task-status-message");

const taskClearButton =
    document.getElementById("task-clear-button");

const taskNotice =
    document.getElementById("task-notice");

const levelProgress =
    document.getElementById("level-progress");

function getToday() {

    const now = new Date();

    return Date.UTC(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
    ) / 86400000;
}

function getFormattedDate() {

    return new Date().toLocaleDateString(
        "ja-JP",
        {
            year: "numeric",
            month: "long",
            day: "numeric",
            weekday: "long"
        }
    );
}

function createDefaultData() {

    return {
        streak: 0,
        lastClearDay: null
    };
}

function loadData() {

    try {

        const saved =
            localStorage.getItem(STORAGE_KEY);

        if (saved) {

            const data = JSON.parse(saved);

            if (
                data &&
                Number.isInteger(data.streak) &&
                data.streak >= 0 &&
                (
                    (
                        data.streak === 0 &&
                        data.lastClearDay === null
                    ) ||
                    (
                        data.streak > 0 &&
                        Number.isInteger(data.lastClearDay)
                    )
                )
            ) {
                return data;
            }
        }

    } catch (error) {

        console.error(
            "データの読み込みに失敗しました",
            error
        );
    }

    return createDefaultData();
}

function saveData() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(taskData)
        );

        return true;

    } catch (error) {

        console.error(
            "データの保存に失敗しました",
            error
        );

        return false;
    }
}

let taskData = loadData();

function checkDate() {

    const today = getToday();

    if (taskData.lastClearDay !== null) {

        const difference =
            today - taskData.lastClearDay;

        if (difference > 1) {

            taskData = createDefaultData();

            saveData();
        }
    }
}

function refreshData() {

    taskData = loadData();

    checkDate();
}

function isClearedToday() {

    return taskData.lastClearDay === getToday();
}

function getLevel() {

    if (
        taskData.lastClearDay !== null &&
        taskData.lastClearDay > getToday()
    ) {
        return 1;
    }

    if (isClearedToday()) {

        return Math.min(
            Math.max(taskData.streak, 1),
            MAX_LEVEL
        );
    }

    return Math.min(
        taskData.streak + 1,
        MAX_LEVEL
    );
}


drawButton.addEventListener("click", () => {

    checkDayChange();

    refreshData();

    const level = getLevel();

    const probabilities =
        levelProbabilities[level - 1];

    const random = Math.random() * 100;

    let total = 0;

    for (let i = 0; i < fortunes.length; i++) {

        total += probabilities[i];

        if (random < total) {

            result.textContent =
                fortunes[i].name;

            message.textContent =
                fortunes[i].message;

            break;
        }
    }

    result.classList.remove("animation");

    void result.offsetWidth;

    result.classList.add("animation");

    drawButton.textContent = "もう一度引く";

    renderAll();
});

function renderLuck() {

    const level = getLevel();

    const probabilities =
        levelProbabilities[level - 1];

    luckLevel.textContent =
        "Lv." + level + " / " + MAX_LEVEL;

    if (level === 1) {

        luckMessage.textContent =
            "通常の運気";

    } else if (level === MAX_LEVEL) {

        luckMessage.textContent =
            "運気レベル MAX！";

    } else {

        luckMessage.textContent =
            "運気アップ中！";
    }

    probabilityList.innerHTML = "";

    fortunes.forEach((fortune, index) => {

        const row =
            document.createElement("div");

        row.className = "probability-row";

        const name =
            document.createElement("span");

        name.className = "probability-name";
        name.textContent = fortune.name;

        const track =
            document.createElement("div");

        track.className = "probability-track";

        const bar =
            document.createElement("div");

        bar.className = "probability-bar";

        bar.style.width =
            probabilities[index] + "%";

        const value =
            document.createElement("span");

        value.className = "probability-value";

        value.textContent =
            probabilities[index] + "%";

        track.appendChild(bar);

        row.appendChild(name);
        row.appendChild(track);
        row.appendChild(value);

        probabilityList.appendChild(row);
    });
}


function renderProgress(level) {

    levelProgress.innerHTML = "";

    for (let i = 1; i <= MAX_LEVEL; i++) {

        const step =
            document.createElement("div");

        step.className = "level-step";

        if (i <= level) {
            step.classList.add("active");
        }

        const bar =
            document.createElement("div");

        bar.className = "level-bar";

        const number =
            document.createElement("span");

        number.textContent = i;

        step.appendChild(bar);
        step.appendChild(number);

        levelProgress.appendChild(step);
    }
}

function renderTask() {

    const level = getLevel();

    const cleared = isClearedToday();

    taskDate.textContent =
        getFormattedDate();

    taskLevel.textContent = level;

    taskStreak.textContent =
        taskData.streak;
  
    taskCount.textContent =
        taskCounts[level - 1];

    taskLevelLabel.textContent =
        "LEVEL " + level;

    renderProgress(level);

    if (
        taskData.lastClearDay !== null &&
        taskData.lastClearDay > getToday()
    ) {

        taskClearButton.disabled = true;

        taskStatusMessage.textContent =
            "日付設定に問題があります。";

        taskNotice.textContent =
            "端末の日付設定を確認してください。";

        return;
    }

    if (cleared) {

        taskClearButton.disabled = true;

        taskClearButton.textContent =
            "✓ クリア済み";

        taskStatusMessage.textContent =
            "本日のタスクを達成しました！";

        // 最大レベルの場合
        if (level === MAX_LEVEL) {

            taskNotice.textContent =
                "明日も腕立て伏せ30回に挑戦しよう！";

        } else {

            taskNotice.textContent =
                "明日は腕立て伏せ" +
                taskCounts[level] +
                "回に挑戦！運気もアップします。";
        }

    } else {

        taskClearButton.disabled = false;

        taskClearButton.textContent =
            "タスククリア";

        taskStatusMessage.textContent =
            "今日中にタスクを達成しよう！";

        taskNotice.textContent = "";
    }
}


taskClearButton.addEventListener("click", () => {

    checkDayChange();

    refreshData();

    if (isClearedToday()) {

        renderAll();

        return;
    }

    if (
        taskData.lastClearDay !== null &&
        taskData.lastClearDay > getToday()
    ) {

        alert(
            "端末の日付設定を確認してください。"
        );

        return;
    }

    const previousData = { ...taskData };

    taskData.streak += 1;

    taskData.lastClearDay = getToday();

    if (!saveData()) {

        taskData = previousData;

        alert(
            "進捗を保存できませんでした。"
        );

        renderAll();

        return;
    }
  
    renderAll();
});


function renderAll() {

    renderLuck();

    renderTask();
}

function resetOmikuji() {

    result.textContent = "？";

    message.textContent =
        "ボタンを押して運勢を占おう";

    drawButton.textContent =
        "おみくじを引く";

    result.classList.remove("animation");
}


let previousDay = getToday();

function checkDayChange() {

    const currentDay = getToday();

    if (currentDay !== previousDay) {

        previousDay = currentDay;

        resetOmikuji();

        refreshData();

        renderAll();
    }
}

setInterval(checkDayChange, 1000);

document.addEventListener(
    "visibilitychange",
    () => {

        if (!document.hidden) {

            checkDayChange();

            refreshData();

            renderAll();
        }
    }
);

window.addEventListener("storage", (event) => {

    if (
        event.key === STORAGE_KEY ||
        event.key === null
    ) {

        checkDayChange();

        refreshData();

        renderAll();
    }
});


refreshData();

renderAll();
