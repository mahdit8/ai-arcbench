# Architecture profiles

All profiles implement the same REST contract, persistence semantics and business rules. The shared HTTP helper handles transport and storage mechanics. Every backend owns validation, money rules and state changes. The same black-box suite runs against each profile.

| ID | Profile | Dependency rules |
| --- | --- | --- |
| A01 | Simple monolith | A cohesive request handler owns routing, state and rules. |
| A02 | Layered | HTTP controller calls application service. Service calls persistence. Persistence has no dependency on service or controller. |
| A03 | Clean | Entities and use cases are independent of adapters. Framework entry points wire inward-facing application interfaces. |
| A04 | Hexagonal | An application core exposes inbound use-case ports and depends on outbound ports. Driving and driven adapters implement the boundary. |
| A05 | Vertical slice | Group operations by use case. A slice owns its request, rules and persistence interaction. |
| A06 | Modular monolith | Group capabilities into domain modules with public interfaces. Cross-module calls go through those interfaces in one deployment. |

Clean makes the inward dependency layers the organizing principle. Hexagonal makes driving and driven interactions explicit at its ports. Microservices belong to a later experiment with separate deployment and networking controls.
