chat with clients team - shared in internal team:

griff: hey - dropping in the spec here. let me know what you think before kicking off research!
project: kelektiv mobile design → code pipeline (protocols pilot)

context:
we are evolving kelektiv from a design studio into a full idea → product → growth partner. this means we need to become exceptionally strong at turning figma designs into production-ready, pixel-perfect code quickly and consistently.
we’ve done an initial version of this on web using a shadcn-based system. now we need to solve this for mobile.
the protocols app is our first mobile-native project, but the goal is not just to build this app. the goal is to define the repeatable system that all future mobile projects will use.

the problem
we currently have high-quality mobile designs in figma, but:

- there is no design system
- designs are not structured for engineering or AI pipelines
- there is no defined workflow from figma → react native
- previous attempts (figma → code via agents) introduce drift, inconsistency, and high token cost

additionally:

- once code is generated, there is no system ensuring future features remain consistent
- AI-driven iteration in the codebase risks breaking design patterns and introducing drift over time

we also have multiple mobile projects in the pipeline, so solving this as a one-off would be a mistake.
the objective

design and define a scalable, repeatable system that enables:

- fast conversion from figma → mobile app (react native / expo)
- pixel-perfect output with minimal drift from designs
- consistent structure and patterns across projects
- efficient use of AI (minimizing unnecessary token burn)
- ongoing AI-assisted development inside the codebase without breaking design consistency
- reusability across all future kelektiv mobile projects

this should function as a standard operating system for mobile product delivery, not just a one-time pipeline.
what success looks like

- given a figma file, we can reliably produce production-ready mobile code
- outputs are visually accurate and consistent (no ad hoc styling or drift)
- engineers and agents are working from structured inputs, not raw designs
- the system scales across multiple designers and multiple projects
- we can continue building new features via AI directly in the codebase
- new features automatically adhere to the established design system and architecture
- speed improves over time, not slows down
  key constraints / considerations:
- we are working with unstructured figma designs today
- we need to define what a “design-ready for engineering” state looks like
- we care deeply about:
  - speed
  - consistency
  - token efficiency
  - long-term maintainability
- we are open to using cutting-edge tools (figma mcp, new design → code workflows, etc.), but we need to be pragmatic about what actually works today
- the system must support both initial generation and ongoing iteration

your role in this phase
your goal is to:

1. fully understand and validate this problem
2. research the best current approaches (tools + workflows)
3. propose a clear, opinionated system design for how this should work end-to-end

this should include:

- recommended mobile stack / architecture
- required structure on the figma side
- how AI agents fit into both:
  - initial figma → code generation
  - ongoing feature development in the codebase
- how we ensure pixel-perfect output
- how we enforce consistency during future iterations
- tradeoffs and risks
- how this scales across multiple projects

before any implementation, we want to align on this system together.

important:

this is not a “build this screen” task.
this is a system design problem.

we’re optimizing for long-term leverage, not short-term output.
let me know if anything in this is unclear or if you see gaps in how the problem is framed. once we’re aligned here, you can move into research and propose a plan.
[11:48 PM]: also, here is the guy i was talking about - TJ pitre. it seems he has created the "figma console mcp". please see his posts. i'm not fully up to date on eveyrthing, but it's worth taking a look - i know a lot of eng and designers have found his sytems very useful so we at least need to consider it a candidate, but i'm neutral - if it's not the best solution then we'll drop it. we're in a relentless pursuit of the truth in terms of what's the best solution for us, and just wnated to surface it for consideration
https://www.linkedin.com/in/tpitre/ (edited)
linkedin.com
TJ Pitre - Southleft, LLC | LinkedIn
Design systems weren&#39;t built for AI. The tokens, components, and metadata that power most… · Experience: Southleft, LLC · Education: Tulane University · Location: New Orleans · 500+ connections on LinkedIn. View TJ Pitre’s profile on LinkedIn, a professional community of 1 billion members.

griff :
:red_circle: additionally, here is a look at some to the designs. the fill is a bit of a mess, certainly we'll clean it up, but you'll be able to get an idea of the screens we'll be shipping here for the v0 of prototcols https://www.figma.com/design/WFgvOyiwnmSWOK8P40OEX5/protocols?node-id=980-1097&t=3KlpDkkfjpH5fDuo-4

Talha (my reply):
Brief is solid. Few quick reactions before I dig in:

The Figma side is probably the biggest unsolved piece. Even the cleanest pipeline can't compensate for unstructured designs, so a chunk of the system has to live upstream in Figma. TJ's figma-console-mcp looks aimed right at that, so worth a serious look.
Code side, most of the web architecture ports directly (semantic tokens, primitive layer, install-check harness). The real deltas are the primitive library (shadcn doesn't exist for RN, so I'll compare NativeWind, Tamagui, Gluestack) and the accessibility / dynamic type story, which behaves very differently on mobile.
One thing worth pinning down early: "pixel-perfect" on mobile is fuzzier than web (safe areas, font scaling, gesture handling). Worth defining what drift actually means before we promise a target.
The "agentic feature dev without drift" concern is solvable with the same pattern as web: once the library exists, the agent composes from existing pieces before generating new ones. We have receipts on this from kelektiv-design-system.
Plan from here: research phase ending in a written system design doc (recommended stack, Figma-side requirements, agent workflow for initial generation and ongoing feature dev, pixel-perfect definition, tradeoffs). Opinionated, not survey-style. I'll evaluate TJ's tooling inside it as a candidate vs alternatives.
Will pull up the Protocols Figma alongside the research so the doc stays grounded in what we'd actually be shipping.
Anything I'm missing before I dive in?

Nayab (team memeber - teams internal chat):
No, I need you to do some research on this
i found this interesting: lmk what you think once you've had a chance to take a look:
https://docs.figma-console-mcp.southleft.com/introduction
