# Gävlebocken Test Results: Accessibility Report

**Date:** 3 December 2026  
**Target:** https://qe-at-cgi-fi.github.io/xmas-qe-lendar/  
**Location:** Door 1, "The test report" table  
**Tool:** Playwright CLI 0.1.25  
**Status:** Improvement proposed; the live site has not been changed.

## Finding

The table gives one result per year using sequences of emoji. A screen reader was reported to announce the symbols only as "emoji", making the results difficult to understand. The visible legend explains the symbols, but it does not provide a readable year and result for each entry in the table.

The rendered HTML contains ordinary text cells such as `<td>🔥✅✅🔥</td>`, with no alternative text for the individual outcomes. Playwright's accessibility snapshot likewise exposed the emoji sequence for the result cell. This confirms the markup problem, but is not a recording of screen-reader speech.

**Impact:** Screen-reader users may not be able to identify or distinguish the annual outcomes, or associate them with the correct years. This affects access to the main information in the table.

## Reproduce

1. Open the target site, select English, and open door 1.
2. Navigate to the "The test report" table using a screen reader.
3. Read the results cells and compare the announced content with the legend immediately below the table.

**Expected:** Each year and its result are understandable when the corresponding row is read.  
**Reported actual:** The emoji are announced as "emoji" rather than meaningful test outcomes. Exact speech may vary by screen reader and configuration.

## WCAG Recommendations

- [1.1.1 Non-text Content (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html): Provide an equivalent text description of the information conveyed by the outcome symbols. W3C's [H86 technique](https://www.w3.org/WAI/WCAG22/Techniques/html/H86) specifically addresses text alternatives for emoji. Apply the year-by-year text in the proposed fix and hide the emoji from assistive technology only when the equivalent text is present.
- [1.3.1 Info and Relationships (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html): Preserve the relationship between each decade and its results. The table already has column headers; use row headers for the decade labels and associate headers with their cells, as illustrated by [H63](https://www.w3.org/WAI/WCAG22/Techniques/html/H63). A caption can help identify the table; its absence alone does not establish a failure.
- [1.3.2 Meaningful Sequence (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html): Keep the accessible year/result descriptions in the same chronological order as the visible symbols. No incorrect reading order was established in this investigation.

These are relevant criteria and recommended techniques, not a confirmed WCAG conformance verdict. Screen-reader behavior and the complete table's header associations require further testing. W3C techniques are implementation guidance, not the only permitted way to meet a criterion.

## Proposed Fix

Keep the existing emoji visible, but hide the decorative sequence from assistive technology with `aria-hidden="true"`. In the same cell, provide visually hidden, localized text that names each year and outcome in order. Use the existing `sr-only` class, which was present on the live site during this check. Make the decade a row header, and give the table a caption and explicit column headers.

Example for the first row:

```html
<table>
  <caption>
    Gävlebocken test results by year, 1966–2025
  </caption>
  <thead>
    <tr>
      <th scope="col">Decade</th>
      <th scope="col">Results, one per year</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">1966–1969</th>
      <td>
        <span aria-hidden="true">🔥✅✅🔥</span>
        <span class="sr-only"
          >1966: burned; 1967: survived; 1968: survived; 1969: burned.</span
        >
      </td>
    </tr>
    <!-- Apply the same pattern to the remaining rows. -->
  </tbody>
</table>
```

Generate the visible symbols and accessible text from the same year/result data to prevent them drifting apart. Include all four outcomes from the legend, and translate the alternative text along with the article. Keep the legend understandable too: hide its decorative emoji from assistive technology and retain its text labels.

## Prototype and Verification

A temporary browser-only prototype changed the first result cell to use the proposed two spans. Playwright's accessibility snapshot then exposed `1966: burned; 1967: survived; 1968: survived; 1969: burned.` instead of the emoji string. The existing `sr-only` styling rendered that text visually hidden. This prototype did not change the live site and did not verify actual screen-reader speech.

After implementation:

1. Check every year against the visible emoji and legend, including unclear and damaged outcomes.
2. Verify table navigation, row and column headers, and year-by-year announcements with screen readers, such as NVDA with Firefox and VoiceOver with Safari.
3. Check each available article language, and confirm the visible layout and legend remain understandable.
4. Add an automated accessibility-tree or DOM test to guard against missing year/result text and duplicate emoji announcements.
