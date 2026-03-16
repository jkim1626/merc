import { slugify } from "@/lib/utils/ids";

type KnownPerson = {
  name: string;
  title: string;
  group: string;
};

const KNOWN_PEOPLE: Record<string, KnownPerson> = {
  "jeff.skilling@enron.com": {
    name: "Jeff Skilling",
    title: "President & COO",
    group: "Executive",
  },
  "andy.fastow@enron.com": {
    name: "Andrew Fastow",
    title: "CFO",
    group: "Finance",
  },
  "andrew.fastow@enron.com": {
    name: "Andrew Fastow",
    title: "CFO",
    group: "Finance",
  },
  "ben.glisan@enron.com": {
    name: "Ben Glisan",
    title: "Treasurer",
    group: "Finance",
  },
  "greg.whalley@enron.com": {
    name: "Greg Whalley",
    title: "Executive Lead",
    group: "Executive",
  },
  "rick.buy@enron.com": {
    name: "Rick Buy",
    title: "Risk & Trading",
    group: "Trading",
  },
  "mark.taylor@enron.com": {
    name: "Mark Taylor",
    title: "Legal & Trading Counsel",
    group: "Legal",
  },
  "lou.pai@enron.com": {
    name: "Lou Pai",
    title: "Operations Lead",
    group: "Operations",
  },
  "rebecca.mark@enron.com": {
    name: "Rebecca Mark",
    title: "Executive Lead",
    group: "Executive",
  },
  "louise.kitchen@enron.com": {
    name: "Louise Kitchen",
    title: "Trading Lead",
    group: "Trading",
  },
  "sara.shackleton@enron.com": {
    name: "Sara Shackleton",
    title: "Legal Counsel",
    group: "Legal",
  },
  "hr.team@enron.com": {
    name: "HR Team",
    title: "People Operations",
    group: "HR",
  },
};

function titleCase(value: string): string {
  return value.replace(/\b\w/g, (part) => part.toUpperCase());
}

function inferGroup(groupHint?: string): string {
  if (!groupHint) {
    return "General";
  }

  return titleCase(groupHint.replace(/_/g, " "));
}

export function getPersonDisplay(person: string, groupHint?: string): KnownPerson {
  const normalized = person.toLowerCase();
  const known = KNOWN_PEOPLE[normalized];

  if (known) {
    return known;
  }

  const localPart = normalized.split("@")[0] ?? normalized;
  const name = titleCase(localPart.replace(/[._-]+/g, " "));
  const group = inferGroup(groupHint);

  return {
    name,
    title: `${group} Lead`,
    group,
  };
}

export function externalPersonId(person: string): string {
  return `person-${slugify(person.split("@")[0] ?? person)}`;
}
