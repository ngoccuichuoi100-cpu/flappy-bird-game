const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// --- CẤU HÌNH GAME ---
const GRAVITY = 0.25;      // Trọng lực kéo chim rơi xuống
const JUMP = -5.5;         // Lực nhảy khi bấm phím
const PIPE_SPEED = 2;      // Tốc độ di chuyển của ống cống
const PIPE_GAP = 120;      // Khoảng trống giữa ống trên và ống dưới giúp chim chui qua
const PIPE_SPAWN_RATE = 90; // Cứ sau 90 khung hình thì tạo 1 ống cống mới

// --- TRẠNG THÁI GAME ---
let bird = { x: 50, y: 150, width: 24, height: 24, velocity: 0 };
let pipes = [];
let score = 0;
let frameCount = 0;
let isGameOver = false;
let animationId; // Biến lưu lại ID của khung hình để quản lý vòng lặp

// --- TẢI TÀI NGUYÊN ---
const birdImage = new Image();
birdImage.src = 'bird.png'; // Đảm bảo tệp bird.jpg nằm cùng thư mục nếu sử dụng ảnh
let isImageLoaded = false;
birdImage.onload = () => {
    isImageLoaded = true;
};

// --- ĐIỀU KHIỂN ---
document.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
        if (isGameOver) resetGame();
        else bird.velocity = JUMP;
    }
});
canvas.addEventListener("click", () => {
    if (isGameOver) resetGame();
    else bird.velocity = JUMP;
});

// --- VÒNG LẶP GAME CHÍNH (GAME LOOP) ---
function gameLoop() {
    update();
    draw();

    if (!isGameOver) {
        animationId = requestAnimationFrame(gameLoop);
    }
}

// --- CẬP NHẬT LOGIC ---
function update() {
    frameCount++;

    // 1. Vật lý của Chim
    bird.velocity += GRAVITY;
    bird.y += bird.velocity;

    // Rơi chạm đất hoặc bay quá trần nhà thì Game Over
    if (bird.y + bird.height >= canvas.height || bird.y <= 0) {
        isGameOver = true;
    }

    // 2. Quản lý Ống cống
    if (frameCount % PIPE_SPAWN_RATE === 0) {
        let minHeight = 50;
        let maxHeight = canvas.height - PIPE_GAP - 50;
        let topPipeHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;

        pipes.push({
            x: canvas.width,
            topHeight: topPipeHeight,
            passed: false
        });
    }

    // Di chuyển các ống cống
    for (let i = pipes.length - 1; i >= 0; i--) {
        pipes[i].x -= PIPE_SPEED;

        // Kiểm tra va chạm với từng ống
        if (checkCollision(bird, pipes[i])) {
            isGameOver = true;
        }

        // Tính điểm khi vượt qua ống thành công
        if (!pipes[i].passed && pipes[i].x + 40 < bird.x) {
            score++;
            pipes[i].passed = true;
        }

        // Xóa ống cống khi khuất màn hình bên trái
        if (pipes[i].x + 40 < 0) {
            pipes.splice(i, 1);
        }
    }
}

// --- VẼ ĐỒ HỌA ---
function draw() {
    // Làm sạch màn hình vẽ (Nền trời)
    ctx.fillStyle = "#70c5ce";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 1. Vẽ ống cống (Màu xanh lá)
    ctx.fillStyle = "#73bf2e";
    pipes.forEach(pipe => {
        // Ống trên
        ctx.fillRect(pipe.x, 0, 40, pipe.topHeight);
        // Ống dưới
        let bottomPipeY = pipe.topHeight + PIPE_GAP;
        ctx.fillRect(pipe.x, bottomPipeY, 40, canvas.height - bottomPipeY);
    });

    // 2. Vẽ Chim
    //         // Vẽ bằng ảnh nếu tải thành công bird.jpg
        ctx.drawImage(birdImage, bird.x, bird.y, bird.width, bird.height);

    // 3. Vẽ Điểm số
    ctx.fillStyle = "#fff";
    ctx.font = "bold 24px Arial";
    ctx.textAlign = "center";
    ctx.fillText(score, canvas.width / 2, 50);

    // 4. Màn hình Game Over
    if (isGameOver) {
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#fff";
        ctx.font = "bold 30px Arial";
        ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 20);

        ctx.font = "16px Arial";
        ctx.fillText("Bấm Space hoặc Click để chơi lại", canvas.width / 2, canvas.height / 2 + 20);
    }
}

// --- THUẬT TOÁN KIỂM TRA VA CHẠM ---
function checkCollision(bird, pipe) {
    const pipeWidth = 40;
    const bottomPipeY = pipe.topHeight + PIPE_GAP;

    let hitTop = bird.x < pipe.x + pipeWidth &&
        bird.x + bird.width > pipe.x &&
        bird.y < pipe.topHeight;

    let hitBottom = bird.x < pipe.x + pipeWidth &&
        bird.x + bird.width > pipe.x &&
        bird.y + bird.height > bottomPipeY;

    return hitTop || hitBottom;
}

// --- KHỞI ĐỘNG LẠI GAME ---
function resetGame() {
    cancelAnimationFrame(animationId); // Hủy vòng lặp cũ trước khi tạo cái mới
    
    bird = { x: 50, y: 150, width: 24, height: 24, velocity: 0 };
    pipes = [];
    score = 0;
    frameCount = 0;
    isGameOver = false;
    
    gameLoop();
}

// Bắt đầu game
gameLoop();