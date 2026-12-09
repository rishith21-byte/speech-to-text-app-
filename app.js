
const audioUpload = document.getElementById("audioUpload");
const uploadBtn = document.getElementById("uploadBtn");
const saveBtn = document.getElementById("saveBtn");
const clearBtn = document.getElementById("clearBtn");
const statusText = document.getElementById("recordingStatus");
const transcriptionOutput = document.getElementById("transcriptionOutput");
const historyList = document.getElementById("historyList");

let currentTranscription = null;

// Upload audio file and convert speech to text
uploadBtn.addEventListener("click", async () => {
    const file = audioUpload.files[0];

    if (!file) {
        statusText.textContent = "Please select an audio file.";
        return;
    }

    const formData = new FormData();
    formData.append("audio", file);

    uploadBtn.disabled = true;
    saveBtn.disabled = true;

    statusText.textContent = "Uploading and transcribing audio...";
    transcriptionOutput.textContent = "Processing audio...";

    try {
        const response = await fetch(
            "/api/transcriptions/transcribe-audio",
            {
                method: "POST",
                body: formData
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Transcription failed");
        }

        currentTranscription = {
            title: file.name,
            transcription_text: result.text,
            language: result.language,
            duration: result.duration
        };

        transcriptionOutput.textContent =
            result.text || "No speech detected.";

        saveBtn.disabled = !result.text;

        statusText.textContent =
            "Transcription completed. Language: " + result.language;

    } catch (error) {
        currentTranscription = null;
        transcriptionOutput.textContent = "";
        statusText.textContent = "Error: " + error.message;

    } finally {
        uploadBtn.disabled = false;
    }
});


// Save transcription to MySQL
saveBtn.addEventListener("click", async () => {
    if (!currentTranscription) {
        statusText.textContent = "No transcription available to save.";
        return;
    }

    saveBtn.disabled = true;

    try {
        const response = await fetch("/api/transcriptions/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(currentTranscription)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Could not save transcription");
        }

        statusText.textContent = "Transcription saved successfully!";

        currentTranscription = null;

        await loadHistory();

    } catch (error) {
        statusText.textContent = "Save error: " + error.message;
        saveBtn.disabled = false;
    }
});


// Clear transcription output
clearBtn.addEventListener("click", () => {
    transcriptionOutput.textContent = "";
    audioUpload.value = "";
    currentTranscription = null;
    saveBtn.disabled = true;

    statusText.textContent = "Ready to upload audio.";
});


// Load saved transcription history
async function loadHistory() {
    try {
        const response = await fetch("/api/transcriptions/");

        if (!response.ok) {
            throw new Error("Could not load transcription history");
        }

        const records = await response.json();

        historyList.innerHTML = "";

        if (records.length === 0) {
            historyList.textContent = "No saved transcriptions yet.";
            return;
        }

        records.forEach(record => {
            const item = document.createElement("div");
            item.className = "history-item";

            const title = document.createElement("h3");
            title.textContent = record.title || "Untitled";

            const preview = document.createElement("p");
            preview.textContent = record.transcription_text;

            const details = document.createElement("small");
            details.textContent =
                "Language: " + (record.language || "Unknown") +
                " | Duration: " + (record.duration ?? 0) + " seconds";

            item.appendChild(title);
            item.appendChild(preview);
            item.appendChild(details);

            historyList.appendChild(item);
        });

    } catch (error) {
        console.error("History loading error:", error);
        historyList.textContent = "Unable to load transcription history.";
    }
}


// Load history when dashboard opens
loadHistory();
