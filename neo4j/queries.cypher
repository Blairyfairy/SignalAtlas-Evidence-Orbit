// Show public entities and associated source records.
MATCH (n:AtlasEntity)-[:CITES]->(s:AtlasSource)
RETURN n.label AS entity, n.kind AS category, collect(s.id + ': ' + s.title) AS evidence
ORDER BY entity;

// Direct and explicitly attributed relationships involving the historically reported program.
MATCH (a:AtlasEntity)-[r:ATLAS_RELATION]->(b:AtlasEntity)
WHERE a.id = 'xks' OR b.id = 'xks'
RETURN a.label AS subject, r.relation AS claim, b.label AS object, r.status AS evidenceType, r.sources AS citations;

// Only publicly described Neo4j uses, with evidence scope.
MATCH (a:AtlasEntity)-[r:ATLAS_RELATION]->(b:AtlasEntity {id:'neo'})
RETURN a.label AS organization, r.relation AS useCase, r.description AS scope, r.sources AS citations;

// Count relationship types, not likelihood or proof of a technical data connection.
MATCH ()-[r:ATLAS_RELATION]->()
RETURN r.status AS evidenceType, count(*) AS count ORDER BY count DESC;

// Display government-documented claims with their source titles.
MATCH (a:AtlasEntity)-[r:ATLAS_RELATION {status:'Documented'}]->(b:AtlasEntity)
UNWIND r.sources AS id MATCH (s:AtlasSource {id:id})
RETURN a.label, r.relation, b.label, s.title, s.url;

// Identify missing claim citations (expected zero rows).
MATCH ()-[r:ATLAS_RELATION]->()
WHERE size(r.sources)=0
RETURN r.id AS missingEvidence;
