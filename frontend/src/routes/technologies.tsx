import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeading } from "@/components/site/primitives";
import { CtaBanner, PageHero } from "@/components/site/blocks";
import { MasterTechStack } from "@/components/site/MasterTechStack";
import { img } from "@/lib/images";

export const Route = createFileRoute("/technologies")({
  head: () => ({
    ...pageHead(
      "/technologies",
      "Web & Software Development Technologies | Systivora Systems",
      "Explore the technologies Systivora Systems uses for websites, applications and software, including React, Node.js, WordPress, Python and cloud platforms.",
    ),
    links: [
      ...pageHead(
        "/technologies",
        "Web & Software Development Technologies | Systivora Systems",
        "Explore the technologies Systivora Systems uses for websites, applications and software, including React, Node.js, WordPress, Python and cloud platforms.",
      ).links,
      { rel: "preload", as: "image", href: img.technologiesHero, fetchPriority: "high" },
    ],
  }),
  component: Technologies,
});

function Technologies() {
  return (
    <>
      <PageHero
        crumb="Technologies"
        eyebrow="Our Tech Stack"
        title={
          <>
            Powered By <br />
            <span className="text-gradient">Modern Technologies</span>
          </>
        }
        text="We pick proven, future-ready tools for every layer of your product, so it stays fast, secure and easy to grow."
        variant="centered"
      />
      <Section className="pt-6">
        <SectionHeading
          eyebrow="What We Use"
          title={
            <>
              Master <span className="text-gradient">Tech Stack</span>
            </>
          }
        />
        <div className="mt-12">
          <MasterTechStack />
        </div>
      </Section>
      <CtaBanner
        image={img.techCubes}
        title={
          <>
            Not Sure Which Stack <span className="text-gradient">Fits You?</span>
          </>
        }
        text="Tell us about your idea and we'll recommend the right technologies."
      />
    </>
  );
}
