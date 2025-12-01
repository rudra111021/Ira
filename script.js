async function processImage() {
  const fileInput = document.getElementById("image-upload");
  const responseBox = document.getElementById("response-box");
  const previewImg = document.getElementById("image-preview");

  // Show preview
  const file = fileInput.files[0];
  if (!file) {
    responseBox.innerHTML = "Please upload an image!";
    return;
  }

  previewImg.src = URL.createObjectURL(file);

  // Convert image to Base64
  const base64 = await fileToBase64(file);

  responseBox.innerHTML = "Analyzing image... Please wait.";

  try {
    const result = await runGeminiVision(base64);
    responseBox.innerHTML = "<b>Gemini Response:</b><br>" + result;
  } catch (err) {
    responseBox.innerHTML = "❌ Error: " + err.message;
  }
}

// Convert to Base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
  });
}

// Gemini Vision API (Demo Format)
async function runGeminiVision(base64Image) {
  const API_KEY = "YOUR_API_KEY_HERE";

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + API_KEY,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: "Describe this image in detail." },
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: base64Image
                }
              }
            ]
          }
        ]
      })
    }
  );

  const data = await response.json();

  return (
    data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    "No response from Gemini"
  );
}
