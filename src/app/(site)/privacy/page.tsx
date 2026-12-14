import PageHeader from "@/components/ui/PageHeader";
export const metadata = { title: "Privacy Policy" };
const sections: [string, string[]][] = [
  ["Who we are", ["Kavreo (\u201cwe\u201d, \u201cus\u201d) is a digital marketing and creative agency. This policy explains what personal data we collect through this website, why, and the choices you have."]],
  ["What we collect", ["Enquiry details you submit through the contact form or chat assistant: name, business name, email address, phone number, selected service, budget range and your message.", "Basic, aggregated usage data such as which pages are viewed and whether the WhatsApp button is clicked. We do not use advertising cookies on this site."]],
  ["How we use it", ["To reply to your enquiry, prepare quotes and manage our relationship with you.", "To understand which pages are useful and to improve the website.", "We do not sell your personal data."]],
  ["Who can see it", ["Our team and trusted service providers that host the website, store enquiries and send email on our behalf. They may only use your data to provide those services."]],
  ["How long we keep it", ["We keep enquiry details for as long as needed to respond and to keep reasonable business records, then delete or anonymise them."]],
  ["Your rights", ["Depending on where you live, you may ask to access, correct or delete your personal data, or object to how we use it. Contact us using the details on the Contact page and we will respond within a reasonable time."]],
  ["Changes", ["We may update this policy from time to time. The latest version is always on this page."]],
];
export default function Page() {
  return (<><PageHeader title="Privacy Policy" text="How Kavreo collects, uses and protects your information." />
    <div className="container-x max-w-3xl space-y-10 pb-24 text-paper/75">
      {sections.map(([h, ps]) => <section key={h}><h2 className="font-display text-2xl font-semibold text-paper">{h}</h2>{ps.map((p) => <p key={p} className="mt-3">{p}</p>)}</section>)}
      <p className="text-sm text-paper/40">This is a general template. Have it reviewed by a qualified professional for your jurisdiction before launch.</p>
    </div></>);
}
