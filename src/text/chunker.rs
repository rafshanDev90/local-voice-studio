//! Deterministic sentence-boundary chunker.
//!
//! Rules, in priority order:
//!   1. Split on paragraph breaks (\n\n) — never merge across paragraphs.
//!   2. Within a paragraph, split on sentence terminators (. ! ? 。 ！ ？ …).
//!      A terminator is a boundary only if followed by whitespace+uppercase
//!      (or end-of-string), so "Dr. Smith" and "e.g. foo" and "3.5" don't split.
//!   3. Merge adjacent sentences into chunks up to `max_chars` (default 200).
//!   4. If a single sentence exceeds `max_chars`, fall back to splitting on
//!      `, ; :` and then hard-wrapping.
//!   5. Never emit an empty chunk.

#[derive(Debug, Clone)]
pub struct ChunkerConfig {
    pub max_chars: usize,
    pub hard_split_comma: bool,
}

impl Default for ChunkerConfig {
    fn default() -> Self {
        Self { max_chars: 200, hard_split_comma: true }
    }
}

/// Split `text` into chunks for synthesis. Preserves all non-whitespace content.
pub fn chunk(text: &str, cfg: &ChunkerConfig) -> Vec<String> {
    let mut out = Vec::new();
    for para in split_paragraphs(text) {
        let para = para.trim();
        if para.is_empty() { continue; }
        let sentences = split_sentences(para);
        merge_sentences(&sentences, cfg, &mut out);
    }
    out
}

fn split_paragraphs(text: &str) -> Vec<&str> {
    text.split("\n\n").collect()
}

/// Sentence splitter that respects common abbreviations and numbers.
fn split_sentences(para: &str) -> Vec<String> {
    let mut out = Vec::new();
    let bytes = para.as_bytes();
    let mut start = 0usize;
    let mut i = 0usize;

    while i < bytes.len() {
        let c = para[i..].chars().next().unwrap();
        if is_terminator(c) {
            // Determine end of terminator run (e.g. "..." or "?!")
            let mut end = i + c.len_utf8();
            while end < bytes.len() {
                let nc = para[end..].chars().next().unwrap();
                if is_terminator(nc) && nc != '.' { // allow elision runs
                    end += nc.len_utf8();
                } else { break; }
            }
            // Look at what follows.
            let rest = &para[end..];
            let next_char = rest.chars().next();
            let followed_by_space = next_char.map(|c| c.is_whitespace()).unwrap_or(true);
            let at_end = next_char.is_none();
            let next_is_upper = rest
                .trim_start()
                .chars()
                .next()
                .map(|c| c.is_uppercase() || c.is_ascii_digit())
                .unwrap_or(true);

            // Don't split on abbreviations: "Dr.", "Mr.", "e.g.", "i.e.", "vs."
            let prev_word = prev_word_before(para, i);
            let abbreviation = c == '.'
                && is_abbreviation(prev_word)
                && !rest.starts_with(|ch: char| ch.is_whitespace() && ch == ' ' && false);

            if (at_end || (followed_by_space && next_is_upper)) && !abbreviation {
                // Emit [start..end] as a sentence.
                let sent = para[start..end].trim();
                if !sent.is_empty() { out.push(sent.to_string()); }
                start = end;
            }
            i = end;
            continue;
        }
        i += c.len_utf8();
    }

    if start < para.len() {
        let tail = para[start..].trim();
        if !tail.is_empty() { out.push(tail.to_string()); }
    }
    out
}

fn is_terminator(c: char) -> bool {
    matches!(c, '.' | '!' | '?' | '。' | '！' | '？' | '…' | '؟')
}

fn prev_word_before(s: &str, idx: usize) -> &str {
    let mut end = idx;
    while end > 0 {
        let c = s[..end].chars().next_back().unwrap();
        if c.is_alphabetic() || c == '.' {
            end -= c.len_utf8();
        } else { break; }
    }
    &s[end..idx]
}

fn is_abbreviation(word: &str) -> bool {
    // Single capital letter ("J."), dotted form ("e.g.", "i.e."), or a few common titles.
    let w = word.trim_end_matches('.');
    if w.is_empty() { return false; }
    if w.chars().all(|c| c.is_uppercase()) && w.len() == 1 { return true; }
    if w.contains('.') { return true; } // e.g., i.e., U.S., a.m.
    matches!(w.to_ascii_lowercase().as_str(),
        "mr" | "mrs" | "ms" | "dr" | "prof" | "sr" | "jr" | "st" | "vs" | "etc" | "inc" | "ltd")
}

fn merge_sentences(sentences: &[String], cfg: &ChunkerConfig, out: &mut Vec<String>) {
    let mut buf = String::new();
    for s in sentences {
        if s.len() > cfg.max_chars {
            // Flush any pending buffer first.
            if !buf.is_empty() {
                out.push(std::mem::take(&mut buf));
            }
            // Split overlong sentence on comma/semicolon, else hard-wrap.
            if cfg.hard_split_comma {
                for part in hard_split_on_clause(s, cfg.max_chars) {
                    out.push(part);
                }
            } else {
                for part in hard_wrap(s, cfg.max_chars) {
                    out.push(part);
                }
            }
            continue;
        }
        if buf.is_empty() {
            buf.push_str(s);
        } else if buf.len() + 1 + s.len() <= cfg.max_chars {
            buf.push(' ');
            buf.push_str(s);
        } else {
            out.push(std::mem::take(&mut buf));
            buf.push_str(s);
        }
    }
    if !buf.is_empty() { out.push(buf); }
}

fn hard_split_on_clause(s: &str, max: usize) -> Vec<String> {
    // Split on ", " / "; " / ": " first, then hard-wrap any piece still too long.
    let mut pieces = Vec::new();
    let mut cur = String::new();
    for part in s.split_inclusive([',', ';', ':']) {
        if cur.len() + part.len() > max && !cur.is_empty() {
            pieces.push(cur.trim().to_string());
            cur.clear();
        }
        cur.push_str(part);
    }
    if !cur.trim().is_empty() { pieces.push(cur.trim().to_string()); }

    pieces.into_iter().flat_map(|p| {
        if p.len() > max { hard_wrap(&p, max) } else { vec![p] }
    }).collect()
}

fn hard_wrap(s: &str, max: usize) -> Vec<String> {
    let mut out = Vec::new();
    let mut cur = String::new();
    for word in s.split_whitespace() {
        if !cur.is_empty() && cur.len() + 1 + word.len() > max {
            out.push(std::mem::take(&mut cur));
        }
        if !cur.is_empty() { cur.push(' '); }
        cur.push_str(word);
    }
    if !cur.is_empty() { out.push(cur); }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn simple_two_sentences() {
        let c = chunk("Hello world. This is a test.", &ChunkerConfig::default());
        assert_eq!(c, vec!["Hello world. This is a test."]);
    }

    #[test]
    fn abbreviation_not_split() {
        let c = chunk("Dr. Smith went home.", &ChunkerConfig::default());
        assert_eq!(c, vec!["Dr. Smith went home."]);
    }

    #[test]
    fn decimal_not_split() {
        let c = chunk("The price is 3.50 dollars.", &ChunkerConfig::default());
        assert_eq!(c, vec!["The price is 3.50 dollars."]);
    }

    #[test]
    fn merges_short_sentences() {
        let text = "One. Two. Three. Four. Five. Six. Seven.";
        let c = chunk(text, &ChunkerConfig { max_chars: 40, hard_split_comma: true });
        // Should be fewer chunks than sentences
        assert!(c.len() < 7);
        for ch in &c { assert!(ch.len() <= 40); }
    }

    #[test]
    fn paragraph_boundary_preserved() {
        let text = "First para.\n\nSecond para.";
        let c = chunk(text, &ChunkerConfig::default());
        assert_eq!(c.len(), 2);
    }

    #[test]
    fn empty_input() {
        assert!(chunk("", &ChunkerConfig::default()).is_empty());
        assert!(chunk("   \n\n  ", &ChunkerConfig::default()).is_empty());
    }

    #[test]
    fn long_sentence_split_on_comma() {
        let s = "This is a very long sentence, with a comma in the middle, and another clause, and one more so that the whole thing exceeds the limit.";
        let c = chunk(s, &ChunkerConfig { max_chars: 50, hard_split_comma: true });
        assert!(c.len() > 1);
        for ch in &c { assert!(ch.len() <= 50 || ch.split_whitespace().count() == 1); }
    }
}