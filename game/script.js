// script.js

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreText = document.getElementById('scoreText');
const gameOverScreen = document.getElementById('gameOver');
const finalScoreText = document.getElementById('finalScore');

// 캔버스 크기 설정
canvas.width = 600;
canvas.height = 800;

// 게임 상태 변수
let score = 0;
let animationId;
let isGameOver = false;
let frames = 0;

// 마우스 드래그 상태
let isDragging = false;
let lastShotTime = 0;

// 엔티티 배열
let bullets = [];
let enemies = [];
let particles = [];

// 우주선(플레이어) 객체
const player = {
    x: canvas.width / 2,
    y: canvas.height - 100,
    radius: 20,
    color: '#00ffff'
};

// 총알 클래스
class Bullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 4;
        this.speed = 15;
        this.color = '#ffff00';
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    }
    update() {
        this.y -= this.speed;
        this.draw();
    }
}

// 적 클래스
class Enemy {
    constructor(x, y, speedY) {
        this.x = x;
        this.y = y;
        this.radius = 15 + Math.random() * 10; // 크기 랜덤
        this.speedY = speedY;
        this.color = '#ff4c4c';
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    }
    update() {
        this.y += this.speedY;
        this.draw();
    }
}

// 별(배경) 클래스
class Star {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2;
        this.speed = Math.random() * 3 + 1;
    }
    update() {
        this.y += this.speed;
        if (this.y > canvas.height) {
            this.y = 0;
            this.x = Math.random() * canvas.width;
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillRect(this.x, this.y, this.size, this.size);
    }
}
const stars = Array.from({ length: 100 }, () => new Star());

// 이벤트 리스너: 마우스 제어
canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // 플레이어(우주선)를 클릭했는지 확인
    const dist = Math.hypot(player.x - mouseX, player.y - mouseY);
    if (dist < player.radius * 2) {
        isDragging = true;
    }
});

window.addEventListener('mouseup', () => {
    isDragging = false;
});

canvas.addEventListener('mousemove', (e) => {
    if (isDragging && !isGameOver) {
        const rect = canvas.getBoundingClientRect();
        player.x = e.clientX - rect.left;
        player.y = e.clientY - rect.top;

        // 캔버스 밖으로 나가지 못하게 제한
        player.x = Math.max(player.radius, Math.min(canvas.width - player.radius, player.x));
        player.y = Math.max(player.radius, Math.min(canvas.height - player.radius, player.y));

        // 움직이는 동안 총알 발사 (딜레이 적용)
        const currentTime = Date.now();
        if (currentTime - lastShotTime > 100) { // 0.1초마다 1발
            bullets.push(new Bullet(player.x, player.y - player.radius));
            lastShotTime = currentTime;
        }
    }
});

// 적 생성 함수
function spawnEnemies() {
    if (frames % 60 === 0) { // 1초(60프레임)마다 생성
        const x = Math.random() * (canvas.width - 30) + 15;
        const y = -30;
        
        // 점수 100점 단위마다 속도 1.5배 증가
        const level = Math.floor(score / 100);
        const speedMultiplier = Math.pow(1.5, level);
        const baseSpeed = 2 + Math.random() * 2;
        
        enemies.push(new Enemy(x, y, baseSpeed * speedMultiplier));
    }
}

// 플레이어 그리기 함수
function drawPlayer() {
    ctx.beginPath();
    // 우주선을 삼각형 모양으로 그림
    ctx.moveTo(player.x, player.y - player.radius);
    ctx.lineTo(player.x - player.radius, player.y + player.radius);
    ctx.lineTo(player.x + player.radius, player.y + player.radius);
    ctx.fillStyle = player.color;
    ctx.fill();
    ctx.closePath();
    
    // 엔진 불꽃 효과 (드래그 중일 때)
    if(isDragging) {
        ctx.beginPath();
        ctx.moveTo(player.x - player.radius/2, player.y + player.radius);
        ctx.lineTo(player.x + player.radius/2, player.y + player.radius);
        ctx.lineTo(player.x, player.y + player.radius + Math.random() * 15 + 10);
        ctx.fillStyle = '#ff8800';
        ctx.fill();
        ctx.closePath();
    }
}

// 게임 초기화 (전역 함수로 만들기 위해 window 객체에 할당)
window.resetGame = function() {
    score = 0;
    scoreText.innerText = score;
    bullets = [];
    enemies = [];
    player.x = canvas.width / 2;
    player.y = canvas.height - 100;
    isGameOver = false;
    gameOverScreen.style.display = 'none';
    isDragging = false;
    frames = 0;
    animate();
}

// 메인 게임 루프
function animate() {
    if (isGameOver) return;
    animationId = requestAnimationFrame(animate);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 배경 별 업데이트
    stars.forEach(star => star.update());

    drawPlayer();
    spawnEnemies();

    // 총알 업데이트 및 화면 밖 제거
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].update();
        if (bullets[i].y + bullets[i].radius < 0) {
            bullets.splice(i, 1);
        }
    }

    // 적 업데이트 및 충돌 검사
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        enemy.update();

        // 1. 플레이어와 적 충돌 검사 (게임 오버)
        const distToPlayer = Math.hypot(player.x - enemy.x, player.y - enemy.y);
        if (distToPlayer - enemy.radius - player.radius < 0) {
            isGameOver = true;
            gameOverScreen.style.display = 'block';
            finalScoreText.innerText = score;
            cancelAnimationFrame(animationId);
        }

        // 화면 아래로 벗어난 적 제거
        if (enemy.y - enemy.radius > canvas.height) {
            enemies.splice(i, 1);
            continue;
        }

        // 2. 총알과 적 충돌 검사 (적 처치)
        for (let j = bullets.length - 1; j >= 0; j--) {
            const bullet = bullets[j];
            const distToBullet = Math.hypot(bullet.x - enemy.x, bullet.y - enemy.y);

            if (distToBullet - enemy.radius - bullet.radius < 0) {
                // 충돌 시 적과 총알 모두 제거
                enemies.splice(i, 1);
                bullets.splice(j, 1);
                
                // 스코어 증가
                score += 10;
                scoreText.innerText = score;
                break; // 한 번에 하나의 적만 맞추도록 루프 탈출
            }
        }
    }

    frames++;
}

// 게임 시작
animate();