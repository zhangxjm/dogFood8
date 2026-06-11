from django.conf import settings
from neo4j import GraphDatabase


class Neo4jService:
    def __init__(self):
        config = settings.NEO4J_CONFIG
        self.driver = GraphDatabase.driver(
            config['uri'],
            auth=(config['user'], config['password'])
        )

    def close(self):
        self.driver.close()

    def create_case_node(self, case_data):
        with self.driver.session() as session:
            result = session.run(
                """
                MERGE (c:Case {case_number: $case_number})
                SET c.case_name = $case_name,
                    c.case_type = $case_type,
                    c.status = $status,
                    c.description = $description,
                    c.id = $id
                RETURN c
                """,
                case_number=case_data['case_number'],
                case_name=case_data['case_name'],
                case_type=case_data.get('case_type', ''),
                status=case_data.get('status', 'pending'),
                description=case_data.get('description', ''),
                id=case_data.get('id')
            )
            return result.single()['c']

    def create_person_node(self, person_name, person_type):
        with self.driver.session() as session:
            result = session.run(
                """
                MERGE (p:Person {name: $name})
                SET p.type = $type
                RETURN p
                """,
                name=person_name,
                type=person_type
            )
            return result.single()['p']

    def create_lawyer_node(self, lawyer_name, law_firm=''):
        with self.driver.session() as session:
            result = session.run(
                """
                MERGE (l:Lawyer {name: $name})
                SET l.law_firm = $law_firm
                RETURN l
                """,
                name=lawyer_name,
                law_firm=law_firm
            )
            return result.single()['l']

    def create_evidence_node(self, evidence_data):
        with self.driver.session() as session:
            result = session.run(
                """
                MERGE (e:Evidence {evidence_id: $evidence_id})
                SET e.evidence_name = $evidence_name,
                    e.evidence_type = $evidence_type,
                    e.file_hash = $file_hash,
                    e.on_chain = $on_chain
                RETURN e
                """,
                evidence_id=evidence_data['id'],
                evidence_name=evidence_data['evidence_name'],
                evidence_type=evidence_data.get('evidence_type', ''),
                file_hash=evidence_data.get('file_hash', ''),
                on_chain=evidence_data.get('on_chain', False)
            )
            return result.single()['e']

    def create_relationship(self, from_id, from_label, to_id, to_label, rel_type, properties=None):
        if properties is None:
            properties = {}
        with self.driver.session() as session:
            result = session.run(
                f"""
                MATCH (a:{from_label}), (b:{to_label})
                WHERE a.id = $from_id AND b.id = $to_id
                MERGE (a)-[r:{rel_type}]->(b)
                SET r += $properties
                RETURN r
                """,
                from_id=from_id,
                to_id=to_id,
                properties=properties
            )
            return result.single()['r'] if result.single() else None

    def add_case_party(self, case_number, person_name, role):
        with self.driver.session() as session:
            result = session.run(
                """
                MATCH (c:Case {case_number: $case_number})
                MERGE (p:Person {name: $person_name})
                MERGE (p)-[r:PARTICIPATES_IN]->(c)
                SET r.role = $role
                RETURN c, p, r
                """,
                case_number=case_number,
                person_name=person_name,
                role=role
            )
            return result.single()

    def add_case_evidence(self, case_number, evidence_id):
        with self.driver.session() as session:
            result = session.run(
                """
                MATCH (c:Case {case_number: $case_number})
                MATCH (e:Evidence {evidence_id: $evidence_id})
                MERGE (e)-[r:BELONGS_TO]->(c)
                RETURN c, e, r
                """,
                case_number=case_number,
                evidence_id=evidence_id
            )
            return result.single()

    def connect_cases_by_person(self, person_name):
        with self.driver.session() as session:
            result = session.run(
                """
                MATCH (p:Person {name: $person_name})-[:PARTICIPATES_IN]->(c:Case)
                WITH collect(c) as cases
                UNWIND range(0, size(cases)-2) as i
                UNWIND range(i+1, size(cases)-1) as j
                MERGE (cases[i])-[r:RELATED_BY_PERSON]->(cases[j])
                SET r.person_name = $person_name
                RETURN count(r) as relationships_created
                """,
                person_name=person_name
            )
            return result.single()['relationships_created']

    def get_case_graph(self, case_number, depth=2):
        with self.driver.session() as session:
            result = session.run(
                """
                MATCH (c:Case {case_number: $case_number})
                CALL apoc.path.subgraphAll(c, {
                    maxLevel: $depth,
                    relationshipFilter: "PARTICIPATES_IN|BELONGS_TO|RELATED_BY_PERSON|HANDLED_BY"
                })
                YIELD nodes, relationships
                RETURN nodes, relationships
                """,
                case_number=case_number,
                depth=depth
            )
            record = result.single()
            if record:
                return {
                    'nodes': [dict(node) for node in record['nodes']],
                    'relationships': [
                        {
                            'type': rel.type,
                            'start': rel.start_node.element_id,
                            'end': rel.end_node.element_id,
                            'properties': dict(rel)
                        }
                        for rel in record['relationships']
                    ]
                }
            return {'nodes': [], 'relationships': []}

    def get_person_cases(self, person_name):
        with self.driver.session() as session:
            result = session.run(
                """
                MATCH (p:Person {name: $person_name})-[:PARTICIPATES_IN]->(c:Case)
                RETURN c
                ORDER BY c.case_number
                """,
                person_name=person_name
            )
            return [record['c'] for record in result]

    def search_person(self, keyword):
        with self.driver.session() as session:
            result = session.run(
                """
                MATCH (p:Person)
                WHERE p.name CONTAINS $keyword
                RETURN p
                LIMIT 20
                """,
                keyword=keyword
            )
            return [record['p'] for record in result]

    def get_graph_statistics(self):
        with self.driver.session() as session:
            result = session.run(
                """
                MATCH (c:Case)
                OPTIONAL MATCH (p:Person)
                OPTIONAL MATCH (e:Evidence)
                OPTIONAL MATCH (l:Lawyer)
                RETURN count(c) as case_count,
                       count(p) as person_count,
                       count(e) as evidence_count,
                       count(l) as lawyer_count
                """
            )
            stats = result.single()
            return {
                'case_count': stats['case_count'],
                'person_count': stats['person_count'],
                'evidence_count': stats['evidence_count'],
                'lawyer_count': stats['lawyer_count'],
            }

    def get_all_cases(self, limit=50):
        with self.driver.session() as session:
            result = session.run(
                """
                MATCH (c:Case)
                RETURN c
                ORDER BY c.case_number
                LIMIT $limit
                """,
                limit=limit
            )
            return [record['c'] for record in result]

    def add_judge_to_case(self, case_number, judge_name):
        with self.driver.session() as session:
            result = session.run(
                """
                MATCH (c:Case {case_number: $case_number})
                MERGE (j:Person {name: $judge_name, type: 'judge'})
                MERGE (j)-[r:JUDGES]->(c)
                RETURN c, j, r
                """,
                case_number=case_number,
                judge_name=judge_name
            )
            return result.single()

    def delete_case_node(self, case_number):
        with self.driver.session() as session:
            session.run(
                """
                MATCH (c:Case {case_number: $case_number})
                DETACH DELETE c
                """,
                case_number=case_number
            )

    def sync_from_db(self, case_queryset):
        for case in case_queryset:
            self.create_case_node({
                'id': case.id,
                'case_number': case.case_number,
                'case_name': case.case_name,
                'case_type': case.case_type,
                'status': case.status,
                'description': case.description
            })
            if case.plaintiff:
                self.add_case_party(case.case_number, case.plaintiff, 'plaintiff')
            if case.defendant:
                self.add_case_party(case.case_number, case.defendant, 'defendant')
            if case.judge:
                self.add_judge_to_case(case.case_number, case.judge)

            for evidence in case.evidences.all():
                self.create_evidence_node({
                    'id': evidence.id,
                    'evidence_name': evidence.evidence_name,
                    'evidence_type': evidence.evidence_type,
                    'file_hash': evidence.file_hash,
                    'on_chain': evidence.on_chain
                })
                self.add_case_evidence(case.case_number, evidence.id)


neo4j_service = Neo4jService()
