# Architecture profiles

All six profiles implement the same REST contract, JSON snapshot storage semantics and business rules. Each profile owns its validation, money rules and state changes. Shared code provides transport, storage mechanics, contract shapes and demo fixtures. The same black-box suite runs against every profile.

| ID | Profile | Code organization and dependency rules |
| --- | --- | --- |
| A01 | Simple monolith | A cohesive request handler owns routing, state and rules. |
| A02 | Layered | HTTP controller calls the application service. The service talks to persistence. Persistence has no dependency on the service or controller. |
| A03 | Clean | Entities own ledger rules. Use cases orchestrate them and declare their gateway. HTTP and persistence adapters depend inward. Only the entry point composes the layers. |
| A04 | Hexagonal | The application implements the inbound `SplitBillPort`. Its core depends on explicit outbound ledger and identity ports. REST drives the inbound port, and local persistence and identity implement the outbound ports. |
| A05 | Vertical slice | Group creation, enrollment, adding expenses, recording settlements, reading the ledger and resetting demo data own their routes and behavior. Shared snapshot access is local to the profile. |
| A06 | Modular monolith | Groups, expenses, balances and settlements expose public module interfaces. The entry point composes them around one snapshot and one HTTP server. |

Clean puts ledger rules in entities and assigns orchestration and the persistence gateway to use cases. Hexagonal puts request orchestration in the implementation of the inbound port and explicitly injects the interfaces for every external interaction. In both profiles, Node I/O lives outside the application and rules; the dependency tests check those boundaries. Microservices remain a later experiment with separate deployment and networking controls.
