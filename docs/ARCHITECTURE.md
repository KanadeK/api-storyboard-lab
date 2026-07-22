# Architecture

`src/core` contains pure parsing-normalized models, journey planning, seeded mock generation, redaction, and exports. `src/adapters` keeps file input and OpenAPI parser concerns at the edge. `src/features` renders the application. `src/workers` is reserved for off-main-thread parsing when specifications grow. The core receives values and returns values, making it usable in CLI or browser contexts without network access.
