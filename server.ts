import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" })); // Allow larger screenshots

// Path to store collections durably on the server
const DATA_DIR = path.join(process.cwd(), "data");
const APPOINTMENTS_FILE = path.join(DATA_DIR, "appointments.json");
const PATIENTS_FILE = path.join(DATA_DIR, "patients.json");
const AI_TREATMENTS_FILE = path.join(DATA_DIR, "ai_treatments.json");

// Ensure data directory and files exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(APPOINTMENTS_FILE)) {
  fs.writeFileSync(APPOINTMENTS_FILE, JSON.stringify([], null, 2), "utf-8");
}
if (!fs.existsSync(PATIENTS_FILE)) {
  fs.writeFileSync(PATIENTS_FILE, JSON.stringify([], null, 2), "utf-8");
}
if (!fs.existsSync(AI_TREATMENTS_FILE)) {
  fs.writeFileSync(AI_TREATMENTS_FILE, JSON.stringify([], null, 2), "utf-8");
}

// Temporary in-memory OTP storage (valid for 5 minutes)
interface OtpRecord {
  otp: string;
  expiresAt: number;
}
const otpStorage = new Map<string, OtpRecord>();

// Lazy-loaded Gemini Client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// Helper to load collections
function loadJSON(filePath: string): any[] {
  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

// Helper to save collections
function saveJSON(filePath: string, data: any[]) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// -------------------------------------------------------------
// API ENDPOINTS
// -------------------------------------------------------------

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Request OTP (Phone Authentication)
app.post("/api/auth/request-otp", (req, res) => {
  const { phoneNumber } = req.body;
  
  if (!phoneNumber || phoneNumber.length < 10) {
    return res.status(400).json({ error: "Kripya ek valid mobile number enter karein (kam se kam 10 digits)." });
  }

  // Generate 6-digit OTP
  const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 mins

  otpStorage.set(phoneNumber, { otp: generatedOtp, expiresAt });

  console.log(`[AUTH] OTP sent to ${phoneNumber}: ${generatedOtp}`);

  return res.json({
    success: true,
    message: "OTP sent successfully.",
    otp: generatedOtp 
  });
});

// Verify OTP
app.post("/api/auth/verify-otp", (req, res) => {
  const { phoneNumber, otp } = req.body;

  if (!phoneNumber || !otp) {
    return res.status(400).json({ error: "Mobile number aur OTP dono zaroori hain." });
  }

  const record = otpStorage.get(phoneNumber);

  if (!record) {
    return res.status(400).json({ error: "OTP expire ho gaya hai ya galat hai. Kripya naya OTP request karein." });
  }

  if (Date.now() > record.expiresAt) {
    otpStorage.delete(phoneNumber);
    return res.status(400).json({ error: "OTP ki samay-seema (expiry) khatam ho gayi hai." });
  }

  if (record.otp !== otp) {
    return res.status(400).json({ error: "Galat OTP enter kiya gaya hai. Kripya sahi OTP enter karein." });
  }

  // Success! Remove OTP from storage
  otpStorage.delete(phoneNumber);

  // Check if patient exists
  const patients = loadJSON(PATIENTS_FILE);
  const existingPatient = patients.find(p => p.phoneNumber === phoneNumber);

  if (existingPatient) {
    return res.json({
      success: true,
      registered: true,
      message: "Login safal raha! Welcome back to Wealthis Health.",
      user: {
        phoneNumber,
        isLoggedIn: true,
        name: existingPatient.name,
        age: existingPatient.age,
        gender: existingPatient.gender,
        aiTreatmentStatus: existingPatient.aiTreatmentStatus || 'locked',
        aiTreatmentTxnId: existingPatient.aiTreatmentTxnId,
        aiTreatmentScreenshot: existingPatient.aiTreatmentScreenshot
      }
    });
  } else {
    // Verified but unregistered
    return res.json({
      success: true,
      registered: false,
      message: "Mobile verified! Kripya patient registration complete karein."
    });
  }
});

// Register Patient
app.post("/api/auth/register", (req, res) => {
  const { phoneNumber, name, age, gender } = req.body;

  if (!phoneNumber || !name || !age || !gender) {
    return res.status(400).json({ error: "Kripya registration ke liye saare fields fill karein." });
  }

  const patients = loadJSON(PATIENTS_FILE);
  
  // Check if already exists
  const existsIndex = patients.findIndex(p => p.phoneNumber === phoneNumber);
  
  const newPatient = {
    phoneNumber,
    name,
    age,
    gender,
    aiTreatmentStatus: 'locked',
    registeredAt: new Date().toISOString()
  };

  if (existsIndex > -1) {
    // Update existing
    patients[existsIndex] = { ...patients[existsIndex], ...newPatient };
  } else {
    patients.push(newPatient);
  }

  saveJSON(PATIENTS_FILE, patients);

  return res.json({
    success: true,
    message: "Registration Successful!",
    user: {
      phoneNumber,
      isLoggedIn: true,
      name,
      age,
      gender,
      aiTreatmentStatus: 'locked'
    }
  });
});

// Book Appointment (₹300)
app.post("/api/appointments", (req, res) => {
  const { 
    patientName, 
    mobileNumber, 
    date, 
    time, 
    reason,
    transactionId,
    paymentScreenshot
  } = req.body;

  if (!patientName || !mobileNumber || !date || !time || !reason || !transactionId || !paymentScreenshot) {
    return res.status(400).json({ error: "Kripya payment and booking details complete fill karein." });
  }

  const appointments = loadJSON(APPOINTMENTS_FILE);
  const generatedId = "APT-" + Math.floor(100000 + Math.random() * 900000);

  const newAppointment = {
    id: generatedId,
    patientName,
    mobileNumber,
    date,
    time,
    reason,
    paymentStatus: 'Pending', // Pending, Verified, Rejected
    paymentAmount: 300,
    transactionId,
    paymentScreenshot,
    bookedAt: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }) + " (IST)"
  };

  appointments.push(newAppointment);
  saveJSON(APPOINTMENTS_FILE, appointments);

  return res.json({
    success: true,
    message: "Appointment request submitted for verification.",
    appointment: newAppointment
  });
});

// Get user appointments history
app.get("/api/appointments/:mobileNumber", (req, res) => {
  const { mobileNumber } = req.params;
  const appointments = loadJSON(APPOINTMENTS_FILE);
  const filtered = appointments.filter(a => a.mobileNumber === mobileNumber);
  res.json({ success: true, appointments: filtered });
});

// Request AI Treatment Lifetime Access (₹700)
app.post("/api/ai-treatment/request", (req, res) => {
  const { mobileNumber, patientName, transactionId, paymentScreenshot } = req.body;

  if (!mobileNumber || !patientName || !transactionId || !paymentScreenshot) {
    return res.status(400).json({ error: "Kripya transaction details provide karein." });
  }

  // Save to ai_treatments file
  const requests = loadJSON(AI_TREATMENTS_FILE);
  const id = "AIT-" + Math.floor(100000 + Math.random() * 900000);

  const newRequest = {
    id,
    patientName,
    mobileNumber,
    amount: 700,
    transactionId,
    paymentScreenshot,
    status: 'Pending', // Pending, Verified, Rejected
    requestedAt: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }) + " (IST)"
  };

  requests.push(newRequest);
  saveJSON(AI_TREATMENTS_FILE, requests);

  // Also update user's profile status to pending
  const patients = loadJSON(PATIENTS_FILE);
  const idx = patients.findIndex(p => p.phoneNumber === mobileNumber);
  if (idx > -1) {
    patients[idx].aiTreatmentStatus = 'pending';
    patients[idx].aiTreatmentTxnId = transactionId;
    patients[idx].aiTreatmentScreenshot = paymentScreenshot;
    saveJSON(PATIENTS_FILE, patients);
  }

  return res.json({
    success: true,
    message: "AI Treatment request submitted successfully.",
    request: newRequest
  });
});

// Check AI Treatment eligibility status
app.get("/api/ai-treatment/status/:mobileNumber", (req, res) => {
  const { mobileNumber } = req.params;
  const patients = loadJSON(PATIENTS_FILE);
  const p = patients.find(pat => pat.phoneNumber === mobileNumber);
  res.json({ 
    success: true, 
    status: p ? p.aiTreatmentStatus || 'locked' : 'locked' 
  });
});

// -------------------------------------------------------------
// ADMIN MODULES
// -------------------------------------------------------------

// Get all appointments for Admin
app.get("/api/admin/appointments", (req, res) => {
  const appointments = loadJSON(APPOINTMENTS_FILE);
  res.json({ success: true, appointments });
});

// Verify appointment payment
app.post("/api/admin/appointments/:id/verify", (req, res) => {
  const { id } = req.params;
  const appointments = loadJSON(APPOINTMENTS_FILE);
  const idx = appointments.findIndex(a => a.id === id);

  if (idx === -1) {
    return res.status(404).json({ error: "Appointment not found." });
  }

  appointments[idx].paymentStatus = 'Verified'; // Verified means Successful
  saveJSON(APPOINTMENTS_FILE, appointments);

  res.json({ success: true, message: "Appointment verified successfully." });
});

// Reject appointment payment
app.post("/api/admin/appointments/:id/reject", (req, res) => {
  const { id } = req.params;
  const appointments = loadJSON(APPOINTMENTS_FILE);
  const idx = appointments.findIndex(a => a.id === id);

  if (idx === -1) {
    return res.status(404).json({ error: "Appointment not found." });
  }

  appointments[idx].paymentStatus = 'Rejected';
  saveJSON(APPOINTMENTS_FILE, appointments);

  res.json({ success: true, message: "Appointment payment rejected." });
});

// Get all AI Treatment requests for Admin
app.get("/api/admin/ai-treatments", (req, res) => {
  const requests = loadJSON(AI_TREATMENTS_FILE);
  res.json({ success: true, requests });
});

// Verify AI Treatment payment
app.post("/api/admin/ai-treatments/:id/verify", (req, res) => {
  const { id } = req.params;
  const requests = loadJSON(AI_TREATMENTS_FILE);
  const idx = requests.findIndex(r => r.id === id);

  if (idx === -1) {
    return res.status(404).json({ error: "AI Treatment request not found." });
  }

  requests[idx].status = 'Verified';
  const mobileNumber = requests[idx].mobileNumber;
  saveJSON(AI_TREATMENTS_FILE, requests);

  // Update patient lifetime unlock status
  const patients = loadJSON(PATIENTS_FILE);
  const pIdx = patients.findIndex(p => p.phoneNumber === mobileNumber);
  if (pIdx > -1) {
    patients[pIdx].aiTreatmentStatus = 'verified';
    saveJSON(PATIENTS_FILE, patients);
  }

  res.json({ success: true, message: "AI Treatment request verified. Lifetime access unlocked." });
});

// Reject AI Treatment payment
app.post("/api/admin/ai-treatments/:id/reject", (req, res) => {
  const { id } = req.params;
  const requests = loadJSON(AI_TREATMENTS_FILE);
  const idx = requests.findIndex(r => r.id === id);

  if (idx === -1) {
    return res.status(404).json({ error: "AI Treatment request not found." });
  }

  requests[idx].status = 'Rejected';
  const mobileNumber = requests[idx].mobileNumber;
  saveJSON(AI_TREATMENTS_FILE, requests);

  // Update patient to rejected status so they can apply again
  const patients = loadJSON(PATIENTS_FILE);
  const pIdx = patients.findIndex(p => p.phoneNumber === mobileNumber);
  if (pIdx > -1) {
    patients[pIdx].aiTreatmentStatus = 'rejected';
    saveJSON(PATIENTS_FILE, patients);
  }

  res.json({ success: true, message: "AI Treatment payment rejected." });
});

// Get patients list
app.get("/api/admin/patients", (req, res) => {
  const patients = loadJSON(PATIENTS_FILE);
  res.json({ success: true, patients });
});

// View reports
app.get("/api/admin/reports", (req, res) => {
  const patients = loadJSON(PATIENTS_FILE);
  const appointments = loadJSON(APPOINTMENTS_FILE);
  const aiTreatments = loadJSON(AI_TREATMENTS_FILE);

  const totalPatients = patients.length;
  const totalAppointments = appointments.length;
  const totalAITreatments = aiTreatments.length;

  const apptVerified = appointments.filter(a => a.paymentStatus === 'Verified').length;
  const apptPending = appointments.filter(a => a.paymentStatus === 'Pending').length;
  const apptRejected = appointments.filter(a => a.paymentStatus === 'Rejected').length;

  const aiVerified = aiTreatments.filter(a => a.status === 'Verified').length;
  const aiPending = aiTreatments.filter(a => a.status === 'Pending').length;
  const aiRejected = aiTreatments.filter(a => a.status === 'Rejected').length;

  const totalEarnings = (apptVerified * 300) + (aiVerified * 700);

  res.json({
    success: true,
    reports: {
      totalPatients,
      totalAppointments,
      totalAITreatments,
      earnings: totalEarnings,
      appointments: {
        verified: apptVerified,
        pending: apptPending,
        rejected: apptRejected
      },
      aiTreatments: {
        verified: aiVerified,
        pending: aiPending,
        rejected: aiRejected
      }
    }
  });
});

// -------------------------------------------------------------
// AI TREATMENT: MULTI-FUNCTION SYSTEM
// -------------------------------------------------------------
app.post("/api/ai-doctor", async (req, res) => {
  const { messages, mode = 'chatbot' } = req.body; 

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "Kripya ek valid context ya message send karein." });
  }

  try {
    const ai = getGeminiClient();
    const promptText = messages.map((m: any) => `${m.role === 'user' ? 'Patient' : 'Dr. Wealthis AI'}: ${m.text}`).join("\n\n") + "\n\nDr. Wealthis AI:";

    let systemInstruction = `
      You are "Dr. Wealthis Health AI", an expert artificial intelligence medical and diagnostic assistant.
      Your primary language of response should be Hinglish (Hindi/Urdu blend written in English characters) or simple English, depending on how the user communicates.
      
      CORE MANDATE:
      - Always state clearly at least once in your response: "NOTE: Main ek AI hoon. Final medical diagnosis aur treatment decisions sirf ek qualified doctor hi le sakte hain." (or in English: "Please note that final diagnosis and treatment decisions must be made by a qualified doctor.")
      
      Provide helpful health chatbot advice, detailed symptom analysis, and direct medicine suggestions for discussion with their doctor.
    `;

    if (mode === 'symptom_checker') {
      systemInstruction += `
        Focus heavily on analyzing the listed symptoms. Break it down to:
        1. Primary symptoms analysis (symptoms kya indicate karte hain)
        2. Potential causes (sambhavit kaaran)
        3. Simple home precautions (gharelu upchar aur parhez)
        4. Suitable medicine suggestions ONLY to discuss with their doctor (Dawaon ke sujhav jinhe aap apne doctor se discuss karein).
      `;
    } else if (mode === 'report_summarizer') {
      systemInstruction += `
        Focus heavily on summarizing the patient's medical test report or doctor notes. Make sure to:
        1. Explain medical terms in super simple Hinglish or English.
        2. Point out critical values (high/low levels) clearly.
        3. Provide suggestions on diet/next steps.
        4. Recommend questions they can ask their doctor.
      `;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction,
        temperature: 0.6,
      },
    });

    const reply = response.text || "Maf kijiye, main abhi response nahi kar pa raha hoon. Kripya thodi der baad koshish karein.";

    const isEmergency = 
      reply.toLowerCase().includes("emergency") || 
      reply.toLowerCase().includes("warning") || 
      reply.toLowerCase().includes("turant") || 
      reply.toLowerCase().includes("hospital");

    return res.json({
      success: true,
      text: reply,
      isEmergency
    });

  } catch (error: any) {
    console.error("Gemini AI API error:", error);
    return res.status(500).json({ 
      error: "AI system is currently busy. Please try again shortly.",
      details: error.message 
    });
  }
});

// -------------------------------------------------------------
// VITE CLIENT INTEGRATION & ROUTING
// -------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Wealthis Health Server] Running on port ${PORT}`);
  });
}

startServer();
