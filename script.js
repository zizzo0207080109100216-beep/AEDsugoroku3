// --- ゲーム状態管理 ---
let totalScore = 0;       // 合計スコア
let turnResult = 0;       // 現在のターンで確定した出目
let canRollDice = true;   // サイコロを振る権利があるか
let canUseCard = false;   // カードを使えるタイミングか
let rollTimeoutId = null; // サイコロの確定タイマーID (キャンセル用)

// HTML要素 (HTMLにこれらのIDが必要です)
const totalScoreElement = document.getElementById('total-score');
const diceDisplay = document.getElementById('dice-display');
const rollDiceBtn = document.getElementById('roll-dice-btn');
const useCardBtn = document.getElementById('use-card-btn');
const endTurnBtn = document.getElementById('end-turn-btn');
const gameMessage = document.getElementById('game-message');

// サイコロの目 (Unicode)
const diceFaces = ['?', '&#9856;', '&#9857;', '&#9858;', '&#9859;', '&#9860;', '&#9861;'];

// --- ユーティリティ関数 ---

// ボタンの状態を更新する関数
function updateButtons(awaitingRollCompletion = false) {
    // 確定待ち（サイコロアニメーション中）
    if (awaitingRollCompletion) {
        rollDiceBtn.disabled = true;
        useCardBtn.disabled = !canUseCard; // カード使用可能
        endTurnBtn.disabled = true;
    } 
    // ターン開始前
    else if (canRollDice) {
        rollDiceBtn.disabled = false;
        useCardBtn.disabled = true; 
        endTurnBtn.disabled = true;
    }
    // ターン終了待ち（結果確定後、またはカード使用後）
    else {
        rollDiceBtn.disabled = true;
        useCardBtn.disabled = true;
        endTurnBtn.disabled = false;
    }
}

// サイコロのアニメーションを開始する関数
function startDiceAnimation() {
    let count = 0;
    const animationInterval = setInterval(() => {
        const randomRoll = Math.floor(Math.random() * 6) + 1;
        diceDisplay.innerHTML = diceFaces[randomRoll];
        count++;
    }, 100);
    // アニメーションを止めすぎないように、一定時間後に停止
    setTimeout(() => { clearInterval(animationInterval); }, 3000); 
    return animationInterval; // 実際は確定タイマーで停止させるため、ここでは厳密な管理は不要
}

// --- イベントリスナー ---

// 1. サイコロを振る
rollDiceBtn.addEventListener('click', () => {
    if (!canRollDice) return;

    canRollDice = false;
    canUseCard = true; // カード使用可能タイミング
    updateButtons(true); // 確定待ち状態へ
    gameMessage.textContent = 'サイコロを振っています... **カードを使用するなら今です！**';

    startDiceAnimation();

    // 3秒後にサイコロの結果を確定するタイマー
    rollTimeoutId = setTimeout(() => {
        const finalRoll = Math.floor(Math.random() * 6) + 1;
        diceDisplay.innerHTML = diceFaces[finalRoll];
        
        turnResult = finalRoll; // 確定した出目を保存

        canUseCard = false; // 確定したのでカード使用不可
        updateButtons(false); // ターン終了待ち状態へ
        
        gameMessage.textContent = `サイコロの結果: ${finalRoll} が確定しました。ターンを終了してください。`;
        rollTimeoutId = null;
    }, 3000); 
});

// 2. カードを使用する (今回の修正の核となる部分)
useCardBtn.addEventListener('click', () => {
    // **重要**: カードが有効なタイミング（canUseCard=true）かつ
    // サイコロの確定タイマーが実行中（rollTimeoutIdがnullではない）の場合にのみ実行
    if (!canUseCard || rollTimeoutId === null) return;

    // 1. **サイコロの確定処理をキャンセル**
    clearTimeout(rollTimeoutId); 
    rollTimeoutId = null;

    // 2. カード効果を発動 (例: 出目6確定)
    const cardEffectResult = 6;
    diceDisplay.innerHTML = diceFaces[cardEffectResult] + ' (Card Power!)';
    turnResult = cardEffectResult; // 確定した出目を保存

    // 3. 状態を更新
    canRollDice = false; // カードを使ったのでサイコロはもう振れない（確定したと見なす）
    canUseCard = false;
    
    updateButtons(false); // ターン終了待ち状態へ

    gameMessage.textContent = `**カードを使用！** 出目 ${cardEffectResult} が確定しました。ターンを終了してください。`;
});

// 3. ターン終了
endTurnBtn.addEventListener('click', () => {
    if (turnResult > 0) {
        // スコア加算処理 (必要に応じて)
        totalScore += turnResult;
        if(totalScoreElement) totalScoreElement.textContent = totalScore;
        gameMessage.textContent = `スコアに ${turnResult} ポイント加算。合計スコア: ${totalScore}。`;
    }

    // ターンリセット
    canRollDice = true;
    canUseCard = false;
    turnResult = 0; 
    diceDisplay.innerHTML = '?';
    
    // 念のため、残っているタイマーをクリア
    if (rollTimeoutId) clearTimeout(rollTimeoutId);

    updateButtons();
    setTimeout(() => {
        gameMessage.textContent = '新しいターンが始まりました。「サイコロを振る」ボタンを押してください。';
    }, 1000);
});

// ゲーム初期化
updateButtons();
gameMessage.textContent = 'ゲーム開始！「サイコロを振る」ボタンを押してターンを始めましょう。';
