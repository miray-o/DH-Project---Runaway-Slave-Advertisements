const NOTEBOOK_URL = "article.ipynb";
const DATA_URL = "Extractive%20Question%20Answering%20(QA)/structured_dataset.csv";
const TIMELINE_URL = "runaways_ny_timeline.json";
const PAGE_SIZE = 5;

const ui = {
  content: document.querySelector("#article-content"),
  results: document.querySelector("#notice-results"),
  search: document.querySelector("#corpus-search"),
  year: document.querySelector("#year-filter"),
  paper: document.querySelector("#paper-filter"),
};

let records = [];
let orderedRecords = [];
let currentPage = 0;
let visibleRecords = [];
let activePeriod = "year";
let timelineEvents = [];
let timelineSpikes = [];
const figureCatalog = {
  "timeline.png": ["A year-by-year record", "Publication dates for the 668 notices in the structured corpus."],
  "monthly_timeline.png": ["Notices by month", "The distribution of notices by month across the full corpus."],
  "word_cloud_by_decade.png": ["Words across decades", "Word clouds generated from the cleaned tokens, grouped by publication decade."],
  "word_cloud_by_gender.png": ["Words by gendered language", "Word clouds generated from notices grouped by gendered-language classification."],
  "bilingualism.png": ["Language in the notices", "Mentions of Dutch, English, and bilingualism across five-year intervals."],
  "skills.png": ["Skills named in advertisements", "The share of notices recording musical, mechanical, literacy, or multiple skills."],
};
const figureImageSets = {
  "word_cloud_by_decade.png": [
    ["word_clouds/decade_1710.png", "Word cloud for the 1710s"],
    ["word_clouds/decade_1720.png", "Word cloud for the 1720s"],
    ["word_clouds/decade_1730.png", "Word cloud for the 1730s"],
    ["word_clouds/decade_1740.png", "Word cloud for the 1740s"],
    ["word_clouds/decade_1750.png", "Word cloud for the 1750s"],
    ["word_clouds/decade_1760.png", "Word cloud for the 1760s"],
    ["word_clouds/decade_1770.png", "Word cloud for the 1770s"],
    ["word_clouds/decade_1780.png", "Word cloud for the 1780s"],
  ],
  "word_cloud_by_gender.png": [
    ["word_clouds/gender_female_gendered.png", "Word cloud for female-gendered notices"],
    ["word_clouds/gender_male_gendered.png", "Word cloud for male-gendered notices"],
    ["word_clouds/gender_neutral.png", "Word cloud for notices classified as neutral"],
  ],
};
const footnoteReferences = [
  { phrase: "15% in East Jersey.", number: 1 },
  { phrase: "quite substantial.", number: 2 },
  { phrase: "financial barrier to manumission.", number: 3 },
  { phrase: "fiddling and mechanical work.", number: 4 },
  { phrase: 'independently;"', number: 5 },
  { phrase: "18th-century Haitian newspapers.", number: 6 },
  { phrase: "qualitative text analysis.", number: 7 },
  { phrase: "formal court cases involving manumission.", number: 8 },
  { phrase: "strategies employed by the enslaved.", number: 9 },
  { phrase: "“runaway James.”", number: 10 },
  { phrase: '"not entirely powerless in this process."', number: 11 },
  { phrase: "greater social possibilities.", number: 12 },
  { phrase: '"passports for social mobility,"', number: 13 },
  { phrase: "commodity.", number: 14 },
  { phrase: "gain leverage and autonomy.", number: 15 },
];
const articleFootnotes = [
  "Graham Russell Hodges, Root and Branch : African Americans in New York and East Jersey, 1613-1863 (University of North Carolina Press, 1999), 2.",
  "Andrea C. Mosterman, Spaces of Enslavement: A History of Slavery and Resistance in Dutch New York (Cornell University Press, 2021), 1-8.",
  "Ronald W. Howard, “New York City Slave Revolt | History | Research Starters,” EBSCO, accessed April 16, 2026, https://www.ebsco.com/research-starters/history/new-york-city-slave-revolt.",
  "Antonio T. Bly, “‘Indubitable Signs’: Reading Silence as Text in New England Runaway Slave Advertisements,” Slavery & Abolition 42, no. 2 (2021), 240-58.",
  "Jared Ross Hardesty, Unfreedom : Slavery and Dependence in Eighteenth-Century Boston, Early American Places (NYU Press, 2016), 4.",
  "Crystal Nicole Eddins, “‘Rejoice! Your Wombs Will Not Beget Slaves!’ Marronnage as Reproductive Justice in Colonial Haiti,” Gender & History 32, no. 3 (2020): 562–80.",
  "Parham Aledavood, “Taking the Middle Road: Reflections on Mixed Methodology within the Digital Humanities,” Digital Studies / Le Champ Numérique, no. Special DSCN Collection #10 (December 2024).",
  "New-Jersey Society for Promoting the Abolition of Slavery, comp., Cases Adjudged in the Supreme Court of New-Jersey, Relative to the Manumission of Negroes and Others Holden in Bondage (Burlington, NJ: I. Neale, 1794), 5, Slavery and Anti-Slavery: A Transnational Archive, Gale, https://www.nypl.org/research/research-catalog/bib/b20173443.",
  `The New-York Gazette #1030 (Semptember 30, 1762): “Tappan, Sept. 26, 1762. RUN away last Sunday Evening, from his Master, in Orange County, Johannes Blauveldt, Blacksmith, a Negro Fellow, named as he says, Adonia, but by us Duca, he is a yellow Complexion, being a mixed Breed, speaks and reads pretty good Low Dutch, and speaks little English: is a very good Black Smith by Trade, and can make Leather Shoes, and do some thing at the Carpenters Trade, is about 5 and a half Feet high, full Faced, black Hair, but cut off about one Inch long, is 20 or 22 Years old, had on, when he went away, homespun Trowsers, Shirt, gray Waistcoat, and Felt Hat; took with him a check Shirt and Trowsers, a white Shirt and a Pair of blue Cloth Breeches, and one home spun Waist Coat, he had been whip’d the day before he went off, which may be seen pretty much on his right side, he pretends to be free, and perhaps will get a Pass for that Purpose: Whoever takes up and secures the said Fellow, so that his Master may have him again, shall have THREE POUNDS Reward, and all reasonable Charges paid by JOHANNES BLAUVELDT N.B. All Masters of Vessels and others are forbid to carry him away.” published in Hodges and Brown, Pretends to Be Free.`,
  "Benjamin Zabriskie v. James, a Black Man, July 4, 1821, box 1, folder 33, reel 1, Slavery and the Abolition of the Slave Trade Collection, Sc Micro R-1520, Schomburg Center for Research in Black Culture, Manuscripts, Archives and Rare Books Division, New York Public Library, New York, https://archives.nypl.org/scm/20774.",
  "Walter Hawthorne et al., “Introduction: The Politics and Ethics of Naming the Names of Enslaved People in Digital Humanities Projects,” DHQ: Digital Humanities Quarterly 19, no. 1 (2025).",
  "Gregory Mann, “What’s in an Alias? Family Names, Individual Histories, and Historical Method in the Western Sudan.” History in Africa 29 (2002): 309–20.",
  "Lotte, Pelckmans, “Surnames as passports to social mobility? Renaming practices of Fulbe slave descendants in central Mali”, in Bellagamba, A., Greene, S., and Klein, M. (eds.) African slaves, African masters: Politics, memories, social life. Trenton, NJ: Africa World Press (2017), 255-286.",
  "Hawthorne et al., “Introduction: The Politics and Ethics of Naming the Names of Enslaved People in Digital Humanities Projects,” 7.",
  "Hardesty, Unfreedom : Slavery and Dependence in Eighteenth-Century Boston.",
];
const articleBibliography = [
  "Aledavood, Parham. “Taking the Middle Road: Reflections on Mixed Methodology within the Digital Humanities.” Digital Studies / Le Champ Numérique, no. Special DSCN Collection #10 (December 2024). https://doi.org/10.16995/dscn.11069.",
  "Bly, Antonio T. “‘Indubitable Signs’: Reading Silence as Text in New England Runaway Slave Advertisements.” Slavery & Abolition 42, no. 2 (2021): 240–68. https://doi.org/10.1080/0144039X.2020.1801069.",
  "Eddins, Crystal Nicole. “‘Rejoice! Your Wombs Will Not Beget Slaves!’ Marronnage as Reproductive Justice in Colonial Haiti.” Gender & History 32, no. 3 (2020): 562–80. https://doi.org/10.1111/1468-0424.12497.",
  "Hardesty, Jared Ross. Unfreedom : Slavery and Dependence in Eighteenth-Century Boston. Early American Places. NYU Press, 2016.",
  "Hawthorne, Walter, Richard Roberts, Fatoumata Seck, and Rebecca Wall. “Introduction: The Politics and Ethics of Naming the Names of Enslaved People in Digital Humanities Projects.” DHQ: Digital Humanities Quarterly 19, no. 1 (2025).",
  "Hodges, Graham Russell. Root and Branch : African Americans in New York and East Jersey, 1613-1863. University of North Carolina Press, 1999.",
  "Hodges, Graham Russell Gao, and Alan Edward Brown, eds. “Pretends to Be Free”: Runaway Slave Advertisements from Colonial and Revolutionary New York and New Jersey. 1st ed. Fordham University Press, 2019. https://doi.org/10.2307/j.ctv7xbrzd.",
  "Howard, Ronald W. “New York City Slave Revolt | History | Research Starters.” EBSCO, 2023. https://www.ebsco.com/research-starters/history/new-york-city-slave-revolt.",
  "Mann, Gregory. “What’s in an Alias? Family Names, Individual Histories, and Historical Method in the Western Sudan.” History in Africa 29 (2002): 309–20. https://doi.org/10.2307/3172166.",
  "Mosterman, Andrea C. Spaces of Enslavement: A History of Slavery and Resistance in Dutch New York. Cornell University Press, 2021.",
  "New-Jersey Society for Promoting the Abolition of Slavery, comp. Cases Adjudged in the Supreme Court of New-Jersey, Relative to the Manumission of Negroes and Others Holden in Bondage. Burlington, NJ: I. Neale, 1794. Slavery and Anti-Slavery: A Transnational Archive, Gale. https://www.nypl.org/research/research-catalog/bib/b20173443.",
  "Pelckmans, Lotte. “Surnames as passports to social mobility? Renaming practices of Fulbe slave descendants in central Mali”, in Bellagamba, A., Greene, S., and Klein, M. (eds.) African slaves, African masters: Politics, memories, social life. Trenton, NJ: Africa World Press (2017), 255-286.",
  "Slavery and the Abolition of the Slave Trade Collection. Sc Micro R-1520. Schomburg Center for Research in Black Culture, Manuscripts, Archives and Rare Books Division, New York Public Library, New York. https://archives.nypl.org/scm/20774.",
];
// These page images are rendered from the testimony PDFs in the same folder.
const testimonyDocuments = {
  adonia: {
    name: "Adonia",
    transcriptImage: "figures/primary source photos/adonia-advertisement.png",
    criticalEyeImage: "figures/primary source photos/adonia-critical-eye-sized.png",
    transcript: `Tappan, Sept. 26, 1762.

RUN away last Sunday Evening, from his Master, in Orange County, Johannes Blauveldt, Blacksmith, a Negro Fellow, named as he says, Adonia, but by us Duca, he is a yellow Complexion, being a mixed Breed, speaks and reads pretty good Low Dutch, and speaks little English: is a very good Black Smith by Trade, and can make Leather Shoes, and do some thing at the Carpenters Trade, is about 5 and a half Feet high, full Faced, black Hair, but cut off about one Inch long, is 20 or 22 Years old, had on, when he went away, homespun Trowsers, Shirt, gray Waistcoat, and Felt Hat; took with him a check Shirt and Trowsers, a white Shirt and a Pair of blue Cloth Breeches, and one home spun Waist Coat, he had been whip’d the day before he went off, which may be seen pretty much on his right side, he pretends to be free, and perhaps will get a Pass for that Purpose: Whoever takes up and secures the said Fellow, so that his Master may have him again, shall have THREE POUNDS Reward, and all reasonable Charges paid by JOHANNES BLAUVELDT.
N.B. All Masters of Vessels and others are forbid to carry him away.`,
    annotations: [
      { phrase: "RUN away", category: "critique", note: "^ self-liberated" },
      { phrase: "his Master", category: "critique", note: "^ his enslaver" },
      { phrase: "a Negro Fellow", category: "critique", note: "^ an enslaved young man" },
      { phrase: "as he says,", category: "critique" },
      { phrase: "Adonia", category: "name" },
      { phrase: "but by us Duca", category: "critique", note: "self-naming resistance", noteCategory: "agency" },
      { phrase: "yellow Complexion, being a mixed Breed", category: "critique", note: "livestock / racialized taxonomy" },
      { phrase: "speaks and reads pretty good Low Dutch, and speaks little English", category: "agency", note: "hidden communication & literacy" },
      { phrase: "is a very good Black Smith by Trade, and can make Leather Shoes, and do some thing at the Carpenters Trade", category: "agency", note: "multi-skill autonomy" },
      { phrase: "took with him a check Shirt and Trowsers, a white Shirt and a Pair of blue Cloth Breeches, and one home spun Waist Coat", category: "agency", note: "strategic planning" },
      { phrase: "he had been whip’d the day before he went off, which may be seen pretty much on his right side", category: "critique", note: "brutality used as a tracking marker" },
      { phrase: "he pretends to be free", category: "critique", note: "^ asserts his freedom", noteCategory: "agency" },
      { phrase: "perhaps will get a Pass for that Purpose", category: "agency" },
      { phrase: "Whoever takes up and secures the said Fellow, so that his Master may have him again, shall have THREE POUNDS Reward, and all reasonable Charges paid by JOHANNES BLAUVELDT.\nN.B. All Masters of Vessels and others are forbid to carry him away.", category: "critique", note: "public bounty & surveillance network" },
    ],
  },
  thompson: {
    name: "Edward Thompson",
    pages: ["figures/primary source photos/edward-thompson-primary.png"],
    pageAspectRatio: "768 / 1229",
    imageAspectRatio: "768 / 1229",
    imageLayers: {
      transcript: {
        src: "figures/primary source photos/edward-thompson-transcript.png",
        alt: "Edward Thompson testimony transcript",
      },
      critical: {
        src: "figures/primary source photos/edward-thompson-critical-eye.png",
        alt: "Edward Thompson testimony with Critical Eye annotations",
      },
    },
    transcript: `City of New York — Examination of Edward Thompson, a Black man taken up by Henry Kingsland of Barbados Neck, Bergen County, State of New Jersey, as a runaway slave.

He says he is about 25 years of age — was born in the family of one Freeland [in] New Jersey; lived with Freeland till he was about three years old, then Freeland sold him to Joseph Kingsland, and also this Examinant's mother. Kingsland at the time lived in New York Island, [stayed] here about nine months after buying [him and his] mother, then Kingsland moved over to New Jersey. Examinant continued a slave to him till he was about seventeen years of age. Kingsland then sold him to one Alsop, with whom he lived about a year; Alsop sold him to Henry Kingsland, with whom he lived for about five years, then came away without his master's consent or leave, and has been absent near a year.

Taken the 27th of Oct. 1818.
Certificate given.
— Edward Thompson`,
    annotations: [
      { phrase: "Edward Thompson", category: "name", note: "full name & personhood" },
      { phrase: "taken up", category: "critique", note: "^ apprehended self-liberator" },
      { phrase: "as a runaway slave", category: "critique" },
      { phrase: "He says he is about 25 years of age — was born in the family of one Freeland [in] New Jersey", category: "agency", note: "self-authored counter-biography" },
      { phrase: "then Freeland sold him to Joseph Kingsland, and also this Examinant's mother", category: "agency", note: "maternal lineage" },
      { phrase: "Kingsland at the time lived in New York Island, [stayed] here about nine months after buying [him and his] mother, then Kingsland moved over to New Jersey", category: "agency", note: "legal geography & strategic memory" },
      { phrase: "Examinant", category: "critique", note: "clerk's wording", occurrence: 1 },
      { phrase: "continued a slave to him till he was about seventeen years of age. Kingsland then sold him to one Alsop, with whom he lived about a year; Alsop sold him to Henry Kingsland, with whom he lived for about five years", category: "agency", note: "documenting survival across borders" },
      { phrase: "then came away", category: "agency" },
      { phrase: "without his master's consent or leave", category: "critique" },
      { phrase: "and has been absent near a year", category: "agency", note: "sustained self-liberation" },
    ],
  },
  king: {
    name: "William King",
    pages: ["figures/primary source photos/william-king-primary.png"],
    pageAspectRatio: "768 / 1673",
    imageAspectRatio: "768 / 1348",
    imageLayers: {
      transcript: {
        src: "figures/primary source photos/william-king-transcript.png",
        alt: "William King testimony transcript",
      },
      critical: {
        src: "figures/primary source photos/william-king-critical-eye.png",
        alt: "William King testimony with Critical Eye annotations",
      },
    },
    transcript: `[Page 1]
Benjamin Zabriskie of Saddle River, State of New Jersey — taken up as a runaway slave: James, a Black man, who now calls himself William King (absent since about May 1820). Exhibited a Bill of Sale of Benjamin Romaine dated April 1815.

City of New York: Benjamin Zabriskie above named, being duly sworn, says that James, the Black man now here present, is his slave for life; that about May last a year ago he ran away from deponent in New Jersey at Saddle River, wherefore deponent prays process to remove him.
Sworn the 4th July 1821 — Benjamin Zabriskie

Garret [Garrabrant] Van Riper, being duly sworn, says that he is a near neighbour of the above named Benjamin Zabriskie — well knows the Black man now here claimed as a slave of Zabriskie for a long time, and about May last a year ago...

[Page 2]
...said James went off as deponent understands, since which till this day deponent has not seen said James.
Sworn 4th July 1821 — Garret Van Riper
Order of removal granted / Order of removal given.`,
    annotations: [
  { phrase: "who now calls himself", category: "agency" },
  { phrase: "William King", category: "name", note: "reclaimed identity" },
  { phrase: "a Bill of Sale of Benjamin Romaine dated April 1815", category: "critique", note: "human commodification as legal proof" },
  { phrase: "now here present", category: "agency", note: "urban sanctuary & visibility" },
  { phrase: "is his slave for life", category: "critique" },
  { phrase: "about May last a year ago he ran away from deponent in New Jersey at Saddle River", category: "agency", note: "cross-border escape to free soil" },
  { phrase: "prays process to remove him", category: "critique", note: "state-enforced recapture" },
  { phrase: "Sworn the 4th July 1821", category: "agency", note: "irony of Independence Day" },
  { phrase: "near neighbour", category: "critique", note: "localized white surveillance network" },
  { phrase: "well knows the Black man now here claimed", category: "critique" },
  { phrase: "since which till this day deponent has not seen said James", category: "agency", note: "successful evasion" },
  { phrase: "Order of removal granted", category: "critique" },
    ],
  },
};
let activeTestimony = "adonia";
let activeTestimonyLayer = "transcript";
let activeTestimonyPage = 0;

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const character = text[i];
    if (quoted) {
      if (character === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"') {
      quoted = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && text[i + 1] === "\n") i += 1;
      row.push(field);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }
  if (field !== "" || row.length) {
    row.push(field);
    if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  }
  const headers = rows.shift() ?? [];
  return rows.map((cells) => Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? ""])));
}

function cleanMarkdown(source) {
  return source
    .replace(/\r\n/g, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function markdownHeading(source) {
  const match = source.match(/^#{1,3}[ \t]+([^\n]+)$/m);
  return match ? match[1].replace(/[*_`]/g, "").trim() : "";
}

function inlineMarkdown(text, parent) {
  const citationPhrases = footnoteReferences
    .map(({ phrase }) => phrase)
    .sort((left, right) => right.length - left.length)
    .map((phrase) => phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const tokenPattern = new RegExp(`(${[...citationPhrases, "\\*\\*[^*]+\\*\\*", "__[^_]+__", "\\*[^*]+\\*", "_[^_]+_", "\`[^\`]+\`"].join("|")})`, "gi");
  let start = 0;
  for (const match of text.matchAll(tokenPattern)) {
    parent.append(document.createTextNode(text.slice(start, match.index)));
    const token = match[0];
    const footnote = footnoteReferences.find(({ phrase }) => phrase.toLocaleLowerCase() === token.toLocaleLowerCase());
    if (footnote) {
      parent.append(document.createTextNode(token));
      const reference = document.createElement("sup");
      reference.className = "footnote-reference";
      const link = document.createElement("a");
      link.href = `#footnote-${footnote.number}`;
      link.id = `footnote-reference-${footnote.number}`;
      link.textContent = String(footnote.number);
      link.setAttribute("aria-label", `Footnote ${footnote.number}`);
      reference.append(link);
      parent.append(reference);
    } else {
      const element = document.createElement(token.startsWith("`") ? "code" : token.startsWith("**") || token.startsWith("__") ? "strong" : "em");
      element.textContent = token.slice(token.startsWith("**") || token.startsWith("__") ? 2 : 1, token.startsWith("**") || token.startsWith("__") ? -2 : -1);
      parent.append(element);
    }
    start = match.index + token.length;
  }
  parent.append(document.createTextNode(text.slice(start)));
}

function appendFootnotesAndBibliography(container) {
  const footnotesSection = document.createElement("section");
  footnotesSection.className = "essay-section references-section";
  footnotesSection.id = "footnotes";
  const footnotesHeading = document.createElement("h2");
  footnotesHeading.textContent = "Footnotes";
  const footnotes = document.createElement("ol");
  footnotes.className = "reference-list footnote-list";
  articleFootnotes.forEach((text, index) => {
    const number = index + 1;
    const item = document.createElement("li");
    item.id = `footnote-${number}`;
    item.textContent = text;
    const backLink = document.createElement("a");
    backLink.className = "footnote-backlink";
    backLink.href = `#footnote-reference-${number}`;
    backLink.setAttribute("aria-label", `Return to footnote ${number} reference`);
    backLink.textContent = " ↩";
    item.append(backLink);
    footnotes.append(item);
  });
  footnotesSection.append(footnotesHeading, footnotes);

  const bibliographySection = document.createElement("section");
  bibliographySection.className = "essay-section references-section";
  bibliographySection.classList.add("hermeneutics-layer");
  bibliographySection.id = "bibliography";
  const bibliographyHeading = document.createElement("h2");
  bibliographyHeading.textContent = "Bibliography";
  const bibliography = document.createElement("ul");
  bibliography.className = "reference-list bibliography-list";
  articleBibliography.forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    bibliography.append(item);
  });
  bibliographySection.append(bibliographyHeading, bibliography);
  container.append(footnotesSection, bibliographySection);
}

function appendMarkdown(container, source) {
  const blocks = cleanMarkdown(source).split(/\n\s*\n/);
  for (const block of blocks) {
    let paragraphLines = [];
    const flushParagraph = () => {
      if (!paragraphLines.length) return;
      const paragraph = document.createElement("p");
      inlineMarkdown(paragraphLines.join(" "), paragraph);
      container.append(paragraph);
      paragraphLines = [];
    };
    for (const line of block.split("\n")) {
      const heading = line.match(/^(#{1,4})\s+(.+)$/);
      if (!heading) {
        paragraphLines.push(line.trim());
        continue;
      }
      flushParagraph();
      const element = document.createElement(heading[1].length <= 2 ? "h3" : "h4");
      inlineMarkdown(heading[2], element);
      container.append(element);
    }
    flushParagraph();
  }
}

function prepareArticle(notebook) {
  const cells = notebook.cells ?? [];
  const titleCell = cells.find((cell) => cell.metadata?.tags?.includes("title"));
  const title = titleCell ? cleanMarkdown((titleCell.source ?? []).join("")) : "Runaways in New York City";
  document.title = `${title.replace(/^#\s*/, "")} — 1716–1788`;

  const sections = [];
  let current = null;
  const startSection = (source) => {
    const title = markdownHeading(source) || inferredHeading(source, sections.length + 1);
    current = { title, blocks: [] };
    sections.push(current);
  };
  const appendBlock = (block) => {
    if (current) current.blocks.push(block);
  };

  for (const cell of cells) {
    const tags = cell.metadata?.tags ?? [];
    const source = cleanMarkdown((cell.source ?? []).join(""));
    if (cell.cell_type === "markdown") {
      if (!source || tags.includes("title") || tags.includes("abstract") || tags.includes("keywords") || tags.includes("disclaimer")) continue;
      if (/placeholder for examples/i.test(source)) {
        appendBlock({ type: "testimony-viewer" });
        continue;
      }
      if (/placeholder/i.test(source)) continue;
      if (/^#{1,3}\s+Interactive corpus browser\b/im.test(source)) {
        appendBlock({ type: "corpus" });
      } else if (tags.includes("narrative")) {
        startSection(source);
        const narrative = source.replace(/^#{1,3}(?:[ \t]+[^\n]*)?\n?/, "").trim();
        if (narrative) appendBlock({ type: "text", source: narrative });
      } else if (tags.includes("hermeneutics")) {
        appendBlock({ type: "annotation", source });
      } else if (current) {
        appendBlock({ type: "text", source });
      }
      continue;
    }

    if (cell.cell_type !== "code" || !current) continue;
    if (tags.includes("hermeneutics")) {
      appendBlock({ type: "timeline" });
      continue;
    }
    const figureFile = Object.keys(figureCatalog).find((file) => source.includes(file));
    if (figureFile) appendBlock({ type: "figure", file: figureFile });
  }

  ui.content.replaceChildren();
  let figureNumber = 0;
  sections.forEach((section, index) => {
    const id = `chapter-${index + 1}`;

    const articleSection = document.createElement("section");
    articleSection.className = "essay-section";
    if (!section.blocks.length) articleSection.classList.add("is-divider");
    articleSection.id = id;
    articleSection.dataset.chapter = String(index);

    const header = document.createElement("div");
    header.className = "essay-section-heading";
    const number = document.createElement("span");
    number.className = "section-mark";
    number.textContent = String(index + 1).padStart(2, "0");
    const heading = document.createElement("h2");
    heading.textContent = section.title;
    const narrativeOpen = document.createElement("button");
    narrativeOpen.type = "button";
    narrativeOpen.className = "narrative-open";
    narrativeOpen.dataset.returnToNarrative = "";
    narrativeOpen.textContent = "open +";
    narrativeOpen.setAttribute("aria-label", `Open ${section.title} in the narrative layer`);
    header.append(number, heading, narrativeOpen);

    const narrative = document.createElement("div");
    narrative.className = "narrative-copy";
    section.blocks.forEach((block) => {
      if (block.type === "text") {
        const textLayer = document.createElement("div");
        textLayer.className = "article-layer narrative-layer";
        appendMarkdown(textLayer, block.source);
        narrative.append(textLayer);
        if (block.source.toLowerCase().startsWith("content analysis")) {
          const descriptions = document.querySelector("#panel-descriptions");
          if (descriptions) {
            descriptions.classList.add("hermeneutics-layer");
            narrative.append(descriptions);
          }
        }
      } else if (block.type === "annotation") {
        const title = markdownHeading(block.source) || "A note from the text";
        const content = block.source.replace(/^#{1,3}(?:[ \t]+[^\n]*)?\n?/, "").trim();
        const disclosure = createInlineDisclosure(title, "inline-note");
        disclosure.classList.add("hermeneutics-layer");
        const contentElement = document.createElement("div");
        contentElement.className = "inline-note-content";
        appendMarkdown(contentElement, content);
        disclosure.append(contentElement);
        narrative.append(disclosure);
      } else if (block.type === "corpus" || block.type === "timeline" || block.type === "descriptions") {
        const panel = document.querySelector(`#panel-${block.type}`);
        if (panel) {
          panel.classList.add("hermeneutics-layer");
          narrative.append(panel);
        }
      } else if (block.type === "figure") {
        const figure = createFigureDisclosure(block.file, ++figureNumber);
        figure.classList.add("hermeneutics-layer");
        narrative.append(figure);
      } else if (block.type === "testimony-viewer") {
        const testimony = createTestimonyViewer();
        testimony.classList.add("hermeneutics-layer");
        narrative.append(testimony);
      }
    });
    const grid = document.createElement("div");
    grid.className = "chapter-grid";
    grid.append(narrative);
    articleSection.append(header, grid);

    ui.content.append(articleSection);
  });
  appendFootnotesAndBibliography(ui.content);
}

function createInlineDisclosure(title, className) {
  const details = document.createElement("details");
  details.className = `inline-insert ${className}`;
  const summary = document.createElement("summary");
  summary.innerHTML = `<span class="insert-arrow" aria-hidden="true">→</span><span class="insert-title">${escapeHtml(title)}</span><span class="insert-action" aria-hidden="true">open +</span>`;
  const action = summary.querySelector(".insert-action");
  details.addEventListener("toggle", () => { action.textContent = details.open ? "close −" : "open +"; });
  details.append(summary);
  return details;
}

function createFigureDisclosure(file, number) {
  const [title, caption] = figureCatalog[file];
  const details = createInlineDisclosure(`${String(number).padStart(2, "0")} · ${title}`, "inline-figure");
  const figure = document.createElement("figure");
  figure.className = "archive-figure";
  const imageSet = figureImageSets[file] ?? [[file, caption]];
  const imageContainer = document.createElement("div");
  if (imageSet.length > 1) imageContainer.className = "archive-figure-grid";
  imageSet.forEach(([imageFile, alt]) => {
    const image = document.createElement("img");
    image.src = `figures/${imageFile}`;
    image.alt = alt;
    image.loading = "lazy";
    imageContainer.append(image);
  });
  const figcaption = document.createElement("figcaption");
  figcaption.textContent = caption;
  figure.append(imageContainer, figcaption);
  details.append(figure);
  return details;
}

function createTestimonyViewer() {
  const disclosure = createInlineDisclosure("Primary sources · Adonia, Edward Thompson, William King", "critical-eye-viewer");
  const viewer = document.createElement("div");
  viewer.className = "testimony-viewer";

  const testimonyTabs = document.createElement("div");
  testimonyTabs.className = "testimony-tabs";
  testimonyTabs.setAttribute("role", "group");
  testimonyTabs.setAttribute("aria-label", "Choose primary source");
  Object.entries(testimonyDocuments).forEach(([id, testimony]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "testimony-tab";
    button.dataset.testimony = id;
    button.textContent = testimony.name;
    button.setAttribute("aria-pressed", String(id === activeTestimony));
    button.addEventListener("click", () => {
      activeTestimony = id;
      if (id === "adonia") activeTestimonyLayer = "transcript";
      activeTestimonyPage = 0;
      renderTestimonyViewer();
    });
    testimonyTabs.append(button);
  });

  const layerTabs = document.createElement("div");
  layerTabs.className = "testimony-layer-tabs";
  layerTabs.setAttribute("role", "group");
  layerTabs.setAttribute("aria-label", "Choose source layer");
  const pageControls = document.createElement("div");
  pageControls.className = "testimony-page-tabs";
  const stage = document.createElement("div");
  stage.className = "testimony-stage";
  viewer.append(testimonyTabs, layerTabs, pageControls, stage);
  disclosure.append(viewer);

  function renderTestimonyViewer() {
    const testimony = testimonyDocuments[activeTestimony];
    testimonyTabs.querySelectorAll(".testimony-tab").forEach((button) => {
      const selected = button.dataset.testimony === activeTestimony;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("is-selected", selected);
    });
    pageControls.replaceChildren();
    layerTabs.replaceChildren();
    const layers = activeTestimony === "adonia"
      ? [["transcript", "Transcript"], ["critical", "Critical eye"]]
      : [["photo", "Original"], ["transcript", "Transcript"], ["critical", "Critical eye"]];
    layerTabs.classList.toggle("is-adonia", activeTestimony === "adonia");
    layers.forEach(([id, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "testimony-layer-tab";
      button.dataset.layer = id;
      button.textContent = label;
      const selected = id === activeTestimonyLayer;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("is-selected", selected);
      button.addEventListener("click", () => {
        activeTestimonyLayer = id;
        renderTestimonyViewer();
      });
      layerTabs.append(button);
    });

    if (activeTestimony === "adonia") {
      const composition = document.createElement("div");
      composition.className = "testimony-composite";
      const isCritical = activeTestimonyLayer === "critical";
      const documentImage = document.createElement("img");
      documentImage.className = "testimony-composite-base";
      documentImage.src = encodeURI(isCritical ? testimony.criticalEyeImage : testimony.transcriptImage);
      documentImage.alt = isCritical
        ? "Adonia advertisement annotated with the Critical Eye layer"
        : "Adonia advertisement transcript, Tappan, September 26, 1762";
      composition.append(documentImage);
      stage.replaceChildren(composition);
      return;
    }

    if (activeTestimonyLayer === "photo" && testimony.pages.length > 1) {
      testimony.pages.forEach((_, index) => {
        const pageButton = document.createElement("button");
        pageButton.type = "button";
        pageButton.className = "testimony-page-tab";
        pageButton.textContent = `Page ${index + 1}`;
        pageButton.setAttribute("aria-pressed", String(index === activeTestimonyPage));
        pageButton.classList.toggle("is-selected", index === activeTestimonyPage);
        pageButton.addEventListener("click", () => {
          activeTestimonyPage = index;
          renderTestimonyViewer();
        });
        pageControls.append(pageButton);
      });
    }

    if (activeTestimonyLayer === "photo" && testimony.pages.length) {
      const scan = document.createElement("img");
      scan.className = "testimony-scan";
      scan.src = encodeURI(testimony.pages[activeTestimonyPage]);
      scan.alt = `${testimony.name} testimony, page ${activeTestimonyPage + 1}`;
      scan.loading = "lazy";
      stage.replaceChildren(scan);
    } else if (testimony.imageLayers?.[activeTestimonyLayer]) {
      const layerImage = testimony.imageLayers[activeTestimonyLayer];
      const frame = document.createElement("div");
      frame.className = "testimony-image-frame";
      frame.style.aspectRatio = testimony.imageAspectRatio;
      const image = document.createElement("img");
      image.className = "testimony-layer-image";
      image.src = encodeURI(layerImage.src);
      image.alt = layerImage.alt;
      image.loading = "lazy";
      frame.append(image);
      stage.replaceChildren(frame);
    } else if (activeTestimonyLayer === "photo") {
      const facsimile = renderTestimonyText(testimony, false);
      facsimile.classList.add("testimony-facsimile");
      stage.replaceChildren(facsimile);
    } else {
      stage.replaceChildren(renderTestimonyText(testimony, activeTestimonyLayer === "critical"));
    }
  }

  renderTestimonyViewer();
  return disclosure;
}

function renderTestimonyText(testimony, critical) {
  const container = document.createElement("div");
  container.className = critical ? "testimony-transcript testimony-critical" : "testimony-transcript";
  if (testimony.pageAspectRatio) container.style.aspectRatio = testimony.pageAspectRatio;
  const phraseOccurrences = new Map();
  testimony.transcript.split(/\n\n+/).forEach((paragraph) => {
    const element = document.createElement("p");
    if (critical) {
      const paragraphAnnotations = testimony.annotations
        .map((annotation) => {
          const previousOccurrences = phraseOccurrences.get(annotation.phrase) ?? 0;
          const occurrence = (annotation.occurrence ?? 0) - previousOccurrences;
          return occurrence < 0 ? null : { ...annotation, occurrence };
        })
        .filter(Boolean);
      appendMarkedText(element, paragraph, paragraphAnnotations);
      testimony.annotations.forEach((annotation) => {
        const occurrences = paragraph.split(annotation.phrase).length - 1;
        phraseOccurrences.set(
          annotation.phrase,
          (phraseOccurrences.get(annotation.phrase) ?? 0) + occurrences,
        );
      });
    } else {
      element.textContent = paragraph;
    }
    container.append(element);
  });
  return container;
}

function appendMarkedText(container, text, annotations) {
  const matches = annotations
    .map((annotation) => {
      let start = -1;
      let searchFrom = 0;
      for (let occurrence = 0; occurrence <= (annotation.occurrence ?? 0); occurrence += 1) {
        start = text.indexOf(annotation.phrase, searchFrom);
        if (start < 0) break;
        searchFrom = start + annotation.phrase.length;
      }
      return start < 0 ? null : { ...annotation, start, end: start + annotation.phrase.length };
    })
    .filter(Boolean)
    .sort((left, right) => left.start - right.start);
  let cursor = 0;
  matches.forEach((match) => {
    if (match.start < cursor) return;
    container.append(document.createTextNode(text.slice(cursor, match.start)));
    const marked = document.createElement("span");
    marked.className = `critical-phrase critical-${match.category}`;
    marked.textContent = match.phrase;
    container.append(marked);
    if (match.note) {
      const note = document.createElement("span");
      note.className = `critical-note critical-note-${match.noteCategory ?? match.category}`;
      note.textContent = match.note;
      container.append(document.createTextNode(" "));
      container.append(note);
    }
    cursor = match.end;
  });
  container.append(document.createTextNode(text.slice(cursor)));
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function revealCorpus() {
  const corpus = document.querySelector("#panel-corpus");
  corpus.open = true;
  corpus.scrollIntoView({ behavior: "smooth", block: "center" });
}

function inferredHeading(source, chapterNumber) {
  const text = source.replace(/^#{1,4}(?:[ \t]+[^\n]*)?\n?/, "").trim().toLowerCase();
  if (text.startsWith("temporal analysis")) return "Temporal patterns";
  if (text.startsWith("content analysis")) return "Reading the descriptions";
  if (text.startsWith("furthermore, the relationship")) return "Self-naming as resistance";
  if (text.startsWith("according to gregory mann")) return "Names and social mobility";
  if (text.startsWith("adonia’s multifaceted") || text.startsWith("adonia's multifaceted")) return "Skill, trade, and autonomy";
  return `Chapter ${chapterNumber}`;
}

function formatRecordDate(value) {
  const date = parseDate(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function parseDate(value) {
  const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return new Date(value);
  return new Date(Date.UTC(Number(match[3]), Number(match[1]) - 1, Number(match[2])));
}

function setupFilters() {
  const years = [...new Set(records.map((record) => parseDate(record["Date (mm/dd/yyyy)"]).getUTCFullYear()).filter(Number.isFinite))].sort((a, b) => a - b);
  const papers = [...new Set(records.map((record) => record["Newspaper Name"]).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  years.forEach((year) => ui.year.add(new Option(String(year), String(year))));
  papers.forEach((paper) => ui.paper.add(new Option(paper, paper)));
  [ui.search, ui.year, ui.paper].forEach((control) => control.addEventListener(control === ui.search ? "input" : "change", () => {
    currentPage = 0;
    renderRecords();
  }));
  document.querySelector("#previous-page").addEventListener("click", () => { currentPage = Math.max(0, currentPage - 1); renderRecords(); });
  document.querySelector("#next-page").addEventListener("click", () => { currentPage += 1; renderRecords(); });
  document.querySelectorAll("[data-corpus-order]").forEach((button) => {
    button.addEventListener("click", () => setCorpusOrder(button.dataset.corpusOrder));
  });
  setCorpusOrder("chronological");
}

function setCorpusOrder(order) {
  if (order === "shuffle") {
    orderedRecords = [...records];
    for (let index = orderedRecords.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [orderedRecords[index], orderedRecords[swapIndex]] = [orderedRecords[swapIndex], orderedRecords[index]];
    }
  } else {
    orderedRecords = records
      .map((record, index) => ({ record, index, timestamp: parseDate(record["Date (mm/dd/yyyy)"]).getTime() }))
      .sort((left, right) => {
        const leftDate = Number.isNaN(left.timestamp) ? Number.POSITIVE_INFINITY : left.timestamp;
        const rightDate = Number.isNaN(right.timestamp) ? Number.POSITIVE_INFINITY : right.timestamp;
        return leftDate - rightDate || left.index - right.index;
      })
      .map(({ record }) => record);
  }
  currentPage = 0;
  document.querySelectorAll("[data-corpus-order]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.corpusOrder === order));
  });
  renderRecords();
}

function renderRecords() {
  const query = ui.search.value.trim().toLocaleLowerCase();
  const year = ui.year.value;
  const paper = ui.paper.value;
  visibleRecords = orderedRecords.filter((record) => {
    const recordYear = String(parseDate(record["Date (mm/dd/yyyy)"]).getUTCFullYear());
    const searchable = Object.values(record).join(" ").toLocaleLowerCase();
    return (!query || searchable.includes(query)) && (!year || recordYear === year) && (!paper || record["Newspaper Name"] === paper);
  });
  const totalPages = Math.max(1, Math.ceil(visibleRecords.length / PAGE_SIZE));
  currentPage = Math.min(currentPage, totalPages - 1);
  const start = currentPage * PAGE_SIZE;
  document.querySelector("#result-count").textContent = `${visibleRecords.length.toLocaleString()} ${visibleRecords.length === 1 ? "notice" : "notices"}`;
  document.querySelector("#page-status").textContent = `Page ${currentPage + 1} of ${totalPages}`;
  document.querySelector("#previous-page").disabled = currentPage === 0;
  document.querySelector("#next-page").disabled = currentPage >= totalPages - 1;
  ui.results.replaceChildren();
  if (!visibleRecords.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No notices match those filters. Try another name, newspaper, or year.";
    ui.results.append(empty);
    return;
  }
  visibleRecords.slice(start, start + PAGE_SIZE).forEach((record) => {
    const card = document.createElement("article");
    card.className = "notice-card";
    const meta = document.createElement("div");
    meta.className = "notice-meta";
    [formatRecordDate(record["Date (mm/dd/yyyy)"]), record["Newspaper Name"]].forEach((value) => {
      const span = document.createElement("span");
      span.textContent = value || "Publication not recorded";
      meta.append(span);
    });
    const title = document.createElement("h4");
    title.className = "notice-name";
    title.textContent = record["Given Name"] ? `Notice for ${record["Given Name"]}` : "Unnamed in the transcription";
    const content = document.createElement("p");
    content.className = "notice-text";
    content.textContent = record.Content || "No advertisement text is available for this row.";
    const details = document.createElement("div");
    details.className = "notice-details";
    const fields = ["Language", "Skills", "Clothing", "Escape Destination/Vessel"];
    details.textContent = fields.filter((field) => record[field]).map((field) => `${field}: ${record[field]}`).join(" · ") || "No additional structured details recorded";
    card.append(meta, title, content, details);
    ui.results.append(card);
  });
}

function chartSvg(width, height, contents, label) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label);
  svg.innerHTML = contents;
  return svg;
}

function renderTimeline() {
  const wrap = document.querySelector("#timeline-chart");
  const dates = records.map((record) => parseDate(record["Date (mm/dd/yyyy)"])).filter((date) => !Number.isNaN(date.getTime()));
  const counts = new Map();
  dates.forEach((date) => {
    const key = activePeriod === "year" ? date.getUTCFullYear() : date.getUTCMonth();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  const width = 760;
  const height = 270;
  const left = 43;
  const top = 16;
  const chartWidth = width - left - 12;
  const chartHeight = height - top - 37;
  let values;
  let labels;
  if (activePeriod === "year") {
    const first = Math.min(...counts.keys());
    const last = Math.max(...counts.keys());
    values = Array.from({ length: last - first + 1 }, (_, index) => counts.get(first + index) ?? 0);
    labels = [String(first), String(Math.round((first + last) / 2)), String(last)];
  } else {
    values = Array.from({ length: 12 }, (_, month) => counts.get(month) ?? 0);
    labels = ["Jan", "Mar", "May", "Jul", "Sep", "Nov"];
  }
  const max = Math.max(...values, 1);
  const firstYear = activePeriod === "year" ? Math.min(...counts.keys()) : null;
  const lastYear = activePeriod === "year" ? Math.max(...counts.keys()) : null;
  const points = values.map((value, index) => {
    const x = left + index / Math.max(values.length - 1, 1) * chartWidth;
    const y = top + chartHeight - (value / max) * chartHeight;
    return { x, y, value, label: activePeriod === "year" ? String(firstYear + index) : new Date(2000, index).toLocaleString("en", { month: "long" }) };
  });
  const grid = [0, .5, 1].map((fraction) => {
    const y = top + chartHeight * fraction;
    const value = Math.round(max * (1 - fraction));
    return `<line x1="${left}" y1="${y}" x2="${width - 10}" y2="${y}" stroke="#d7d6d0"/><text x="${left - 9}" y="${y + 3}" text-anchor="end">${value}</text>`;
  }).join("");
  const path = points.map((point, index) => `${index ? "L" : "M"}${point.x},${point.y}`).join(" ");
  const dots = activePeriod === "year"
    ? points.map((point) => `<circle class="timeline-point" data-year="${point.label}" cx="${point.x}" cy="${point.y}" r="3.2" fill="#4a4a46" tabindex="0" role="button" aria-label="${point.label}: ${point.value} notices"><title>${point.label}: ${point.value} notices</title></circle>`).join("")
    : points.map((point) => `<circle cx="${point.x}" cy="${point.y}" r="2.8" fill="#4a4a46"><title>${point.label}: ${point.value} notices</title></circle>`).join("");
  const axis = labels.map((label, index) => {
    const x = left + index / Math.max(labels.length - 1, 1) * chartWidth;
    return `<text x="${x}" y="${height - 7}" text-anchor="middle">${label}</text>`;
  }).join("");

  let eventLayers = "";
  if (activePeriod === "year") {
    const yearX = (year) => left + (year - firstYear) / Math.max(lastYear - firstYear, 1) * chartWidth;
    const spikeBands = timelineSpikes.map((spike) => {
      const match = /^(\d{4})-(\d{4})$/.exec(spike.years);
      if (!match) return "";
      const start = Number(match[1]);
      const end = Number(match[2]);
      if (end < firstYear || start > lastYear) return "";
      const x1 = yearX(Math.max(start, firstYear));
      const x2 = yearX(Math.min(end, lastYear));
      return `<rect x="${x1}" y="${top}" width="${Math.max(x2 - x1, 2)}" height="${chartHeight}" fill="#c99a62" fill-opacity=".13"><title>${spike.label}: ${spike.years}</title></rect>
        <text x="${(x1 + x2) / 2}" y="${top + 11}" text-anchor="middle" font-size="8">${spike.label}</text>`;
    }).join("");

    const markers = timelineEvents.map((event, index) => {
      const year = event.start_date?.year;
      if (!Number.isFinite(year) || year < firstYear || year > lastYear) return "";
      const endYear = event.end_date?.year;
      const x = yearX(year);
      const y = top + chartHeight - 6;
      const range = endYear && endYear > year
        ? `<line x1="${yearX(year)}" y1="${y - 9}" x2="${yearX(Math.min(endYear, lastYear))}" y2="${y - 9}" stroke="#a66d3d" stroke-width="2"/>`
        : "";
      return `${range}<g class="timeline-event" data-event-index="${index}" tabindex="0" role="button" aria-label="${event.text.headline}">
        <line x1="${x}" y1="${y - 16}" x2="${x}" y2="${y - 1}" stroke="#a66d3d" stroke-width="1"/>
        <circle cx="${x}" cy="${y - 18}" r="5" fill="#fff9ed" stroke="#a66d3d" stroke-width="1.5"/>
        <title>${event.display_date}: ${event.text.headline}</title>
      </g>`;
    }).join("");
    eventLayers = `${spikeBands}${markers}`;
  }

  wrap.replaceChildren(chartSvg(width, height, `${grid}${eventLayers}<path d="${path}" fill="none" stroke="#74736e" stroke-width="2.5"/>${dots}${axis}`, `${activePeriod === "year" ? "Annual" : "Monthly"} notice counts. Select points or event markers for details.`));
  document.querySelector("#timeline-caption").textContent = activePeriod === "year"
    ? `Annual publication counts, ${Math.min(...counts.keys())}–${Math.max(...counts.keys())}. Each point represents notices present in the digitized corpus.`
    : "Monthly publication counts across all years represented in the digitized corpus.";
}

function renderDescriptions() {
  const fields = [
    ["Given Name", "Names recorded"],
    ["Language", "Language"],
    ["Clothing", "Clothing"],
    ["Skills", "Skills or trade"],
    ["Physical Marks/Scars", "Marks / scars"],
    ["Escape Destination/Vessel", "Destination / vessel"],
  ];
  const width = 760;
  const rowHeight = 37;
  const height = fields.length * rowHeight + 20;
  const left = 165;
  const chartWidth = width - left - 80;
  const rows = fields.map(([field, label], index) => {
    const count = records.filter((record) => record[field]?.trim()).length;
    const y = 17 + index * rowHeight;
    const barWidth = chartWidth * count / records.length;
    return `<text x="${left - 12}" y="${y + 15}" text-anchor="end">${label}</text><rect x="${left}" y="${y}" width="${chartWidth}" height="18" rx="0" fill="#e1e0da"/><rect x="${left}" y="${y}" width="${barWidth}" height="18" rx="0" fill="${index % 2 ? "#aaa9a1" : "#74736e"}"/><text x="${left + chartWidth + 9}" y="${y + 14}">${count}</text>`;
  }).join("");
  document.querySelector("#description-chart").replaceChildren(chartSvg(width, height, rows, "Completeness of selected details in the 668-notice dataset"));
}

function wireInteractions() {
  setupReadingLayerControls();
  document.querySelectorAll(".paper-drawer").forEach((panel) => {
    const action = panel.querySelector(".drawer-action");
    const updateAction = () => { action.textContent = panel.open ? "close −" : "open +"; };
    panel.addEventListener("toggle", updateAction);
    updateAction();
  });
  document.querySelectorAll("[data-period]").forEach((button) => button.addEventListener("click", () => {
    activePeriod = button.dataset.period;
    document.querySelectorAll("[data-period]").forEach((item) => item.classList.toggle("is-selected", item === button));
    renderTimeline();
  }));
  document.querySelector("#timeline-chart").addEventListener("click", handleTimelineSelection);
  document.querySelector("#timeline-chart").addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      const target = event.target.closest(".timeline-point, .timeline-event");
      if (target) {
        event.preventDefault();
        handleTimelineSelection({ target });
      }
    }
  });
}

function getReadingAnchor() {
  const sections = [...ui.content.querySelectorAll(".essay-section")];
  const anchorLine = window.innerHeight * 0.4;
  const section = sections.find((item) => {
    const bounds = item.getBoundingClientRect();
    return bounds.top <= anchorLine && bounds.bottom > anchorLine;
  }) || sections[0];
  const element = section?.querySelector(".essay-section-heading") || section;
  return element ? { element, top: element.getBoundingClientRect().top } : null;
}

function setReadingLayer(layer) {
  if (document.body.dataset.readingLayer === layer) return;
  const anchor = getReadingAnchor();
  document.body.dataset.readingLayer = layer;
  document.querySelectorAll("[data-layer-mode]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.layerMode === layer));
  });
  document.querySelectorAll(".inline-note, .inline-figure, .paper-drawer, .critical-eye-viewer").forEach((disclosure) => {
    disclosure.open = layer === "hermeneutics";
  });
  if (!anchor) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const restoredTop = anchor.element.getBoundingClientRect().top;
    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, Math.max(0, window.scrollY + restoredTop - anchor.top));
    root.style.scrollBehavior = previousBehavior;
  }));
}

function setupReadingLayerControls() {
  document.querySelectorAll("[data-layer-mode]").forEach((button) => {
    button.addEventListener("click", () => setReadingLayer(button.dataset.layerMode));
  });
  document.querySelectorAll("[data-return-to-narrative]").forEach((button) => {
    button.addEventListener("click", () => setReadingLayer("narrative"));
  });
  ui.content.addEventListener("click", (event) => {
    const summary = event.target.closest("details.hermeneutics-layer > summary");
    if (!summary || document.body.dataset.readingLayer === "hermeneutics") return;
    const disclosure = summary.parentElement;
    if (!(disclosure instanceof HTMLDetailsElement) || disclosure.open) return;
    event.preventDefault();
    setReadingLayer("hermeneutics");
    disclosure.open = true;
  }, true);
}

function setupTimelineEvents(data) {
  timelineEvents = Array.isArray(data.events) ? data.events : [];
  timelineSpikes = data.corpus_metadata?.primary_spikes || [];
}

function handleTimelineSelection(event) {
  const point = event.target.closest(".timeline-point");
  if (point) {
    const year = point.dataset.year;
    ui.year.value = year;
    currentPage = 0;
    renderRecords();
    const count = records.filter((record) => String(parseDate(record["Date (mm/dd/yyyy)"]).getUTCFullYear()) === year).length;
    const detail = document.querySelector("#timeline-detail");
    detail.replaceChildren();
    const title = document.createElement("strong");
    title.textContent = `${year}: ${count} ${count === 1 ? "notice" : "notices"}`;
    const copy = document.createElement("span");
    copy.textContent = "The corpus search is filtered to this publication year.";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "timeline-detail-button";
    button.textContent = "Open searchable notices";
    button.addEventListener("click", revealCorpus);
    detail.append(title, copy, button);
    return;
  }

  const marker = event.target.closest(".timeline-event");
  if (!marker) return;
  const item = timelineEvents[Number(marker.dataset.eventIndex)];
  if (!item) return;
  const detail = document.querySelector("#timeline-detail");
  detail.replaceChildren();
  const title = document.createElement("strong");
  title.textContent = `${item.display_date}: ${item.text.headline}`;
  const copy = document.createElement("span");
  copy.textContent = item.text.text;
  detail.append(title, copy);
}

async function loadSite() {
  try {
    const [notebookResponse, dataResponse, timelineResponse] = await Promise.all([fetch(NOTEBOOK_URL), fetch(DATA_URL), fetch(TIMELINE_URL)]);
    if (!notebookResponse.ok) throw new Error(`Could not load article.ipynb (${notebookResponse.status}).`);
    if (!dataResponse.ok) throw new Error(`Could not load the structured corpus (${dataResponse.status}).`);
    if (!timelineResponse.ok) throw new Error(`Could not load the tagged historical timeline (${timelineResponse.status}).`);
    const [notebook, csvText, timelineData] = await Promise.all([notebookResponse.json(), dataResponse.text(), timelineResponse.json()]);
    records = parseCsv(csvText);
    if (!records.length) throw new Error("The structured corpus loaded, but it contains no data rows.");
    setupTimelineEvents(timelineData);
    document.querySelector(".drawer-subtitle").textContent = `${records.length.toLocaleString()} notices · 1716–1788`;
    prepareArticle(notebook);
    setupFilters();
    renderTimeline();
    renderDescriptions();
    wireInteractions();
  } catch (error) {
    const message = document.createElement("div");
    message.className = "error-state";
    message.setAttribute("role", "alert");
    message.textContent = `${error.message} Start a local web server from the project directory (see README) and reload this page.`;
    ui.content.replaceChildren(message);
    console.error("Unable to initialize the article site:", error);
  }
}

loadSite();
