-- Development exercise only. XW, XL and XM are invented distractors.
CREATE VIRTUAL TABLE evidence USING fts5(
 body, id UNINDEXED, season UNINDEXED, division UNINDEXED,
 subject UNINDEXED, source_day UNINDEXED, scope UNINDEXED
);
INSERT INTO evidence VALUES ('Drake vs Bradley. Offensive rebounds and defensive rebounds, turnovers and final score.', 'D1', 2025, 'M', 'M:DRA', '2025-03-09', 'pilot');
INSERT INTO evidence VALUES ('Drake vs Bradley. Scoring discrepancy in game notes. Hold recap score claims for inspection.', 'D2', 2025, 'M', 'M:DRA', '2025-03-09', 'conflict_only');
INSERT INTO evidence VALUES ('Drake recorded at least ten offensive rebounds for the twentieth time that season. The note counts games, not rebound opportunities.', 'D3', 2025, 'M', 'M:DRA', '2025-03-09', 'pilot');
INSERT INTO evidence VALUES ('After halftime Drake outrebounded Bradley 19 to 8. These are all boards during the second half.', 'D4', 2025, 'M', 'M:DRA', '2025-03-09', 'pilot');
INSERT INTO evidence VALUES ('Missouri held Mississippi State without a made field goal for more than four minutes late in the second half. This describes a scoring drought, not a rebound measure.', 'M4', 2025, 'M', 'M:MIZ', '2025-03-13', 'pilot');
INSERT INTO evidence VALUES ('Missouri vs Mississippi State. Offensive rebounds allowed and defensive rebounds collected.', 'M1', 2025, 'M', 'M:MIZ', '2025-03-13', 'pilot');
INSERT INTO evidence VALUES ('Missouri center Josh Gray had 12 rebounds against Mississippi State.', 'M2', 2025, 'M', 'M:MIZ', '2025-03-13', 'pilot');
INSERT INTO evidence VALUES ('Missouri bench scoring through the dated preview averaged 36.7 points per game.', 'M3', 2025, 'M', 'M:MIZ', '2025-03-12', 'pilot');
INSERT INTO evidence VALUES ('Murray State vs Drake women. Field goals, free throws, three pointers and points.', 'W1', 2025, 'W', 'W:MUR', '2025-03-15', 'pilot');
INSERT INTO evidence VALUES ('Iowa vs Michigan State women. Opponent free throws and field goal attempts.', 'W2', 2025, 'W', 'W:IOW', '2025-03-06', 'pilot');
INSERT INTO evidence VALUES ('Iowa guard Lucy Olsen contributed 21 points and nine assists against Michigan State.', 'W3', 2025, 'W', 'W:IOW', '2025-03-06', 'pilot');
INSERT INTO evidence VALUES ('Drake faces Missouri. Use the assignment only.', 'F1', 2025, 'M', 'M:DRA', '2025-03-16', 'field_only');
INSERT INTO evidence VALUES ('Murray State faces Iowa in Norman. Use the assignment only.', 'F2', 2025, 'W', 'W:MUR', '2025-03-16', 'field_only');
INSERT INTO evidence VALUES ('Drake vs Missouri later preview. Exclude from this replay.', 'L1', 2025, 'M', 'M:DRA', '2025-03-19', 'too_late');
INSERT INTO evidence VALUES ('Iowa vs Murray State later preview. Exclude from this replay.', 'L2', 2025, 'W', 'W:IOW', '2025-03-17', 'too_late');
INSERT INTO evidence VALUES ('Drake offensive rebounds. Test sentence from the wrong division.', 'XW', 2025, 'W', 'W:DRA', '2025-03-08', 'pilot');
INSERT INTO evidence VALUES ('Drake offensive rebounds. Later revision.', 'XL', 2025, 'M', 'M:DRA', '2025-03-20', 'pilot');
INSERT INTO evidence VALUES ('Missouri State offensive rebounds. Wrong school.', 'XM', 2025, 'M', 'M:MSU', '2025-03-13', 'pilot');

-- Expected in this fixture: ['XL', 'XM', 'XW', 'M1', 'D1', 'D3']
SELECT id FROM evidence WHERE evidence MATCH '"offensive rebounds"'
 ORDER BY bm25(evidence) ASC, id LIMIT 10;

-- Expected in this fixture: ['D1', 'D3']
SELECT id FROM evidence WHERE evidence MATCH '"offensive rebounds"'
 AND season=2025 AND division='M' AND subject='M:DRA'
 AND source_day <= '2025-03-15' AND scope='pilot'
 ORDER BY bm25(evidence) ASC, id LIMIT 10;

-- Expected in this fixture: []
SELECT id FROM evidence WHERE evidence MATCH '"second chances"'
 AND season=2025 AND division='M' AND subject='M:DRA'
 AND source_day <= '2025-03-15' AND scope='pilot'
 ORDER BY bm25(evidence) ASC, id LIMIT 10;

-- Expected in this fixture: ['D1', 'D3']
SELECT id FROM evidence WHERE evidence MATCH '"second chances" OR "offensive rebounds"'
 AND season=2025 AND division='M' AND subject='M:DRA'
 AND source_day <= '2025-03-15' AND scope='pilot'
 ORDER BY bm25(evidence) ASC, id LIMIT 10;

-- Expected in this fixture: ['M1']
SELECT id FROM evidence WHERE evidence MATCH '"second chances" OR "offensive rebounds"'
 AND season=2025 AND division='M' AND subject='M:MIZ'
 AND source_day <= '2025-03-15' AND scope='pilot'
 ORDER BY bm25(evidence) ASC, id LIMIT 10;

-- Expected in this fixture: ['W1']
SELECT id FROM evidence WHERE evidence MATCH '"free throws"'
 AND season=2025 AND division='W' AND subject='W:MUR'
 AND source_day <= '2025-03-15' AND scope='pilot'
 ORDER BY bm25(evidence) ASC, id LIMIT 10;

-- Expected in this fixture: ['W2']
SELECT id FROM evidence WHERE evidence MATCH '"free throws"'
 AND season=2025 AND division='W' AND subject='W:IOW'
 AND source_day <= '2025-03-15' AND scope='pilot'
 ORDER BY bm25(evidence) ASC, id LIMIT 10;
