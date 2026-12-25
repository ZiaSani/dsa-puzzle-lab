#!/usr/bin/env python3
"""Builds the Assignment 03 Word document for book puzzles #50-#90.

The output mirrors the supplied assignment document for puzzles #1-#30. It
clones that document as the formatting template (title block, fonts, colours,
tight code spacing, page margins, footer and styles) and replaces the puzzle
title, the source note, the class name and the Java source code with the
authored JDK 17 reference implementation from
``reference/AlgorithmicPuzzlesBook.java``.

Requirements:  python -m pip install python-docx
Usage:         python scripts/build-book-docx.py
Template:      DSA_Assignment_03_Zia_Ullah_Sani_F25CSC029.docx  (local only;
               ignored by git because it carries personal submission details)
Output:        DSA_Assignment_03_Puzzles_50-90_Zia_Ullah_Sani_F25CSC029.docx
               (also ignored by git; kept in the local workspace)
"""
from copy import deepcopy
from datetime import datetime, timezone
from pathlib import Path

from docx import Document
from docx.oxml.ns import qn

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "DSA_Assignment_03_Zia_Ullah_Sani_F25CSC029.docx"
JAVA = ROOT / "reference" / "AlgorithmicPuzzlesBook.java"
OUT = ROOT / "DSA_Assignment_03_Puzzles_50-90_Zia_Ullah_Sani_F25CSC029.docx"

STUDENT_NAME = "Zia Ullah Sani"

# Paragraph 0-6 of the original document: title, subtitle, student, roll
# number, note, "Java Source Code" heading and "Class: ..." line. Paragraph 7
# onward is the Java source, one paragraph per line. The template must match
# that layout.
HEADER_PARAGRAPHS = 7
TITLE_PARAGRAPH = 1
NOTE_PARAGRAPH = 4
CLASS_PARAGRAPH = 6
CODE_TEMPLATE_PARAGRAPH = 9  # any existing code paragraph works as a style copy

EXPECTED_TITLE = "Algorithmic Puzzle Solutions (1\u201330)"
NEW_TITLE = "Algorithmic Puzzle Solutions (50\u201390)"
EXPECTED_CLASS_LINE = "Class: Assignment3Puzzles"
NEW_CLASS_LINE = "Class: AlgorithmicPuzzlesBook"

SOURCE_NOTE = (
    "Source note: The supplied assignment document contains Java code for puzzles 1\u201330 only. "
    "This document presents an authored JDK 17 reference implementation for puzzles 50\u201390 from "
    "Algorithmic Puzzles (Levitin & Levitin, 2011). Each method computes its results at run time, "
    "mirrors the algorithm used in the DSA Puzzle Lab web app, and compiles and runs as "
    "AlgorithmicPuzzlesBook.java. The original assignment source for puzzles 1\u201330 is unchanged "
    "and should be acknowledged where required by course rules."
)

XML_SPACE = "{http://www.w3.org/XML/1998/namespace}space"


def set_paragraph_text(paragraph, text: str) -> None:
    """Replace a paragraph's text while keeping its formatting and single run."""
    runs = paragraph.runs
    if not runs:
        paragraph.add_run(text)
        return
    runs[0].text = text
    for extra in runs[1:]:
        extra._r.getparent().remove(extra._r)


def make_code_paragraph(template_p, line: str):
    """Deep-copy an original code paragraph and swap its text for one line."""
    new_p = deepcopy(template_p)
    texts = new_p.findall(".//" + qn("w:t"))
    if len(texts) != 1:
        raise RuntimeError(f"Expected one w:t in the code template, found {len(texts)}")
    t = texts[0]
    t.text = line if line.strip() else " "
    t.set(XML_SPACE, "preserve")
    return new_p


def main() -> None:
    if not TEMPLATE.exists():
        raise SystemExit(
            f"Template not found: {TEMPLATE.name}\n"
            "This script clones the local puzzles #1-#30 assignment document for styling. "
            "Keep that file in the project root to rebuild the #50-#90 document."
        )

    java_lines = (
        JAVA.read_text(encoding="utf-8").replace("\r\n", "\n").rstrip("\n").split("\n")
    )

    doc = Document(str(TEMPLATE))
    body = doc.element.body
    paragraphs = doc.paragraphs

    if len(paragraphs) <= CODE_TEMPLATE_PARAGRAPH:
        raise SystemExit("Template does not have the expected layout (too few paragraphs)")
    if paragraphs[TITLE_PARAGRAPH].text != EXPECTED_TITLE:
        raise SystemExit(
            "Template subtitle does not match; expected "
            f"{EXPECTED_TITLE!r}, found {paragraphs[TITLE_PARAGRAPH].text!r}"
        )
    if paragraphs[CLASS_PARAGRAPH].text != EXPECTED_CLASS_LINE:
        raise SystemExit(
            "Template class line does not match; expected "
            f"{EXPECTED_CLASS_LINE!r}, found {paragraphs[CLASS_PARAGRAPH].text!r}"
        )

    code_template_p = deepcopy(paragraphs[CODE_TEMPLATE_PARAGRAPH]._p)

    # Remove the old Java body (everything after the "Class: ..." line),
    # leaving the final <w:sectPr> in place.
    for p in paragraphs[HEADER_PARAGRAPHS:]:
        body.remove(p._p)

    # Swap the heading/subtitle/note/class text, preserving the existing run
    # formatting (bold size, italic grey note, etc.).
    set_paragraph_text(paragraphs[TITLE_PARAGRAPH], NEW_TITLE)
    set_paragraph_text(paragraphs[NOTE_PARAGRAPH], SOURCE_NOTE)
    set_paragraph_text(paragraphs[CLASS_PARAGRAPH], NEW_CLASS_LINE)

    # Append the new Java source before the section properties so margins and
    # the footer reference stay attached to the document.
    sect_pr = body.find(qn("w:sectPr"))
    if sect_pr is None:
        raise SystemExit("Template has no w:sectPr")
    for line in java_lines:
        sect_pr.addprevious(make_code_paragraph(code_template_p, line))

    # Refresh the document properties (the footer, margins and styles are kept
    # from the template).
    cp = doc.core_properties
    now = datetime.now(timezone.utc).replace(microsecond=0)
    cp.title = "DSA Assignment 03 \u2014 Algorithmic Puzzle Solutions (50\u201390)"
    cp.subject = (
        "Puzzles 50\u201390 from Algorithmic Puzzles (Levitin & Levitin, 2011) \u2014 "
        "authored Java 17 reference implementation"
    )
    cp.author = STUDENT_NAME
    cp.last_modified_by = STUDENT_NAME
    cp.keywords = "DSA; algorithms; Algorithmic Puzzles; Java; puzzles 50-90"
    cp.comments = (
        "Generated by scripts/build-book-docx.py from reference/AlgorithmicPuzzlesBook.java"
    )
    cp.category = "Assignment 03"
    cp.revision = 1
    cp.created = now
    cp.modified = now

    doc.save(str(OUT))
    print(
        f"Wrote {OUT.name}: {len(java_lines)} Java source lines, "
        f"{OUT.stat().st_size} bytes"
    )


if __name__ == "__main__":
    main()
