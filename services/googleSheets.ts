
import { SightingData } from "../types";

/**
 * راهنمای بسیار مهم برای تنظیم گوگل‌شیت:
 * شما باید در Google Sheets به منوی Extensions > Apps Script بروید و کد زیر را قرار دهید:
 * 
 * function doPost(e) {
 *   var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
 *   var data = JSON.parse(e.postData.contents);
 *   sheet.appendRow([new Date(), data.speciesName, data.scientificName, data.mediaType, data.latitude, data.longitude, data.count, data.behavior, data.notes, data.observerName]);
 *   return ContentService.createTextOutput("Success").setMimeType(ContentService.MimeType.TEXT);
 * }
 * 
 * function doGet(e) {
 *   var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
 *   var rows = sheet.getDataRange().getValues();
 *   var result = [];
 *   for (var i = 1; i < rows.length; i++) {
 *     result.push({
 *       timestamp: rows[i][0],
 *       speciesName: rows[i][1],
 *       scientificName: rows[i][2],
 *       mediaType: rows[i][3],
 *       latitude: rows[i][4],
 *       longitude: rows[i][5],
 *       count: rows[i][6],
 *       behavior: rows[i][7],
 *       notes: rows[i][8],
 *       observerName: rows[i][9]
 *     });
 *   }
 *   return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
 * }
 * 
 * بعد از قرار دادن کد، روی Deploy > New Deployment کلیک کنید و دسترسی را روی "Anyone" (حتی افراد بدون اکانت گوگل) قرار دهید.
 */

const CENTRAL_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzw6daklKqQiWaD1JuDweP5qB-2baK6FfxlZLQf45dDToruXYcphmnlEiExpMOR1zqI/exec"; 

export const submitToGoogleSheets = async (data: SightingData): Promise<boolean> => {
  try {
    // استفاده از POST برای ارسال داده‌های سنگین (شامل یادداشت‌ها)
    await fetch(CENTRAL_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors', // گوگل اجازه CORS مستقیم به اسکریپت‌ها را نمی‌دهد، no-cors راهکار استاندارد است
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    // چون no-cors است، نمی‌توانیم پاسخ را بخوانیم، پس فرض را بر موفقیت می‌گذاریم
    // (داده در پس‌زمینه ارسال می‌شود)
    return true; 
  } catch (error) {
    console.error("خطا در ارسال به گوگل:", error);
    return false; 
  }
};

export const fetchSightings = async (): Promise<SightingData[]> => {
  try {
    const response = await fetch(`${CENTRAL_SCRIPT_URL}?t=${Date.now()}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      }
    });
    
    const text = await response.text();
    const cleanText = text.trim();

    // بررسی اینکه آیا پاسخ دریافتی واقعاً JSON است یا خیر
    if (cleanText.startsWith('[') && cleanText.endsWith(']')) {
      try {
        const data = JSON.parse(cleanText);
        return Array.isArray(data) ? (data as SightingData[]) : [];
      } catch (e) {
        console.error("خطا در پارس JSON:", e);
        return [];
      }
    } else {
      // اگر پاسخ شامل HTML باشد (مثل صفحه لاگین گوگل)، یعنی اسکریپت درست منتشر نشده است
      if (cleanText.includes('<html') || cleanText.includes('<script')) {
        console.error("خطای پیکربندی: اسکریپت گوگل به جای داده، صفحه وب برگرداند. مطمئن شوید Deployment روی 'Anyone' تنظیم شده است.");
      }
      return [];
    }
  } catch (error) {
    console.error("خطای شبکه در دریافت اطلاعات:", error);
    return [];
  }
};
