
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
