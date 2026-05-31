let audioContext;
let analyser;
let dataArray;
let bufferLength;
let audio = null;
let isPlaying = false;

function setup() {
    // 获取容器宽度
    const container = document.getElementById('p5-container');
    const width = container.offsetWidth || 800;
    createCanvas(width, 400);
    
    // 初始化Web Audio API
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    bufferLength = analyser.frequencyBinCount;
    dataArray = new Uint8Array(bufferLength);
    
    // 绑定UI事件
    document.getElementById('audioFile').addEventListener('change', handleFileSelect);
    document.getElementById('playBtn').addEventListener('click', playAudio);
    document.getElementById('pauseBtn').addEventListener('click', pauseAudio);
    document.getElementById('stopBtn').addEventListener('click', stopAudio);
}

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // 显示文件名
    document.getElementById('filename').textContent = `正在加载: ${file.name}`;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        // 解码音频
        audioContext.decodeAudioData(e.target.result, function(buffer) {
            // 创建音频源
            if (audio) {
                audio.stop();
            }
            audio = audioContext.createBufferSource();
            audio.buffer = buffer;
            audio.connect(analyser);
            analyser.connect(audioContext.destination);
            
            document.getElementById('filename').textContent = `已加载: ${file.name}`;
            document.getElementById('playBtn').disabled = false;
        });
    };
    reader.readAsArrayBuffer(file);
}

function playAudio() {
    if (!audio) return;
    
    if (isPlaying) {
        audioContext.resume(); // 恢复播放
    } else {
        audio.start(0);
        isPlaying = true;
    }
    document.getElementById('playBtn').disabled = true;
}

function pauseAudio() {
    if (audioContext.state === 'running') {
        audioContext.suspend();
        document.getElementById('playBtn').disabled = false;
    }
}

function stopAudio() {
    if (audio) {
        audio.stop();
        isPlaying = false;
        document.getElementById('playBtn').disabled = false;
        background(20, 25, 40);
    }
}

function draw() {
    background(20, 25, 40);
    
    // 获取频谱数据
    analyser.getByteFrequencyData(dataArray);
    
    // 绘制可视化
    drawFrequencyBars();
    drawCircles();
    drawWaveform();
}

function drawFrequencyBars() {
    const barWidth = width / bufferLength;
    
    for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * height * 0.8;
        const hue = (i / bufferLength * 360);
        
        // 使用HSL颜色更绚丽
        stroke(hue, 100, 50 + dataArray[i] / 255 * 50);
        strokeWeight(1);
        line(i * barWidth, height, i * barWidth, height - barHeight);
    }
}

function drawCircles() {
    const avgFreq = dataArray.reduce((a, b) => a + b) / bufferLength;
    const radius = 30 + (avgFreq / 255) * 80;
    
    noFill();
    stroke(100, 200, 255, 200);
    strokeWeight(2);
    circle(width / 2, height / 2, radius);
    
    // 多个圆形，形成涟漪效果
    stroke(150, 220, 255, 100);
    circle(width / 2, height / 2, radius * 1.5);
    circle(width / 2, height / 2, radius * 2);
}

function drawWaveform() {
    stroke(0, 200, 255, 150);
    strokeWeight(2);
    noFill();
    
    beginShape();
    for (let i = 0; i < bufferLength; i++) {
        const x = (i / bufferLength) * width;
        const y = height / 2 - (dataArray[i] / 255) * 100 + random(-5, 5);
        curveVertex(x, y);
    }
    endShape();
}

// 响应式处理
function windowResized() {
    const container = document.getElementById('p5-container');
    const newWidth = container.offsetWidth || 800;
    if (newWidth !== width) {
        resizeCanvas(newWidth, 400);
    }
}