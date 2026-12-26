import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPolicy() {
  const { appName, operator, contactEmail, updated } = LEGAL;
  return (
    <LegalPage title="Privacy policy" updated={updated}>
      <p>{appName} is a fitness, nutrition and wellness app published by {operator} (&quot;we&quot;). This policy explains what the app collects, where it is stored, and the choices you have. We wrote it with South Africa&apos;s Protection of Personal Information Act (POPIA) in mind.</p>

      <h2>The short version</h2>
      <ul>
        <li>We never sell your data, never show ads, and never use your health information for advertising.</li>
        <li>There are no analytics or tracking tools in the app.</li>
        <li>Sexual-health entries are optional, hidden unless you turn them on, and never shown in notifications.</li>
        <li>No information is sent to AI services.</li>
        <li>You can export or delete everything at any time from Profile → Privacy.</li>
      </ul>

      <h2>What the app collects</h2>
      <p>Only what you enter:</p>
      <ul>
        <li><strong>Profile:</strong> name, age, sex, height, goals, activity level, equipment, food preferences, injuries you choose to note.</li>
        <li><strong>Body:</strong> weight, waist and other measurements, estimated body fat, and progress photos if you choose to add them.</li>
        <li><strong>Training and activity:</strong> workouts, sets, steps, cardio, resting heart rate.</li>
        <li><strong>Nutrition:</strong> meals, foods, water and any custom foods or prices you add.</li>
        <li><strong>Recovery:</strong> sleep, stress, energy and lab results you choose to record.</li>
        <li><strong>Men&apos;s Performance (optional):</strong> libido, erection quality, morning erections, confidence and pelvic-floor sessions. This is <em>special personal information</em> under POPIA. It is only collected after you turn the section on and give explicit consent, and you can turn it off and delete it at any time.</li>
      </ul>

      <h2>Where your data is stored</h2>
      <p><strong>On your phone (default).</strong> Without an account, everything stays on your device. We cannot see it.</p>
      <p><strong>With an account (if offered).</strong> If you create an account, your data is stored with our database provider, Supabase, on servers that may be outside South Africa. Every record is locked to your account with row-level security, photos are kept in a private storage bucket and only shown through short-lived links, and data is encrypted in transit.</p>

      <h2>Photos</h2>
      <p>Photos are optional and need your consent first. Before saving, the app shrinks each photo and removes its hidden location and camera details. Photos are never shared.</p>

      <h2>Notifications</h2>
      <p>Reminders are scheduled on your phone and always use generic wording such as &quot;Time for your morning check-in&quot;. Nothing about sexual health ever appears in a notification or on your lock screen.</p>

      <h2>Sharing</h2>
      <p>We do not sell, rent or share your personal information. The only third party that processes data is our database host when you use an account. We will disclose information only if the law requires it.</p>

      <h2>Your rights</h2>
      <ul>
        <li><strong>Access and export:</strong> Profile → Privacy → Export (CSV or JSON).</li>
        <li><strong>Correction:</strong> edit or delete any entry in the app.</li>
        <li><strong>Deletion:</strong> delete sensitive data, photos, or your whole account in Profile → Privacy. Account deletion removes your records and photos permanently.</li>
        <li><strong>Objection and complaints:</strong> contact us at {contactEmail}. You may also complain to South Africa&apos;s Information Regulator (inforegulator.org.za).</li>
      </ul>

      <h2>Children</h2>
      <p>{appName} is for adults aged 18 and over.</p>

      <h2>Health disclaimer</h2>
      <p>{appName} is a wellness tool, not a medical device. It does not diagnose or treat any condition. Always talk to a qualified health professional about medical concerns.</p>

      <h2>Changes and contact</h2>
      <p>If this policy changes, we will update the date above and tell you in the app. Questions: {contactEmail}.</p>
    </LegalPage>
  );
}
