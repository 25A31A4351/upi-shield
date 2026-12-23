
function checkUPI() {

    let upi = document.getElementById("upiInput").value.trim();
    let result = document.getElementById("result");

    let upiPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;

    if (upi === "") {
        result.style.color = "red";
        result.innerHTML = "Please enter a UPI ID!";
    }

    else if (upiPattern.test(upi)) {
        result.style.color = "green";
        result.innerHTML =
        "UPI ID format looks valid. Please verify the receiver before paying.";
    }

    else {
        result.style.color = "red";
        result.innerHTML =
        "Invalid UPI ID format. Please check again!";
    }
}

function checkInput() {

    const input = document.getElementById("upiInput").value.trim();
    const result = document.getElementById("result");

    const upiPattern =
        /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;

    const urlPattern = /^(https?:\/\/|www\.)/i;

    if (!input) {
        result.style.color = "red";
        result.textContent = "Please enter a UPI ID or payment link!";
        return;
    }

    if (upiPattern.test(input)) {

        result.style.color = "#176b87";
        result.textContent =
            "UPI ID format looks valid. Actual receiver safety is not verified. Verify before paying.";

    } else if (urlPattern.test(input)) {

        try {
            const url = new URL(
                input.startsWith("www.") ? "https://" + input : input
            );

            const suspicious =
                url.protocol !== "https:" ||
                url.hostname.includes("@") ||
                url.hostname.split(".").length > 4 ||
                url.hostname.includes("xn--");

            result.style.color = suspicious ? "red" : "#176b87";

            result.textContent = suspicious
                ? "⚠️ Suspicious URL indicators found. Do not enter personal or payment details."
                : "Basic URL format check passed. Website safety is NOT verified. Do not trust the link without further verification.";

        } catch (error) {
            result.style.color = "red";
            result.textContent = "Invalid payment link!";
        }

    } else {

        result.style.color = "red";
        result.textContent =
            "Invalid UPI ID or link format. Please check again.";

    }
}

let cameraStream = null;
let scanLoop = null;

async function startCamera() {

    const video = document.getElementById("camera");
    const status = document.getElementById("cameraStatus");

    try {

        stopCamera();

        status.textContent = "Opening camera...";

        if (!navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia) {
            throw new Error("Use Chrome with HTTPS to access camera.");
        }

        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: "environment" }
            },
            audio: false
        });

        video.srcObject = cameraStream;
        video.style.display = "block";

        await video.play();

        status.textContent = "Camera started! Show your QR code.";

        scanCamera();

    } catch (error) {

        console.error(error);

        status.textContent = "Camera Error: " + error.message;

        stopCamera();
    }
}


function scanCamera() {

    const video = document.getElementById("camera");
    const canvas = document.getElementById("qrCanvas");
    const context = canvas.getContext("2d");

    function scan() {

        if (!cameraStream) return;

        if (video.readyState === video.HAVE_ENOUGH_DATA) {

            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            context.drawImage(video, 0, 0);

            const imageData = context.getImageData(
                0, 0, canvas.width, canvas.height
            );

            const code = jsQR(
                imageData.data,
                imageData.width,
                imageData.height
            );

            if (code) {
                inspectQR(code.data);
                return;
            }
        }

        scanLoop = requestAnimationFrame(scan);
    }

    scan();
}


function stopCamera() {

    if (scanLoop) {
        cancelAnimationFrame(scanLoop);
        scanLoop = null;
    }

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => {
            track.stop();
        });

        cameraStream = null;
    }

    const video = document.getElementById("camera");

    if (video) {
        video.srcObject = null;
        video.style.display = "none";
    }

    const status = document.getElementById("cameraStatus");

    if (status) {
        status.textContent = "Camera stopped.";
    }
}


function inspectQR(data) {

    stopCamera();

    const input = document.getElementById("upiInput");

    if (input) {
        input.value = data;
    }

    const result = document.getElementById("result");

    result.style.color = "#176b87";

    result.textContent =
        "QR scanned successfully! Check the decoded details before proceeding.";

    if (data.toLowerCase().startsWith("upi://pay")) {

        try {

            const url = new URL(data);

            const upi = url.searchParams.get("pa");
            const name = url.searchParams.get("pn");

            result.textContent =
                "QR scanned!\nUPI ID: " + (upi || "Not found") +
                "\nReceiver: " + (name || "Not provided") +
                "\n\nVerify receiver identity before paying.";

        } catch (error) {

            result.textContent = "Unable to read UPI QR details.";

        }
    }
}


function scanImage(event) {

    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image file.");
        return;
    }

    const img = new Image();
    const imageURL = URL.createObjectURL(file);

    img.onload = function () {

        const canvas = document.getElementById("qrCanvas");
        const context = canvas.getContext("2d");

        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;

        context.drawImage(img, 0, 0);

        const imageData = context.getImageData(
            0, 0, canvas.width, canvas.height
        );

        const code = jsQR(
            imageData.data,
            imageData.width,
            imageData.height
        );

        URL.revokeObjectURL(imageURL);

        if (code) {
            inspectQR(code.data);
        } else {
            document.getElementById("result").textContent =
                "No QR code found. Try another image.";
        }

    };

    img.onerror = function () {
        URL.revokeObjectURL(imageURL);
        alert("Unable to read image.");
    };

    img.src = imageURL;
}
