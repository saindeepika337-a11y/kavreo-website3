import PageHeader from "@/components/ui/PageHeader";
export const metadata = { title: "Terms & Conditions" };
const sections: [string, string[]][] = [
  ["Using this website", ["The content on this website is provided for general information about Kavreo\u2019s services. You agree to use the site lawfully and not to disrupt it or attempt unauthorised access."]],
  ["Our services", ["Services are provided under a written proposal or agreement agreed with each client. Prices shown on this website are starting points, not binding offers. Advertising spend paid to third-party platforms is separate from our fees unless agreed otherwise."]],
  ["Results", ["We work to improve your digital performance but cannot guarantee specific results, rankings or sales, because outcomes depend on factors such as market conditions, budget and platform changes."]],
  ["Intellectual property", ["The Kavreo name, logo and website content belong to Kavreo. Work created for a client is transferred or licensed as set out in the agreement for that project, once payment is complete."]],
  ["Third-party links and platforms", ["This site may link to third-party websites and platforms such as WhatsApp and social networks. We are not responsible for their content or practices."]],
  ["Liability", ["To the extent permitted by law, Kavreo is not liable for indirect or consequential losses arising from use of this website."]],
  ["Contact", ["Questions about these terms can be sent through the Contact page."]],
];
export default function Page() {
  return (<><PageHeader title="Terms & Conditions" text="The ground rules for using our website and working with Kavreo." />
    <div className="container-x max-w-3xl space-y-10 pb-24 text-paper/75">
      {sections.map(([h, ps]) => <section key={h}><h2 className="font-display text-2xl font-semibold text-paper">{h}</h2>{ps.map((p) => <p key={p} className="mt-3">{p}</p>)}</section>)}
      <p className="text-sm text-paper/40">This is a general template. Have it reviewed by a qualified professional for your jurisdiction before launch.</p>
    </div></>);
}
