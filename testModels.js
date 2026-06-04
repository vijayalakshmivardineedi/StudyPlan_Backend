const { listModels } = require("./src/config/llm");

async function main() {
  console.log("Fetching available Gemini models...\n");

  try {
    const models = await listModels();
    console.log("Available Models:");
    console.log(JSON.stringify(models, null, 2));
  } catch (err) {
    console.error("Error fetching models:", err.message);
  }
}

main();
