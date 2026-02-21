const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restartBtn");

const playerScoreEl = document.getElementById("playerScore");
const computerScoreEl = document.getElementById("computerScore");
const drawScoreEl = document.getElementById("drawScore");

let board = ["", "", "", "", "", "", "", "", ""];
let gameActive = true;
let playerScore = 0;
let computerScore = 0;
let drawScore = 0;

const PLAYER = "X";
const AI = "O";

const winCombos = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
];

cells.forEach(cell => cell.addEventListener("click", handleClick));
restartBtn.addEventListener("click", restartGame);

function handleClick(e) {
    const index = e.target.dataset.index;
    if (board[index] !== "" || !gameActive) return;

    makeMove(index, PLAYER);
    if (gameActive) setTimeout(aiMove, 500);
}

function makeMove(index, player) {
    board[index] = player;
    cells[index].textContent = player;
    playClickSound();
    checkWinner();
}

function checkWinner() {
    for (let combo of winCombos) {
        const [a,b,c] = combo;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            combo.forEach(i => cells[i].classList.add("win"));
            gameActive = false;

            if (board[a] === PLAYER) {
                statusText.textContent = "🎉 You Win!";
                playerScore++;
                playerScoreEl.textContent = playerScore;
            } else {
                statusText.textContent = "🤖 Computer Wins!";
                computerScore++;
                computerScoreEl.textContent = computerScore;
            }

            playWinSound();
            return;
        }
    }

    if (!board.includes("")) {
        statusText.textContent = "🤝 It's a Draw!";
        drawScore++;
        drawScoreEl.textContent = drawScore;
        gameActive = false;
        return;
    }

    statusText.textContent = board.filter(v=>v==="").length % 2 === 0 
        ? "Your Turn (X)" 
        : "Computer Thinking...";
}

function aiMove() {
    let bestScore = -Infinity;
    let move;

    for (let i=0;i<9;i++){
        if (board[i]===""){
            board[i]=AI;
            let score = minimax(board,0,false);
            board[i]="";
            if (score>bestScore){
                bestScore=score;
                move=i;
            }
        }
    }

    makeMove(move, AI);
}

function minimax(newBoard, depth, isMaximizing){
    if (checkWinnerMini(newBoard, AI)) return 10-depth;
    if (checkWinnerMini(newBoard, PLAYER)) return depth-10;
    if (!newBoard.includes("")) return 0;

    if (isMaximizing){
        let best=-Infinity;
        for (let i=0;i<9;i++){
            if (newBoard[i]===""){
                newBoard[i]=AI;
                let score=minimax(newBoard,depth+1,false);
                newBoard[i]="";
                best=Math.max(score,best);
            }
        }
        return best;
    } else {
        let best=Infinity;
        for (let i=0;i<9;i++){
            if (newBoard[i]===""){
                newBoard[i]=PLAYER;
                let score=minimax(newBoard,depth+1,true);
                newBoard[i]="";
                best=Math.min(score,best);
            }
        }
        return best;
    }
}

function checkWinnerMini(b, player){
    return winCombos.some(combo =>
        combo.every(i => b[i]===player)
    );
}

function restartGame(){
    board=["","","","","","","","",""];
    gameActive=true;
    cells.forEach(c=>{
        c.textContent="";
        c.classList.remove("win");
    });
    statusText.textContent="Your Turn (X)";
}

/* 🔊 Sound Effects */
function playClickSound(){
    const ctx=new AudioContext();
    const osc=ctx.createOscillator();
    osc.type="square";
    osc.frequency.value=400;
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime+0.1);
}

function playWinSound(){
    const ctx=new AudioContext();
    const osc=ctx.createOscillator();
    osc.type="sine";
    osc.frequency.setValueAtTime(400,ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(800,ctx.currentTime+0.3);
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime+0.4);
}