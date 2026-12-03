"use client";

import { useState } from "react";
import pubs from "../../data/publications.json";
import outcomes from "../../data/outcomes.json";
import members from "../../data/members.json";
import Card from "../../components/Card";

function normalizeName(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function normalizeAuthorList(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    return value
      .split(/;|,/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

const piNames = new Set(["sungbeomcho", "sbeomcho", "sbcho"]);
const highlightNames = new Set([
  ...piNames,
  "hyeonwookim",
  ...members.filter((member) => member.category !== "Staff" && member.category !== "Alumni").map((member) => normalizeName(member.name).replaceAll(" ", ""))
]);

function renderAuthors(authors, keyPrefix, firstAuthors = [], correspondingAuthors = [], highlightedAuthors = []) {
  if (!authors) {
    return null;
  }
  const firstList = normalizeAuthorList(firstAuthors);
  const corrList = normalizeAuthorList(correspondingAuthors);
  const firstSet = new Set(firstList.map(normalizeName));
  const corrSet = new Set(corrList.map(normalizeName));
  const highlightedSet = new Set(highlightedAuthors.map((name) => normalizeName(name).replaceAll(" ", "")));
  const names = authors.split(",").map((name) => name.trim()).filter(Boolean);

  return names.map((name, index) => {
    const norm = normalizeName(name);
    const isFirst = firstSet.has(norm);
    const isCorr = corrSet.has(norm);
    const markers = `${isFirst ? "\u2020" : ""}${isCorr ? "*" : ""}`;
    const compactName = norm.replaceAll(" ", "");
    const isHighlight = highlightNames.has(compactName) || highlightedSet.has(compactName);

    return (
      <span key={`${keyPrefix}-${index}`}>
        {index > 0 ? ", " : ""}
        {isHighlight ? (
          <strong className={`authorHighlight${piNames.has(compactName) ? " authorHighlightPi" : ""}`}>{name}</strong>
        ) : (
          <span>{name}</span>
        )}
        {markers ? <span className="authorMarker">{markers}</span> : null}
      </span>
    );
  });
}

const publicationYearGroups = outcomes.publicationYearGroups;

function matchesPublicationYearGroup(year, group) {
  if (typeof group.year === "number") {
    return year === group.year;
  }
  if (typeof group.minYear === "number" && year < group.minYear) {
    return false;
  }
  if (typeof group.maxYear === "number" && year > group.maxYear) {
    return false;
  }
  return true;
}

function getPublicationGroupKey(year) {
  const group = publicationYearGroups.find((item) => matchesPublicationYearGroup(year, item));
  return group?.key || publicationYearGroups[publicationYearGroups.length - 1]?.key || "other";
}

export default function OutcomesPage() {
  const selected = pubs.selected;
  const [activeFilter, setActiveFilter] = useState("overall");

  const totalCount = selected.length;
  const entries = selected.map((pub, index) => {
    return {
      ...pub,
      groupKey: getPublicationGroupKey(pub.year),
      globalIndex: totalCount - index
    };
  });

  const groupOrder = publicationYearGroups;

  const filterOptions = [
    { key: "overall", label: "Overall" },
    ...groupOrder
  ];

  return (
    <div>
      {/* <section className="section outcomesListSection">
        <h2>Recent Selected Publications</h2>
        <div className="grid publicationGrid">
          {selected.map((p, idx) => {
            const url = p.url || `${scholarSearchBase}${encodeURIComponent(p.title)}`;

            return (
              <Card
                key={`${p.year}-${idx}`}
                title={
                  <span className="publicationTitleLine">
                    <span className="publicationIndex">{idx + 1}.</span>
                    <a className="publicationTitleLink" href={url} target="_blank" rel="noreferrer">
                      {p.title}
                    </a>
                  </span>
                }
              >
                <div className="publicationAuthors">
                  {renderAuthors(p.authors, `${p.year}-${idx}`, p.first_authors, p.corresponding_authors)}
                </div>
                <div className="publicationVenue">{p.venue}</div>
              </Card>
            );
          })}
        </div>
      </section> */}

      <section className="section outcomesListSection">
        <h2>Research Tools</h2>
        <div className="grid publicationGrid">
          {outcomes.tools.map((tool) => (
            <Card
              key={tool.title}
              title={
                <span className="publicationTitleLine">
                  <a
                    className="publicationTitleLink"
                    href={tool.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {tool.title}
                  </a>
                </span>
              }
            >
              <div className="publicationAuthors">{tool.description}</div>
            </Card>
          ))}
        </div>
      </section>

      <section className="section outcomesListSection">
        <div className="publicationHeadingRow">
          <h2>Publications</h2>
          <a
            className="publicationScholarLink"
            href={pubs.google_scholar_url}
            target="_blank"
            rel="noreferrer"
            aria-label="Open Google Scholar"
            title="Open Google Scholar"
          >
            <span className="scholarBadge" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
                <path d="M12 4.6 3.2 8.7 12 12.8 20.8 8.7 12 4.6z" />
                <path d="M6.1 12.1v3.4c0 1.2 2.7 2.2 5.9 2.2s5.9-1 5.9-2.2v-3.4l-5.9 2.9-5.9-2.9z" />
              </svg>
            </span>
          </a>
        </div>
        <p className="publicationLegend"><strong>Bold</strong>: lab members; †: (co-)first authors; *: (co-)corresponding authors.</p>
        <div className="publicationFilter">
          {filterOptions.map((option) => (
            <button
              key={option.key}
              type="button"
              className={`publicationFilterButton${activeFilter === option.key ? " isActive" : ""}`}
              onClick={() => setActiveFilter(option.key)}
            >
              {option.label}
            </button>
          ))}
        </div>
        {groupOrder.map(({ key, label }) => {
          const items = entries.filter((entry) => entry.groupKey === key);
          if (!items.length) return null;
          if (activeFilter !== "overall" && activeFilter !== key) return null;

          return (
            <div className="publicationYearBlock" key={key}>
              <h3 className="publicationYear">{label}</h3>
              <div className="grid publicationGrid">
                {items.map((p) => {
                  const url = p.url;

                  return (
                    <Card
                      key={`${p.year}-${p.globalIndex}`}
                      title={
                        <span className="publicationTitleLine">
                          <span className="publicationIndex">{p.globalIndex}.</span>
                          {url ? (
                            <a className="publicationTitleLink" href={url} target="_blank" rel="noreferrer">
                              {p.title}
                            </a>
                          ) : (
                            <span>{p.title}</span>
                          )}
                        </span>
                      }
                    >
                      <div className="publicationAuthors">
                        {renderAuthors(p.authors, `${p.year}-${p.globalIndex}`, p.first_authors, p.corresponding_authors, p.highlighted_authors)}
                      </div>
                      <div className="publicationVenue">{p.venue}</div>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
