# Catalog contract

site/catalog.json stores an ordered world array. Each record has es and en labels, a family tag, and lists for scene, subject, near and event. Keep eight locations, five objects followed by a human and an animal, four foreground details and three phenomena. Only worlds sharing a tag blend. The secondary world supplies location and event.

Rules contain half-open index pairs for light and air. Check the family ranges when editing either list. Profiles contain arrays of templates with literal named slots. Each family supplies three backgrounds. Indoor locations use dedicated light and atmosphere ranges. Explicit link styles and palette extensions live in extraLocks. A separate seeded draw per field makes unrelated choices stable. The real slider sets the probability of photorealism. The mean of magic, fantasy and surreal controls event frequency, with zero fantasy suppressing the event. Detail below 30 removes the depth sentence. User text is literal. Exclusions feed the negative field where supported. The rules reduce clashes but do not validate free text or guarantee physical consistency.

Preserve order to preserve seeds. Run check.py after changes to compare both runtimes.
