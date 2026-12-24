/**
 * The projects, in the order they appear in. This is only what a list needs to know; the stories themselves are told in
 * components/world/case/stories.tsx.
 */
export type CaseStudy = { slug: string; name: string; tagline: string; status: string };

export const caseStudies: CaseStudy[] = [
  { slug: "iaps", name: "IAPS", status: "Live demo", tagline: "Every way to bring in one shipment, on one map, with the time and the price of each." },
  { slug: "atlas", name: "Atlas", status: "In development", tagline: "An AI platform that finds the slow paths in a company, and shows a shorter way." },
  { slug: "investment-advisor", name: "Investment Advisor", status: "Live demo", tagline: "From four steps and twenty fields to a list of projects that fit you." },
  { slug: "tamdid", name: "Tamdid", status: "In development", tagline: "Top up for yourself and for the people you look after, from one wallet." },
  { slug: "kudos", name: "Kudos", status: "Live", tagline: "Where colleagues thank each other, and HR sees how the team feels." },
  { slug: "remeet", name: "Remeet", status: "Live", tagline: "Doors and meeting rooms that open with a finger or a card, in step with your calendar." },
  { slug: "azman", name: "AzMan", status: "Product design", tagline: "A marketplace where you ask once, and the answers come to you." },
  { slug: "azman-erp", name: "AzMan ERP", status: "Product design", tagline: "The system behind AzMan and Hamgam Saz: people, roles, access, documents and contracts." },
  { slug: "hamgam", name: "Hamgam Saz", status: "Product design", tagline: "The tool AzMan’s field experts work in: calls, follow-ups and contact history, always in sync." },
  { slug: "novinhost", name: "Novin Host", status: "Delivered", tagline: "Modernising a 15-year-old hosting brand, without customers feeling it changed." },
  { slug: "kaaryar", name: "Kaaryar Studio", status: "Live", tagline: "Selling a new kind of product team in four pages, and keeping it simple on purpose." },
  { slug: "nanvanamak", name: "Nan va Namak", status: "Didn’t launch", tagline: "A startup of our own. It didn’t launch, and it made me a product designer." },
];

export const getCaseStudy = (slug: string) => caseStudies.find((c) => c.slug === slug);
