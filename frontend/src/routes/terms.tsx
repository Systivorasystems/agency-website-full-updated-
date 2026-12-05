import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { LegalPage, type LegalSection } from "@/components/site/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    ...pageHead(
      "/terms",
      "Terms and Conditions | Systivora Systems",
      "The terms that apply when you use the Systivora Systems website and services.",
    ),
  }),
  component: TermsPage,
});

const EMAIL = "systivorasystems@gmail.com";

const sections: LegalSection[] = [
  {
    id: "acceptance",
    title: "Acceptance of these terms",
    body: (
      <p>
        By visiting systivorasystems.com or using any service from Systivora
        Systems ("Systivora", "we", "us"), you agree to these Terms and
        Conditions. If you do not agree, please do not use the website.
      </p>
    ),
  },
  {
    id: "services",
    title: "Our services",
    body: (
      <p>
        Systivora Systems is a software agency. We design and build websites,
        web and mobile applications, and related digital products. The
        information on this website describes what we offer in general. It is
        not a binding offer until we confirm a project with you in writing.
      </p>
    ),
  },
  {
    id: "enquiries",
    title: "Enquiries and quotes",
    body: (
      <>
        <p>
          Sending an enquiry through the website does not create a contract.
          Quotes, timelines and prices we share are estimates based on the
          information you give us, and they may change if the scope changes.
        </p>
        <p>
          Please give accurate and complete details when you contact us.
        </p>
      </>
    ),
  },
  {
    id: "projects",
    title: "Client projects and payments",
    body: (
      <>
        <p>
          Paid work is covered by a separate proposal, statement of work or
          agreement. If that document conflicts with these terms, the project
          document applies to that project.
        </p>
        <p>
          Payment terms, milestones, revisions and delivery dates are set out in
          that document. Late payment or a significant change in scope may
          affect timelines and cost.
        </p>
      </>
    ),
  },
  {
    id: "ip",
    title: "Intellectual property",
    body: (
      <>
        <p>
          The content of this website, including text, design, logos, graphics
          and code, belongs to Systivora Systems or its licensors. You may not
          copy, resell or republish it without our written permission.
        </p>
        <p>
          Ownership of work we build for a client is decided in the project
          agreement. Unless that agreement says otherwise, ownership of the
          final deliverables passes to the client after full payment. We keep
          our own tools, libraries and general know-how, and we may show
          completed work in our portfolio unless you ask us not to.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "Acceptable use",
    body: (
      <>
        <p>When using the website, you agree not to:</p>
        <ul>
          <li>break any applicable law or infringe anyone's rights;</li>
          <li>send spam, malware or any harmful or misleading content;</li>
          <li>try to gain unauthorised access to our systems or data;</li>
          <li>overload, scrape or disrupt the website or its chat feature;</li>
          <li>
            use the website to impersonate another person or business.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "ai-chat",
    title: "AI chat assistant",
    body: (
      <>
        <p>
          The website includes an AI chat assistant. It gives automated answers
          and can make mistakes. Its replies are for general information only.
          They are not a quote, a promise of delivery, or professional legal,
          financial or technical advice.
        </p>
        <p>
          Please do not share passwords, payment card details or other sensitive
          information in the chat. See our Privacy Policy for how chat messages
          are handled.
        </p>
      </>
    ),
  },
  {
    id: "links",
    title: "Third-party links and services",
    body: (
      <p>
        The website may link to other sites or rely on third-party services. We
        do not control them and are not responsible for their content or
        practices.
      </p>
    ),
  },
  {
    id: "disclaimer",
    title: "Disclaimer",
    body: (
      <p>
        The website is provided "as is" and "as available". We work to keep the
        information accurate and the site running, but we do not guarantee that
        it will always be error-free, secure or uninterrupted.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: (
      <p>
        To the extent permitted by law, Systivora Systems is not liable for
        indirect or consequential loss, such as lost profit, lost data or lost
        business, arising from your use of the website. For paid projects, our
        liability is limited as stated in the project agreement.
      </p>
    ),
  },
  {
    id: "termination",
    title: "Suspension and termination",
    body: (
      <p>
        We may restrict or block access to the website, or to any feature of it,
        if you break these terms or misuse the service.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of Pakistan. Any dispute that we
        cannot resolve by talking to each other will be handled by the courts of
        Karachi, Sindh.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms from time to time. The date at the top shows
        when they were last changed. If you keep using the website after an
        update, you accept the new version.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <p>
        Questions about these terms? Email us at{" "}
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
      </p>
    ),
  },
];

function TermsPage() {
  return (
    <LegalPage
      title="Terms and Conditions"
      updated="23 November 2026"
      intro="Please read these terms before using our website or asking us to build something. They explain what you can expect from us and what we expect from you."
      sections={sections}
      other={{ href: "/privacy", label: "Privacy Policy" }}
    />
  );
}
