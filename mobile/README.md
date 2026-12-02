# 🌿 PlantCare AI — Mobile App (React Native + Expo)

Cross-platform Android & iOS mobile application for the **Plant Disease Detection System**.

## ✨ Features

- **📷 Camera & Gallery Scan**: Capture plant leaf photos directly with the phone camera or pick from gallery (`expo-image-picker`).
- **⚡ Hybrid AI Diagnosis Engine**:
  - **Primary**: Cloud Backend (`/predict`) powered by **Google Gemini Vision AI** (supports Rice/Paddy, Sunflower, Wheat, Tomato, Potato, Corn, Apple, Grape, Mango, etc.) + **MobileNetV2 TFLite** offline fallback.
  - **Direct Gemini Mode**: Call Google Gemini Vision API directly from the mobile app (supports **English** and **Hindi / हिंदी** output).
- **📋 Full Treatment & Care Tabs**: Overview, Prevention Tips, Chemical Remedies, and Organic & Cultural Control.
- **🕒 Persistent Scan History**: Saved locally on device (`AsyncStorage`) with search and Healthy/Diseased filters.
- **📚 Offline Crop Pathology Guide**: Built-in searchable handbook of major crops, symptoms, and treatments.
- **📤 Native Share Report**: Share diagnosis reports directly to WhatsApp, Email, or SMS.
- **🧪 1-Tap Sample Crops**: Pre-bundled sample crop photos (Sunflower, Rice/Paddy, Tomato, Potato, Corn, Apple) for instant demos.

---

## 🚀 How to Run on Your Phone (Expo Go)

1. Install **Expo Go** from the Google Play Store (Android) or App Store (iOS).
2. Open a terminal in `mobile/`:
   ```bash
   cd mobile
   npm install
   npx expo start
   ```
3. Scan the QR code shown in the terminal using **Expo Go** (Android) or the **Camera app** (iOS).

> **Tip for Local Flask Testing on Phone**: Start `python app.py` on your PC, find your PC's Wi-Fi IP (`ipconfig`), and enter `http://<YOUR_PC_IP>:5000` in the app's **Settings** tab (or leave the default Vercel Cloud URL).

---

## 🌐 Run Web Preview

```bash
cd mobile
npx expo start --web
```

---

## 📦 Build Android APK (for Interview Submission)

```bash
cd mobile
npm install -g eas-cli
eas login
eas build -p android --profile preview
```
EAS will generate a downloadable `.apk` link that can be installed directly on any Android phone without Expo Go.
