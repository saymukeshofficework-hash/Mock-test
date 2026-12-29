"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import type { Lang } from "@/types";

/** Minimal course catalogue (same look as the tettesthub.in homepage). */

type Course = {
  f: string[];
  tone: string;
  art: "book" | "test" | "combo";
  kick: string;
  big: string;
  sub: string[];
  isNew?: boolean;
  tags: string[];
  meta: [string, string];
  title: string;
  desc: string;
  price: number;
  mrp?: number;
  from?: boolean;
  /** link at the site root (outside /examhelp) */
  abs?: boolean;
  href: string;
};

const TONES: Record<string, string> = {
  teal: "bg-[#0f766e] text-white",
  ink: "bg-[#1f2937] text-white",
  amber: "bg-[#f2c46d] text-[#2a1f08]",
  indigo: "bg-[#3f4a9a] text-white",
  sage: "bg-[#dfe9df] text-[#1f3326]",
};

const COURSES = (lang: Lang): Course[] => {
  const hi = lang === "hi";
  return [
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "मध्यप्रदेश ग्रामीण बैंक • 25 मॉक टेस्ट" : "MP Gramin Bank • 25 mock tests",
      big: hi ? "ग्रामीण बैंक प्रैक्टिस सेट" : "Gramin Bank Practice Sets",
      sub: hi ? ["25 फुल टेस्ट", "सभी टेस्ट फ्री"] : ["25 full tests", "All tests free"],
      tags: hi ? ["बैंकिंग", "मॉक टेस्ट"] : ["Banking", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "80 प्रश्न · 45 मिनट" : "80 Qs · 45 min"],
      title: hi ? "मध्यप्रदेश ग्रामीण बैंक — 25 मुफ्त मॉक टेस्ट" : "Madhya Pradesh Gramin Bank — 25 free mock tests",
      desc: hi ? "✅ सभी 25 टेस्ट मुफ्त ✅ कोई पेमेंट नहीं ✅ रीजनिंग और न्यूमेरिकल एबिलिटी" : "✅ All 25 tests free ✅ No payment required ✅ Reasoning and numerical ability",
      price: 0, href: "/mp-grameen-bank-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "MP हाई कोर्ट • 1174 पद" : "MP High Court • 1174 posts", big: hi ? "सहायक ग्रेड-3" : "Assistant Grade-3",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["MP हाई कोर्ट", "टेस्ट सीरीज़"] : ["MP High Court", "Test series"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 120 मिनट" : "100 Qs · 120 min"],
      title: hi ? "MP हाई कोर्ट सहायक ग्रेड-3 — 25 फुल मॉक टेस्ट" : "MP High Court Assistant Grade-3 — 25 full mock tests",
      desc: hi ? "✅ आधिकारिक पैटर्न: 5 खंड, 100 प्रश्न ✅ टेस्ट 1 फ्री ✅ हिंदी/English, हर प्रश्न की व्याख्या" : "✅ Official pattern: 5 sections, 100 Qs ✅ Test 1 free ✅ Hindi/English, explanation for every question",
      price: 99, href: "/mp-high-court-assistant-grade-3-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "indigo", art: "test", isNew: true,
      kick: hi ? "MPESB ग्रुप-4 • सहायक ग्रेड-3" : "MPESB Group-4 • Assistant Grade-3",
      big: hi ? "ग्रुप-4 सहायक ग्रेड-3" : "Group-4 Assistant Grade-3",
      sub: hi ? ["25 टेस्ट प्रस्तावित", "तैयारी जारी"] : ["25 tests planned", "In preparation"],
      tags: hi ? ["MPESB", "ग्रुप-4"] : ["MPESB", "Group-4"],
      meta: [hi ? "पेपर पैटर्न" : "Paper pattern", hi ? "100 प्रश्न · 120 मिनट" : "100 Qs · 120 min"],
      title: hi ? "MPESB ग्रुप-4 सहायक ग्रेड-3 — मॉक टेस्ट सीरीज़" : "MPESB Group-4 Assistant Grade-3 — Mock Test Series",
      desc: hi ? "2024 नियमपुस्तिका के अनुसार छह विषयों पर आधारित द्विभाषी टेस्ट सीरीज़ तैयार की जा रही है।" : "Bilingual test series based on the six subjects in the 2024 rulebook is being prepared.",
      price: 99, href: "/group4-assistant-grade-3-mock-tests",
    },
    {
      f: ["new", "notes"], tone: "amber", art: "book", isNew: true,
      kick: hi ? "रोज़ अपडेट • MP + भारत + विश्व" : "Daily • MP + India + World", big: hi ? "दैनिक करेंट अफेयर्स" : "Daily Current Affairs",
      sub: hi ? ["रोज़ की खबरें", "PDF डाउनलोड", "क्विज़"] : ["Daily news", "PDF download", "Quiz"],
      tags: hi ? ["करेंट अफेयर्स", "नया"] : ["Current affairs", "New"],
      meta: [hi ? "पास" : "Pass", hi ? "30 दिन · ₹49" : "30 days · ₹49"],
      title: hi ? "दैनिक करेंट अफेयर्स — मध्यप्रदेश, भारत व अंतरराष्ट्रीय" : "Daily Current Affairs — Madhya Pradesh, India & World",
      desc: hi ? "✅ हर दिन MP, भारत व विश्व की प्रमुख खबरें ✅ वन-लाइनर व क्विज़ ✅ आज के करेंट अफेयर्स की PDF डाउनलोड" : "✅ Key MP, India and world news every day ✅ One-liners and quiz ✅ Download today's current affairs as PDF",
      price: 49, href: "/current-affairs",
    },
    {
      f: ["new", "tests"], tone: "indigo", art: "test", isNew: true,
      kick: hi ? "MP पुलिस • 7500 पद" : "MP Police • 7500 posts", big: hi ? "आरक्षक (जी.डी.)" : "Constable (GD)",
      sub: hi ? ["50 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["50 full tests", "Test 1 free"],
      tags: hi ? ["MP पुलिस", "टेस्ट सीरीज़"] : ["MP Police", "Test series"], meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 120 मिनट" : "100 Qs · 120 min"],
      title: hi ? "MP पुलिस आरक्षक (जी.डी.) — 50 फुल मॉक टेस्ट" : "MP Police Constable (GD) — 50 full mock tests",
      desc: hi ? "✅ MPESB पैटर्न: 3 खंड, 100 प्रश्न ✅ टेस्ट 1 फ्री ✅ हिंदी/English, हर प्रश्न की व्याख्या" : "✅ MPESB pattern: 3 sections, 100 Qs ✅ Test 1 free ✅ Hindi/English, explanation for every question",
      price: 49, href: "/mp-police-constable-gd-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "sage", art: "test", isNew: true,
      kick: hi ? "MP पुलिस • 655 पद" : "MP Police • 655 posts", big: hi ? "सूबेदार / ASI" : "Subedar / ASI",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["MP पुलिस", "टेस्ट सीरीज़"] : ["MP Police", "Test series"], meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 120 मिनट" : "100 Qs · 120 min"],
      title: hi ? "MP पुलिस सूबेदार (शीघ्रलेखक) / ASI — 25 फुल मॉक टेस्ट" : "MP Police Subedar (Steno) / ASI — 25 full mock tests",
      desc: hi ? "✅ MPESB पैटर्न: 3 खंड, 100 प्रश्न ✅ टेस्ट 1 फ्री ✅ 12वीं स्तर, हिंदी/English व्याख्या सहित" : "✅ MPESB pattern: 3 sections, 100 Qs ✅ Test 1 free ✅ Class 12 level, Hindi/English with explanations",
      price: 99, href: "/mp-police-subedar-asi-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "amber", art: "test", isNew: true,
      kick: hi ? "MP पुलिस • 507 पद" : "MP Police • 507 posts", big: hi ? "SI / सूबेदार" : "SI / Subedar",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["MP पुलिस", "टेस्ट सीरीज़"] : ["MP Police", "Test series"], meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 120 मिनट" : "100 Qs · 120 min"],
      title: hi ? "MP पुलिस SI / सूबेदार — 25 फुल मॉक टेस्ट" : "MP Police SI / Subedar — 25 full mock tests",
      desc: hi ? "✅ 15 प्रारंभिक + 10 मुख्य परीक्षा टेस्ट ✅ टेस्ट 1 फ्री ✅ हिंदी/English, हर प्रश्न की व्याख्या" : "✅ 15 prelims + 10 mains tests ✅ Test 1 free ✅ Hindi/English, explanation for every question",
      price: 99, href: "/mp-police-si-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "amber", art: "test", isNew: true,
      kick: hi ? "पंचायत एवं ग्रामीण विकास" : "Panchayat & Rural Dev.", big: hi ? "पंचायत सचिव" : "Panchayat Sachiv",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["पंचायती राज", "टेस्ट सीरीज़"] : ["Panchayati Raj", "Test series"], meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 120 मिनट" : "100 Qs · 120 min"],
      title: hi ? "MP पंचायत सचिव — 25 फुल मॉक टेस्ट" : "MP Panchayat Sachiv — 25 full mock tests",
      desc: hi ? "✅ MP GK, हिंदी, गणित-रीजनिंग, कम्प्यूटर, पंचायती राज ✅ टेस्ट 1 फ्री ✅ हिंदी/English, हर प्रश्न की व्याख्या" : "✅ MP GK, Hindi, Maths-Reasoning, Computer, Panchayati Raj ✅ Test 1 free ✅ Hindi/English, explanation for every question",
      price: 99, href: "/mp-panchayat-sachiv-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "amber", art: "test", isNew: true,
      kick: hi ? "MPESB • महिला बाल विकास" : "MPESB • WCD", big: hi ? "महिला पर्यवेक्षक" : "Mahila Supervisor",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["महिला बाल विकास", "टेस्ट सीरीज़"] : ["WCD", "Test series"], meta: [hi ? "हर टेस्ट" : "Each test", hi ? "200 प्रश्न · 180 मिनट" : "200 Qs · 180 min"],
      title: hi ? "MP महिला पर्यवेक्षक — 25 फुल मॉक टेस्ट" : "MP Mahila Supervisor — 25 full mock tests",
      desc: hi ? "✅ MPESB पैटर्न: पोषण, GK-तर्कशक्ति, प्रबंधन, ECCE ✅ टेस्ट 1 फ्री ✅ हिंदी/English, हर प्रश्न की व्याख्या" : "✅ MPESB pattern: Nutrition, GK-Reasoning, Management, ECCE ✅ Test 1 free ✅ Hindi/English, explanation for every question",
      price: 99, href: "/mp-mahila-supervisor-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "amber", art: "test", isNew: true,
      kick: hi ? "MPESB • 73 पद" : "MPESB • 73 posts", big: hi ? "नायब तहसीलदार" : "Naib Tehsildar",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["राजस्व", "टेस्ट सीरीज़"] : ["Revenue", "Test series"], meta: [hi ? "हर टेस्ट" : "Each test", hi ? "200 प्रश्न · 240 मिनट" : "200 Qs · 240 min"],
      title: hi ? "नायब तहसीलदार विभागीय परीक्षा — 25 फुल मॉक टेस्ट" : "Naib Tehsildar departmental exam — 25 full mock tests",
      desc: hi ? "✅ प्रश्नपत्र I + II ✅ भू-राजस्व संहिता, RBC, सेवा नियम ✅ टेस्ट 1 फ्री, हिंदी/English" : "✅ Paper I + II ✅ Land Revenue Code, RBC, service rules ✅ Test 1 free, Hindi/English",
      price: 99, href: "/mp-naib-tehsildar-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "MPPSC • राज्य सेवा" : "MPPSC • State Service", big: hi ? "MPPSC प्रारंभिक" : "MPPSC Prelims",
      sub: hi ? ["25 मॉक टेस्ट", "टेस्ट 1 फ्री"] : ["25 mock tests", "Test 1 free"],
      tags: hi ? ["सामान्य अध्ययन", "टेस्ट सीरीज़"] : ["General Studies", "Test series"], meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 120 मिनट" : "100 Qs · 120 min"],
      title: hi ? "MPPSC राज्य सेवा प्रारंभिक — 25 मॉक टेस्ट" : "MPPSC State Service Prelims — 25 mock tests",
      desc: hi ? "✅ सामान्य अध्ययन की सभी 10 इकाइयाँ ✅ म.प्र. इतिहास, भूगोल, जनजातियाँ ✅ टेस्ट 1 फ्री, हिंदी/English" : "✅ All 10 General Studies units ✅ MP history, geography, tribes ✅ Test 1 free, Hindi/English",
      price: 99, href: "/mppsc-prelims-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "UPTET 2026 • पेपर 1 + पेपर 2" : "UPTET 2026 • Paper 1 + Paper 2", big: "UPTET",
      sub: hi ? ["25 मॉक टेस्ट", "150 प्रश्न · 150 मिनट"] : ["25 mock tests", "150 Qs · 150 min"],
      tags: hi ? ["शिक्षक पात्रता", "टेस्ट सीरीज़"] : ["Teacher eligibility", "Test series"], meta: [hi ? "हर टेस्ट" : "Each test", hi ? "150 प्रश्न" : "150 Qs"],
      title: hi ? "UPTET 2026 — 25 मॉक टेस्ट (पेपर 1 + पेपर 2)" : "UPTET 2026 — 25 mock tests (Paper 1 + Paper 2)",
      desc: hi ? "✅ पेपर 1 (कक्षा 1–5) के 13 टेस्ट ✅ पेपर 2 (कक्षा 6–8) के 12 टेस्ट ✅ हर प्रश्न की व्याख्या" : "✅ 13 Paper 1 tests (Classes 1–5) ✅ 12 Paper 2 tests (Classes 6–8) ✅ Explanation for every question",
      price: 99, href: "/uptet-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "CTET • पेपर 1 + पेपर 2" : "CTET • Paper 1 + Paper 2", big: "CTET",
      sub: hi ? ["75 मॉक टेस्ट", "150 प्रश्न · 150 मिनट"] : ["75 mock tests", "150 Qs · 150 min"],
      tags: hi ? ["शिक्षक पात्रता", "टेस्ट सीरीज़"] : ["Teacher eligibility", "Test series"], meta: [hi ? "हर टेस्ट" : "Each test", hi ? "150 प्रश्न" : "150 Qs"],
      title: hi ? "CTET पेपर 1 + पेपर 2 — 75 मॉक टेस्ट" : "CTET Paper 1 + Paper 2 — 75 mock tests",
      desc: hi ? "✅ पेपर 1 (कक्षा 1–5) के 25 टेस्ट ✅ पेपर 2 गणित-विज्ञान और सामाजिक अध्ययन के 25-25 टेस्ट ✅ हर प्रश्न की व्याख्या" : "✅ 25 Paper 1 tests (Classes 1–5) ✅ 25 Paper 2 Maths-Science + 25 Social Studies tests ✅ Explanation for every question",
      price: 99, href: "/ctet-paper-1-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "UGC NET • पेपर 1 + अंग्रेज़ी" : "UGC NET • Paper 1 + English", big: "UGC NET",
      sub: hi ? ["2 × 25 मॉक टेस्ट", "पेपर 1 + पेपर 2"] : ["2 × 25 mock tests", "Paper 1 + Paper 2"],
      tags: hi ? ["NET / JRF", "टेस्ट सीरीज़"] : ["NET / JRF", "Test series"], meta: [hi ? "हर टेस्ट" : "Each test", hi ? "50/100 प्रश्न" : "50/100 Qs"],
      title: hi ? "UGC NET पेपर 1 + अंग्रेज़ी पेपर 2 — 25-25 मॉक टेस्ट" : "UGC NET Paper 1 + English Paper 2 — 25 mock tests each",
      desc: hi ? "✅ पेपर 1 के 25 टेस्ट (हिंदी/English) ✅ अंग्रेज़ी पेपर 2 के 25 टेस्ट ✅ हर प्रश्न की व्याख्या" : "✅ 25 Paper 1 tests (Hindi/English) ✅ 25 English Paper 2 tests ✅ Explanation for every question",
      price: 99, href: "/ugc-net-paper-1-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "MPESB • आबकारी" : "MPESB • Excise",
      big: hi ? "आबकारी आरक्षक" : "Abkari Arakshak",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["MP ESB", "मॉक टेस्ट"] : ["MP ESB", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 120 मिनट" : "100 Qs · 120 min"],
      title: hi ? "MP आबकारी आरक्षक — 25 मॉक टेस्ट" : "MP Abkari Arakshak (Excise Constable) — 25 Mock Tests",
      desc: hi ? "✅ GK, रीजनिंग, विज्ञान-गणित ✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में" : "✅ GK, Reasoning, Science-Maths ✅ Test 1 free ✅ Other 24 tests for ₹99",
      price: 99, href: "/mp-abkari-arakshak-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "MPESB • समूह-2" : "MPESB • Group-2",
      big: hi ? "कृषि विस्तार अधिकारी" : "Krishi Vistar Adhikari",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["MP ESB", "मॉक टेस्ट"] : ["MP ESB", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "200 प्रश्न · 180 मिनट" : "200 Qs · 180 min"],
      title: hi ? "MP कृषि विस्तार अधिकारी (समूह-2 उप समूह-1) — 25 मॉक टेस्ट" : "MP Agriculture Extension Officer (Group-2 SG-1) — 25 Mock Tests",
      desc: hi ? "✅ सामान्य 100 + कृषि 100 ✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में" : "✅ General 100 + Agriculture 100 ✅ Test 1 free ✅ Other 24 tests for ₹99",
      price: 99, href: "/mp-krishi-vistar-adhikari-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "MPESB • समूह-3" : "MPESB • Group-3",
      big: hi ? "उप यंत्री (सिविल)" : "Sub Engineer (Civil)",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["MP ESB", "मॉक टेस्ट"] : ["MP ESB", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "200 प्रश्न · 180 मिनट" : "200 Qs · 180 min"],
      title: hi ? "MP उप यंत्री (सिविल) समूह-3 — 25 मॉक टेस्ट" : "MP Sub Engineer (Civil) Group-3 — 25 Mock Tests",
      desc: hi ? "✅ सामान्य 100 + सिविल 100 ✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में" : "✅ General 100 + Civil 100 ✅ Test 1 free ✅ Other 24 tests for ₹99",
      price: 99, href: "/mp-sub-engineer-civil-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "MPESB • समूह-5" : "MPESB • Group-5",
      big: hi ? "स्टाफ नर्स" : "Staff Nurse",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["MP ESB", "मॉक टेस्ट"] : ["MP ESB", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 120 मिनट" : "100 Qs · 120 min"],
      title: hi ? "MP स्टाफ नर्स (समूह-5) — 25 मॉक टेस्ट" : "MP Staff Nurse (Group-5) — 25 Mock Tests",
      desc: hi ? "✅ सामान्य 25 + नर्सिंग 75 ✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में" : "✅ General 25 + Nursing 75 ✅ Test 1 free ✅ Other 24 tests for ₹99",
      price: 99, href: "/mp-staff-nurse-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "MPESB • प्री नर्सिंग" : "MPESB • Pre-Nursing",
      big: hi ? "MP PNST" : "MP PNST",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["MP ESB", "मॉक टेस्ट"] : ["MP ESB", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 120 मिनट" : "100 Qs · 120 min"],
      title: hi ? "MP PNST (प्री नर्सिंग सिलेक्शन टेस्ट) — 25 मॉक टेस्ट" : "MP PNST (Pre-Nursing Selection Test) — 25 Mock Tests",
      desc: hi ? "✅ भौतिक, रसायन, जीव, GK, अंग्रेज़ी ✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में" : "✅ Physics, Chemistry, Biology, GK, English ✅ Test 1 free ✅ Other 24 tests for ₹99",
      price: 99, href: "/mp-pnst-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "RRB रेलवे • पैरामेडिकल" : "RRB Railway • Paramedical",
      big: hi ? "RRB पैरामेडिकल (नर्सिंग सुपरिंटेंडेंट)" : "RRB Paramedical (Nursing Superintendent)",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["रेलवे", "मॉक टेस्ट"] : ["Railway", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 90 मिनट" : "100 Qs · 90 min"],
      title: hi ? "RRB पैरामेडिकल (नर्सिंग सुपरिंटेंडेंट) — 25 मॉक टेस्ट" : "RRB Paramedical (Nursing Superintendent) — 25 Mock Tests",
      desc: hi ? "✅ नर्सिंग, सामान्य जागरूकता, विज्ञान ✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में" : "✅ Nursing, GA, Science ✅ Test 1 free ✅ Other 24 tests for ₹99",
      price: 99, href: "/rrb-paramedical-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "SSC • CHSL टियर-1" : "SSC • CHSL Tier-I",
      big: hi ? "SSC CHSL टियर-1" : "SSC CHSL Tier-I",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["SSC", "मॉक टेस्ट"] : ["SSC", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 4 × 15 मिनट" : "100 Qs · 4 × 15 min"],
      title: hi ? "SSC CHSL टियर-1 — 25 फुल मॉक टेस्ट" : "SSC CHSL Tier-I — 25 Full Mock Tests",
      desc: hi ? "✅ अंग्रेज़ी, रीजनिंग, गणित, सामान्य जागरूकता ✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में" : "✅ English, Reasoning, Quant, GA ✅ Test 1 free ✅ Other 24 tests for ₹99",
      price: 99, href: "/ssc-chsl-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "MPESB • वनरक्षक, जेल प्रहरी" : "MPESB • Forest & Jail",
      big: hi ? "वनरक्षक / जेल प्रहरी" : "Forest Guard / Jail Prahari",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["MP ESB", "मॉक टेस्ट"] : ["MP ESB", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 120 मिनट" : "100 Qs · 120 min"],
      title: hi ? "MP वनरक्षक, क्षेत्ररक्षक एवं जेल प्रहरी — 25 मॉक टेस्ट" : "MP Forest Guard, Field Guard & Jail Prahari — 25 Mock Tests",
      desc: hi ? "✅ GK, हिंदी, अंग्रेज़ी, गणित, विज्ञान ✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में" : "✅ GK, Hindi, English, Maths, Science ✅ Test 1 free ✅ Other 24 tests for ₹99",
      price: 99, href: "/mp-forest-guard-jail-prahari-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "MP TET • प्राथमिक शिक्षक" : "MP TET • Primary Teacher",
      big: hi ? "MP TET वर्ग-3" : "MP TET Varg-3",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["TET", "मॉक टेस्ट"] : ["TET", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "150 प्रश्न · 150 मिनट" : "150 Qs · 150 min"],
      title: hi ? "MP TET वर्ग-3 (प्राथमिक शिक्षक) — 25 मॉक टेस्ट" : "MP TET Varg-3 (Primary Teacher) — 25 Mock Tests",
      desc: hi ? "✅ बाल विकास, गणित, पर्यावरण, भाषा ✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में" : "✅ CDP, Maths, EVS, Languages ✅ Test 1 free ✅ Other 24 tests for ₹99",
      price: 99, href: "/mp-tet-varg-3-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "MP TET • माध्यमिक शिक्षक" : "MP TET • Middle School Teacher",
      big: hi ? "MP TET वर्ग-2" : "MP TET Varg-2",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["TET", "मॉक टेस्ट"] : ["TET", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "150 प्रश्न · 150 मिनट" : "150 Qs · 150 min"],
      title: hi ? "MP TET वर्ग-2 (माध्यमिक शिक्षक) — 25 मॉक टेस्ट" : "MP TET Varg-2 (Middle School Teacher) — 25 Mock Tests",
      desc: hi ? "✅ गणित-विज्ञान, सामाजिक विज्ञान ✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में" : "✅ Maths-Science, Social Science ✅ Test 1 free ✅ Other 24 tests for ₹99",
      price: 99, href: "/mp-tet-varg-2-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "RRB रेलवे • ALP" : "RRB Railway • ALP",
      big: hi ? "RRB ALP CBT-1" : "RRB ALP CBT-1",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["रेलवे", "मॉक टेस्ट"] : ["Railway", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "75 प्रश्न · 60 मिनट" : "75 Qs · 60 min"],
      title: hi ? "RRB ALP CBT-1 — 25 फुल मॉक टेस्ट" : "RRB ALP CBT-1 — 25 full mock tests",
      desc: hi ? "✅ गणित, मानसिक क्षमता, सामान्य विज्ञान ✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में" : "✅ Maths, Mental Ability, General Science ✅ Test 1 free ✅ Other 24 tests for ₹99",
      price: 99, href: "/rrb-alp-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "RRB रेलवे • लेवल-1" : "RRB Railway • Level 1",
      big: hi ? "RRB ग्रुप D" : "RRB Group D",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["रेलवे", "मॉक टेस्ट"] : ["Railway", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 90 मिनट" : "100 Qs · 90 min"],
      title: hi ? "RRB ग्रुप D — 25 फुल मॉक टेस्ट" : "RRB Group D — 25 full mock tests",
      desc: hi ? "✅ गणित, रीजनिंग, विज्ञान, सामान्य जागरूकता ✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में" : "✅ Maths, Reasoning, Science, General Awareness ✅ Test 1 free ✅ Other 24 tests for ₹99",
      price: 99, href: "/rrb-group-d-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "RRB रेलवे • RPF" : "RRB Railway • RPF",
      big: hi ? "RPF कांस्टेबल" : "RPF Constable",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["रेलवे", "मॉक टेस्ट"] : ["Railway", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "120 प्रश्न · 90 मिनट" : "120 Qs · 90 min"],
      title: hi ? "RPF कांस्टेबल — 25 फुल मॉक टेस्ट" : "RPF Constable — 25 full mock tests",
      desc: hi ? "✅ सामान्य जागरूकता, अंकगणित, रीजनिंग ✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में" : "✅ General Awareness, Arithmetic, Reasoning ✅ Test 1 free ✅ Other 24 tests for ₹99",
      price: 99, href: "/rpf-constable-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "SSC • CGL टियर-1" : "SSC • CGL Tier-I",
      big: hi ? "SSC CGL टियर-1" : "SSC CGL Tier-I",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["SSC", "मॉक टेस्ट"] : ["SSC", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 4 × 15 मिनट" : "100 Qs · 4 × 15 min"],
      title: hi ? "SSC CGL टियर-1 — 25 फुल मॉक टेस्ट" : "SSC CGL Tier-I — 25 full mock tests",
      desc: hi ? "✅ रीजनिंग, सामान्य जागरूकता, गणित, अंग्रेज़ी ✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में" : "✅ Reasoning, GA, Quant, English ✅ Test 1 free ✅ Other 24 tests for ₹99",
      price: 99, href: "/ssc-cgl-mock-tests",
    },
    {
      f: ["new", "tests"], tone: "teal", art: "test", isNew: true,
      kick: hi ? "RRB रेलवे • स्टेशन मास्टर" : "RRB Railway • Station Master",
      big: hi ? "RRB स्टेशन मास्टर" : "RRB Station Master",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["रेलवे", "मॉक टेस्ट"] : ["Railway", "Mock tests"],
      meta: [hi ? "हर टेस्ट" : "Each test", hi ? "100 प्रश्न · 90 मिनट" : "100 Qs · 90 min"],
      title: hi ? "RRB स्टेशन मास्टर — 25 मॉक टेस्ट" : "RRB Station Master — 25 mock tests",
      desc: hi ? "✅ टेस्ट 1 फ्री ✅ बाकी 24 टेस्ट ₹99 में ✅ रीजनिंग, गणित और सामान्य जागरूकता" : "✅ Test 1 free ✅ Other 24 tests for ₹99 ✅ Reasoning, maths and general awareness",
      price: 99, href: "/rrb-station-master-mock-tests",
    },
    {
      f: ["tests"], tone: "ink", art: "test",
      kick: hi ? "TET • शिक्षक पात्रता परीक्षा" : "TET • Teacher Eligibility Test", big: hi ? "TET मॉक टेस्ट सीरीज़" : "TET Mock Test Series",
      sub: hi ? ["25 फुल टेस्ट", "टेस्ट 1 फ्री"] : ["25 full tests", "Test 1 free"],
      tags: hi ? ["TET", "टेस्ट सीरीज़"] : ["TET", "Test series"], meta: [hi ? "हर टेस्ट" : "Each test", hi ? "150 प्रश्न · 150 मिनट" : "150 Qs · 150 min"],
      title: hi ? "TET मॉक टेस्ट सीरीज़ — 25 फुल-लेंथ टेस्ट (हिंदी/English)" : "TET Mock Test Series — 25 full-length tests (Hindi/English)",
      desc: hi ? "✅ टेस्ट 1 बिल्कुल फ्री ✅ बाकी 24 टेस्ट एक बंडल में ✅ असली परीक्षा जैसा इंटरफ़ेस" : "✅ Test 1 free ✅ Other 24 in one bundle ✅ Real exam interface",
      price: 99, href: "/tests.html", abs: true,
    },
    {
      f: ["notes"], tone: "indigo", art: "book",
      kick: "NIOS • B.Ed", big: hi ? "ब्रिज कोर्स नोट्स" : "Bridge Course Notes", sub: hi ? ["डिजिटल नोट्स", "तुरंत एक्सेस"] : ["Digital notes", "Instant access"],
      tags: hi ? ["B.Ed ब्रिज कोर्स", "PDF नोट्स"] : ["B.Ed Bridge Course", "PDF notes"], meta: [hi ? "प्रकार" : "Type", hi ? "डिजिटल नोट्स" : "Digital notes"],
      title: hi ? "NIOS B.Ed ब्रिज कोर्स — संपूर्ण डिजिटल नोट्स" : "NIOS B.Ed Bridge Course — Complete digital notes",
      desc: hi ? "✅ ब्रिज कोर्स के सभी विषय ✅ परीक्षा व असाइनमेंट के लिए ✅ भुगतान के बाद तुरंत एक्सेस" : "✅ All bridge course subjects ✅ For exams and assignments ✅ Instant access after payment",
      price: 199, href: "/bridge-course/", abs: true,
    },
  ];
};

function Art({ kind }: { kind: Course["art"] }) {
  if (kind === "book")
    return (
      <svg className="absolute -right-3 -bottom-4 w-[46%]" viewBox="0 0 120 90" aria-hidden="true">
        <rect x="22" y="14" width="62" height="74" rx="6" fill="rgba(255,255,255,.22)" />
        <rect x="32" y="6" width="62" height="74" rx="6" fill="rgba(255,255,255,.9)" />
        <rect x="42" y="20" width="40" height="5" rx="2.5" fill="currentColor" opacity=".55" />
        <rect x="42" y="32" width="32" height="4" rx="2" fill="currentColor" opacity=".3" />
        <rect x="42" y="42" width="38" height="4" rx="2" fill="currentColor" opacity=".3" />
        <rect x="42" y="52" width="26" height="4" rx="2" fill="currentColor" opacity=".3" />
      </svg>
    );
  return (
    <svg className="absolute -right-3 -bottom-4 w-[46%]" viewBox="0 0 120 90" aria-hidden="true">
      {kind === "combo" ? <rect x="16" y="16" width="56" height="70" rx="6" fill="rgba(255,255,255,.85)" /> : null}
      <rect x={kind === "combo" ? 50 : 28} y="8" width={kind === "combo" ? 62 : 70} height="80" rx="8" fill="rgba(255,255,255,.92)" />
      <g fill="currentColor" opacity=".5">
        <circle cx={kind === "combo" ? 63 : 42} cy="26" r="4" />
        <circle cx={kind === "combo" ? 63 : 42} cy="44" r="4" />
        <circle cx={kind === "combo" ? 63 : 42} cy="62" r="4" />
      </g>
      <g fill="currentColor" opacity=".22">
        <rect x={kind === "combo" ? 71 : 52} y="23" width="30" height="5" rx="2.5" />
        <rect x={kind === "combo" ? 71 : 52} y="41" width="25" height="5" rx="2.5" />
        <rect x={kind === "combo" ? 71 : 52} y="59" width="28" height="5" rx="2.5" />
      </g>
    </svg>
  );
}

export function CourseCatalog({ lang }: { lang: Lang }) {
  const courses = useMemo(() => COURSES(lang), [lang]);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const chips: [string, string][] = lang === "hi"
    ? [["all", "सभी"], ["new", "नए कोर्स"], ["notes", "PDF नोट्स"], ["tests", "टेस्ट सीरीज़"]]
    : [["all", "All"], ["new", "New"], ["notes", "PDF notes"], ["tests", "Test series"]];
  const shown = courses.filter((c) => {
    const okF = filter === "all" || c.f.includes(filter);
    const hay = [c.title, c.big, c.kick, c.desc, ...c.tags, ...c.sub].join(" ").toLowerCase();
    return okF && (!q.trim() || hay.includes(q.trim().toLowerCase()));
  });

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          {chips.map(([k, label]) => (
            <button key={k} type="button" onClick={() => setFilter(k)} aria-pressed={filter === k}
              className={`shrink-0 rounded-full border px-4 py-2 text-[15px] transition-colors ${filter === k ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 bg-surface text-ink-900 hover:border-ink-300"}`}>
              {label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 rounded-full border border-ink-200 bg-surface px-4 py-2 sm:w-72">
          <Search className="h-4 w-4 text-ink-500" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} type="search" aria-label={lang === "hi" ? "कोर्स खोजें" : "Search courses"}
            placeholder={lang === "hi" ? "कोर्स खोजें…" : "Search courses…"} className="w-full bg-transparent text-sm outline-none" />
        </label>
      </div>

      <ul className="mt-4 grid grid-cols-3 gap-2 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-6">
        {shown.map((c) => {
          const external = c.abs || c.href.endsWith(".html") || c.href.includes(".html?");
          const inner = (
            <div className={`flex min-h-20 items-center justify-center gap-2 p-3 text-center sm:min-h-28 sm:p-5 ${TONES[c.tone]}`}>
              <span className="text-sm font-extrabold leading-snug sm:text-xl">{c.big}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </div>
          );
          const cls = "flex h-full flex-col overflow-hidden rounded-2xl border border-ink-200 bg-surface transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]";
          return (
            <li key={c.title}>
              {external ? <a href={c.abs ? c.href : `${base}${c.href}`} className={cls}>{inner}</a> : <Link href={c.href} className={cls}>{inner}</Link>}
            </li>
          );
        })}
      </ul>
      {shown.length === 0 ? <p className="py-10 text-center text-ink-500">{lang === "hi" ? "कुछ नहीं मिला।" : "Nothing found."}</p> : null}
    </div>
  );
}
