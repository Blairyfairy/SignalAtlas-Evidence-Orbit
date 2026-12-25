# Graph schema and data governance

## Entity
- id: unique stable identifier
- label: display name
- kind: Technology, Agency, Program, Product, Contractor, Research, Software, Oversight
- summary: scoped factual paraphrase
- sources: list of source IDs
- limits: what the record cannot imply

## Relationship
- id: stable unique identifier
- source and target: entity IDs
- relation: human-readable scoped verb
- status: Documented, Historical, Vendor-reported, Conceptual
- sources: nonempty source ID list
- description: evidence scope

## Source
- id, publisher, title, url, kind, scope

Browser rendering uses the exact JSON dataset embedded in a generated JavaScript object for direct-file and Pages compatibility. The site does not fetch outside data. The graph is a visual evidence directory rather than a physical network topology. All graph connections are manually attributed, not machine-inferred.

## Neo4j labels and relationships

`(:AtlasEntity)-[:ATLAS_RELATION {id, relation, status, sources, description}]->(:AtlasEntity)`

`(:AtlasEntity)-[:CITES]->(:AtlasSource)`

The source list on each relationship permits resolving supporting source nodes. The import is idempotent for the same data on a dedicated database. It does not delete stale facts if the authored dataset changes; use a fresh dedicated database for a clean snapshot or explicitly review stale IDs before removing anything. It never deletes other databases or data.

Cypher versions: the import targets Neo4j 5.x and uses property uniqueness constraints and MERGE. The repository provides scripts but does not include, simulate or require a database service. See Neo4j's version-specific documentation at https://neo4j.com/docs/cypher-manual/5/constraints/create-constraints/ .

## Updating the research

Change the named rows in build_data.py, rebuild all exports, run tests, and review changes to evidence classifications. For a new claim involving a public source, cite a reliable record that directly supports the exact relationship.
