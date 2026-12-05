import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { LegalPage, type LegalSection } from "@/components/site/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    ...pageHead(
      "/privacy",
      "Privacy Policy | Systivora Systems",
      "How Systivora Systems collects, uses and protects your personal information.",
    ),
  }),
  component: PrivacyPage,
});

const EMAIL = "systivorasystems@gmail.com";

const sections: LegalSection[] = [
  {
    id: "who",
    title: "Who we are",
    body: (
      <p>
        Systivora Systems ("we", "us") is a software agency based in Karachi,
        Pakistan. This policy explains what personal information we collect
        through systivorasystems.com, why we collect it, and the choices you
        have.
      </p>
    ),
  },
  {
    id: "collect",
    title: "Information we collect",
    body: (
      <>
        <p>
          <strong>Information you give us.</strong> When you send an enquiry or
          contact us, we collect what you type into the form, such as your name,
          email address, phone number, company and project details.
        </p>
        <p>
          <strong>Chat messages.</strong> If you use the AI chat assistant, we
          process the messages you send and the replies it gives.
        </p>
        <p>
          <strong>Project tracking.</strong> If you use a tracking feature to
          check the status of a project, we process the details you enter to
          look it up.
        </p>
        <p>
          <strong>Technical information.</strong> Our servers and hosting
          provider may automatically record your IP address, browser type,
          device, pages visited and the time of your visit.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use your information",
    body: (
      <ul>
        <li>to reply to your enquiries and prepare quotes;</li>
        <li>to deliver, manage and support projects;</li>
        <li>to answer your questions through the chat assistant;</li>
        <li>to keep the website secure and fix problems;</li>
        <li>to improve our website and services;</li>
        <li>to meet legal and accounting obligations.</li>
      </ul>
    ),
  },
  {
    id: "ai",
    title: "AI chat and Google Gemini",
    body: (
      <>
        <p>
          The chat assistant uses Google's Gemini service. Messages you type in
          the chat are sent to Google to generate a reply. Google handles that
          data under its own terms and privacy policy.
        </p>
        <p>
          Please do not enter passwords, payment details, national ID numbers or
          other sensitive information in the chat.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: (
      <>
        <p>We do not sell your personal information. We share it only with:</p>
        <ul>
          <li>
            service providers that help us run the website, such as our hosting
            provider (Hostinger) and Google (for the chat assistant);
          </li>
          <li>professional advisers, where we need their advice;</li>
          <li>
            authorities, when the law requires us to or to protect our rights.
          </li>
        </ul>
        <p>
          These providers may process data on servers outside Pakistan.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <p>
        We use only the cookies and browser storage the website needs to work
        properly. Most browsers let you block or delete cookies in their
        settings, though parts of the site may not work as intended if you do.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <p>
        We keep enquiry and project information for as long as we need it to
        deal with your request, deliver the work and meet legal or accounting
        requirements. After that we delete it or make it anonymous.
      </p>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        We use reasonable technical and organisational measures to protect your
        information, including encrypted connections (HTTPS). No online service
        is completely secure, so we cannot guarantee absolute security.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your choices and rights",
    body: (
      <>
        <p>You can ask us to:</p>
        <ul>
          <li>tell you what personal information we hold about you;</li>
          <li>correct information that is wrong or out of date;</li>
          <li>delete your information, unless we must keep it by law;</li>
          <li>stop using your information for a purpose you object to.</li>
        </ul>
        <p>
          Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and we will respond
          within a reasonable time.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        Our services are for businesses and adults. We do not knowingly collect
        information from children under 13. If you think a child has sent us
        personal information, contact us and we will delete it.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We may update this policy from time to time. The date at the top shows
        when it was last changed.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <p>
        Questions about privacy? Email{" "}
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
      </p>
    ),
  },
];

function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="23 November 2026"
      intro="We collect only what we need to answer your enquiries and deliver your projects. This page explains what that is and how we look after it."
      sections={sections}
      other={{ href: "/terms", label: "Terms and Conditions" }}
    />
  );
}
