const required = ["API_URL", "VITE_API_URL"];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Missing environment names: ${missing.join(", ")}`);
  process.exitCode = 1;
} else console.log("Required environment variables present; values not logged.");
