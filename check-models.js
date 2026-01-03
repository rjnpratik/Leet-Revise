// check-models.js
const apiKey = "AIzaSyDgxUDt-x2l6SlKIYJHVWMFDSAySVgVn7o"; // Paste your key here inside quotes

async function listModels() {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      console.error("❌ Error:", data.error.message);
    } else {
      console.log("✅ SUCCESS! Here are the models your key can access:");
      console.log("---------------------------------------------------");
      data.models.forEach(model => {
        // We only care about models that support 'generateContent'
        if (model.supportedGenerationMethods.includes("generateContent")) {
            console.log(`Name: ${model.name}`);
        }
      });
    }
  } catch (error) {
    console.error("Network Error:", error);
  }
}

listModels();