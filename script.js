const video = document.getElementById("camera");
const imageLayer = document.getElementById("imageLayer");
const traceImage = document.getElementById("traceImage");
const imageUpload = document.getElementById("imageUpload");
const opacityRange = document.getElementById("opacityRange");
const scaleRange = document.getElementById("scaleRange");
const rotateRange = document.getElementById("rotateRange");
const lockBtn = document.getElementById("lockBtn");
const resetBtn = document.getElementById("resetBtn");
const switchBtn = document.getElementById("switchBtn");
const fullscreenBtn = document.getElementById("fullscreenBtn");
const message = document.getElementById("message");

let facingMode = "environment";
let locked = false;

let state = {
  x: window.innerWidth / 2,
  y: window.innerHeight * 0.45,
  scale: 1,
  rotate: 0,
  opacity: 0.55
};

let dragging = false;
let startX = 0;
let startY = 0;
let baseX = 0;
let baseY = 0;

function updateImageTransform() {
  imageLayer.style.left = state.x + "px";
  imageLayer.style.top = state.y + "px";
  imageLayer.style.transform = `translate(-50%, -50%) scale(${state.scale}) rotate(${state.rotate}deg)`;
  traceImage.style.opacity = state.opacity;
}

async function startCamera() {
  try {
    if (video.srcObject) {
      video.srcObject.getTracks().forEach(track => track.stop());
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: facingMode } },
      audio: false
    });

    video.srcObject = stream;
    message.style.display = "none";
  } catch (err) {
    message.style.display = "block";
    message.textContent = "Camera could not start. Use HTTPS or open on your phone browser and allow camera access.";
    console.error(err);
  }
}

imageUpload.addEventListener("change", () => {
  const file = imageUpload.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = e => {
    traceImage.src = e.target.result;
    traceImage.style.display = "block";
    message.style.display = "none";
  };
  reader.readAsDataURL(file);
});

opacityRange.addEventListener("input", e => {
  state.opacity = Number(e.target.value);
  updateImageTransform();
});

scaleRange.addEventListener("input", e => {
  state.scale = Number(e.target.value);
  updateImageTransform();
});

rotateRange.addEventListener("input", e => {
  state.rotate = Number(e.target.value);
  updateImageTransform();
});

lockBtn.addEventListener("click", () => {
  locked = !locked;
  lockBtn.textContent = locked ? "Unlock Image" : "Lock Image";
  imageLayer.classList.toggle("locked", locked);
});

resetBtn.addEventListener("click", () => {
  state = {
    x: window.innerWidth / 2,
    y: window.innerHeight * 0.45,
    scale: 1,
    rotate: 0,
    opacity: 0.55
  };
  opacityRange.value = state.opacity;
  scaleRange.value = state.scale;
  rotateRange.value = state.rotate;
  updateImageTransform();
});

switchBtn.addEventListener("click", async () => {
  facingMode = facingMode === "environment" ? "user" : "environment";
  await startCamera();
});

fullscreenBtn.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (err) {
    console.error(err);
  }
});

function beginDrag(clientX, clientY) {
  if (locked) return;
  dragging = true;
  startX = clientX;
  startY = clientY;
  baseX = state.x;
  baseY = state.y;
}

function moveDrag(clientX, clientY) {
  if (!dragging || locked) return;
  state.x = baseX + (clientX - startX);
  state.y = baseY + (clientY - startY);
  updateImageTransform();
}

function endDrag() {
  dragging = false;
}

imageLayer.addEventListener("pointerdown", e => {
  beginDrag(e.clientX, e.clientY);
});

window.addEventListener("pointermove", e => {
  moveDrag(e.clientX, e.clientY);
});

window.addEventListener("pointerup", endDrag);
window.addEventListener("pointercancel", endDrag);

window.addEventListener("resize", updateImageTransform);

updateImageTransform();
startCamera();
