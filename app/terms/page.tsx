import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal/legal-page";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Terms of use" };

export default function Terms() {
  const { appName, operator, contactEmail, country, updated } = LEGAL;
  return (
    <LegalPage title="Terms of use" updated={updated}>
      <p>These terms apply to your use of {appName}, published by {operator}. By using the app you agree to them.</p>

      <h2>Who can use it</h2>
      <p>You must be 18 or older.</p>

      <h2>Not medical advice</h2>
      <p>{appName} gives general fitness, nutrition and wellness information and estimates (such as calorie targets and body-fat estimates). It is not a medical device and does not diagnose, treat or prevent any condition, including erectile dysfunction, low testosterone, cardiovascular disease, hormonal disorders or infertility. It makes no promise of specific results. Check with a doctor before starting a new exercise or diet programme, especially if you have a medical condition, take medication, or feel pain, chest discomfort, dizziness or shortness of breath. Never stop prescribed medication because of anything in the app.</p>

      <h2>Your data</h2>
      <p>Your data belongs to you. How we handle it is explained in our <Link href="/privacy-policy" className="text-blue-hi">privacy policy</Link>.</p>

      <h2>Acceptable use</h2>
      <p>Don&apos;t misuse the app, try to access other people&apos;s data, or interfere with how it works.</p>

      <h2>Estimates and food values</h2>
      <p>Nutrition values and grocery prices are estimates and may be wrong. You can correct them in the app.</p>

      <h2>Liability</h2>
      <p>To the extent the law allows, the app is provided &quot;as is&quot; and we are not liable for injury, loss or damage from using it. Nothing in these terms limits rights you have under South Africa&apos;s Consumer Protection Act.</p>

      <h2>Changes</h2>
      <p>We may update these terms and will change the date above when we do.</p>

      <h2>Law and contact</h2>
      <p>These terms are governed by the laws of {country}. Questions: {contactEmail}.</p>
    </LegalPage>
  );
}
