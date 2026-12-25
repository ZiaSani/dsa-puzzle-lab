import type { PuzzleMetaNoViz } from './catalog';
import { BOOK_META_1 } from './bookMeta1';
import { BOOK_META_2 } from './bookMeta2';
import { BOOK_META_3 } from './bookMeta3';

/**
 * Metadata for the 41 Algorithmic Puzzles (#50–#90), merged into the catalog
 * alongside the 30 DSA Assignment 03 puzzles (#1–#30).
 */
export const BOOK_META: PuzzleMetaNoViz[] = [...BOOK_META_1, ...BOOK_META_2, ...BOOK_META_3];
