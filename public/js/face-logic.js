const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.12/model';

class FaceLogic {
    constructor(videoElement, canvasElement) {
        this.video = videoElement;
        this.canvas = canvasElement;
        this.ctx = canvasElement.getContext('2d');
        this.modelsLoaded = false;
        this.stream = null;
    }

    async loadModels() {
        console.log('Loading models...');
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
        await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL); // Better accuracy for recognition if needed, but tiny is faster
        this.modelsLoaded = true;
        console.log('Models loaded.');
    }

    async startCamera() {
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({ video: {} });
            this.video.srcObject = this.stream;
            return new Promise((resolve) => {
                this.video.onloadedmetadata = () => {
                    this.video.play();
                    this.canvas.width = this.video.videoWidth;
                    this.canvas.height = this.video.videoHeight;
                    resolve();
                };
            });
        } catch (err) {
            console.error('Camera error:', err);
            alert('Could not access camera.');
        }
    }

    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.video.srcObject = null;
        }
    }

    async detectSingleFace() {
        if (!this.modelsLoaded) return null;

        const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 });
        // const options = new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 });

        const detection = await faceapi
            .detectSingleFace(this.video, options)
            .withFaceLandmarks()
            .withFaceDescriptor();
        
        return detection;
    }

    drawDetections(detection) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        if (detection) {
            const dims = faceapi.matchDimensions(this.canvas, this.video, true);
            const resized = faceapi.resizeResults(detection, dims);
            faceapi.draw.drawDetections(this.canvas, resized);
            faceapi.draw.drawFaceLandmarks(this.canvas, resized);
        }
    }

    determinePose(landmarks) {
        const nose = landmarks.getNose()[3]; // Tip of nose (index 30 in 68-point, but getNose returns array of points)
        // landmarks.positions is array of 68 points.
        // nose tip is index 30.
        // jaw is 0-16. 0 is left ear, 16 is right ear.
        // left eye is 36-41.
        // right eye is 42-47.
        
        const points = landmarks.positions;
        const noseTip = points[30];
        const jawLeft = points[0];
        const jawRight = points[16];
        const leftEye = points[36];
        const rightEye = points[45];
        
        // Horizontal (Yaw)
        const distLeft = Math.abs(noseTip.x - jawLeft.x);
        const distRight = Math.abs(noseTip.x - jawRight.x);
        const ratioH = distLeft / (distRight + 0.01); // Avoid div by 0

        // Vertical (Pitch)
        // Compare nose tip Y to eye Y.
        // And nose tip Y to jaw bottom Y (point 8).
        const jawBottom = points[8];
        const eyeY = (leftEye.y + rightEye.y) / 2;
        const distNoseEye = Math.abs(noseTip.y - eyeY);
        const distNoseJaw = Math.abs(jawBottom.y - noseTip.y);
        const ratioV = distNoseEye / (distNoseJaw + 0.01);

        // Thresholds need tuning
        // Looking Left: Left side of face is smaller (in 2D projection)? 
        // No, if I turn left, my nose moves left. distLeft becomes smaller.
        
        let pose = 'front';

        if (ratioH < 0.5) pose = 'left'; // Looking left (user's left)
        else if (ratioH > 2.0) pose = 'right'; // Looking right
        else if (ratioV < 0.35) pose = 'up'; // Nose very close to eyes vertically
        // else if (ratioV > 1.5) pose = 'down';

        return pose;
    }
}
